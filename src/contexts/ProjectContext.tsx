import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
} from "react";
import type { Project, ProjectStatus, ProjectHealth } from "../types";
import { db } from "../lib/firebase";
import {
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  addDoc,
  serverTimestamp,
  or,
  and,
} from "firebase/firestore";
import { useAuth } from "./AuthContext";
import { useCollaboration } from "./CollaborationContext";
import { AutomationEngine } from "../lib/AutomationEngine";
import { useWorkspace } from "./WorkspaceContext";
import { useAdmin } from "./AdminContext";
import { ProjectVisibilityService } from "../services/ProjectVisibilityService";

interface ProjectContextType {
  projects: Project[];
  getProject: (id: string) => Project | undefined;
  addProject: (
    projectData: Omit<Project, "id" | "createdAt" | "updatedAt">,
  ) => Promise<void>;
  updateProject: (id: string, updates: Partial<Project>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;

  duplicateProject: (id: string) => Promise<void>;
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

export const ProjectProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const { user } = useAuth();
  const { currentWorkspace } = useWorkspace();
  const { addNotification } = useCollaboration();
  const { hasPermission, currentUserRole } = useAdmin();

  useEffect(() => {
    if (!user || !currentWorkspace) {
      setProjects([]);
      return;
    }
    const isWorkspaceOwner =
      currentWorkspace.ownerId === user.id || currentUserRole?.id === "owner";
    const isMainAdmin = user.isSystemAdmin;
    const canViewAll =
      isMainAdmin || isWorkspaceOwner || currentUserRole?.id === "admin";

    const q = ProjectVisibilityService.getBaseQuery(
      currentWorkspace.id,
      user.id,
      canViewAll,
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot: any) => {
        const loadedProjects: Project[] = [];
        snapshot.forEach((doc) => {
          const p = { id: doc.id, ...doc.data() } as Project;
          if (ProjectVisibilityService.canViewProject(p, user.id, canViewAll)) {
            loadedProjects.push(p);
          }
        });
        setProjects(loadedProjects);
        console.info(`[Startup] Projects loaded`);
      },
      (error) => {
        console.error("Error loading projects: ", error);
      },
    );

    return () => unsubscribe();
  }, [user, currentWorkspace, currentUserRole?.id, hasPermission]);

  const getProject = (id: string) => projects.find((p) => p.id === id);

  const logActivity = async (
    projectId: string,
    action: string,
    details?: any,
  ) => {
    if (!user) return;
    try {
      await addDoc(collection(db, "activities"), {
        projectId,
        action,
        userId: user.id,
        userName: user.name,
        details,
        createdAt: serverTimestamp(),
      });
    } catch (e) {
      console.error("Failed to log activity:", e);
    }
  };

  const calculateAssignedUsers = (project: Partial<Project>) => {
    const users = new Set<string>();
    if (project.ownerId) users.add(project.ownerId);
    if (project.managerIds) project.managerIds.forEach((id) => users.add(id));
    if (project.memberIds) project.memberIds.forEach((id) => users.add(id));
    if ((project as any).viewerIds)
      (project as any).viewerIds.forEach((id: string) => users.add(id));
    return Array.from(users);
  };

  const addProject = async (
    projectData: Omit<Project, "id" | "createdAt" | "updatedAt">,
  ) => {
    if (!user) return;
    const newProjectId = `proj-${Date.now()}`;

    const initialProject = {
      ...projectData,
      createdBy: user.id,
      ownerId: projectData.ownerId || user.id,
      visibility: projectData.visibility || "PRIVATE",
      managerIds: projectData.managerIds || [],
      memberIds: projectData.memberIds || [],
    };

    const newProject = {
      ...initialProject,
      assignedUsers: calculateAssignedUsers(initialProject),
      memberIds: calculateAssignedUsers(initialProject),
      isArchived: false,
      isDeleted: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const cleanProject = Object.fromEntries(Object.entries(newProject).filter(([_, v]) => v !== undefined));
    await setDoc(doc(db, "projects", newProjectId), cleanProject);

    // Create default sections
    const defaultSections = [
      { name: "To Do", order: 1000 },
      { name: "In Progress", order: 2000 },
      { name: "Completed", order: 3000 },
    ];

    for (const sec of defaultSections) {
      const secId = `sec-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
      await setDoc(doc(db, "taskSections", secId), {
        ...sec,
        workspaceId: currentWorkspace?.id,
        projectId: newProjectId,
      });
    }

    // Create default project note (Wiki)
    const welcomeNoteId = `note-${Date.now()}`;
    await setDoc(doc(db, "projectNotes", welcomeNoteId), {
      title: "Welcome to " + projectData.name + " Wiki",
      content:
        "<h1>Welcome to the Project Wiki</h1><p>This is your single source of truth for all project documentation.</p><h2>Getting Started</h2><ul><li><p>Organize your knowledge into spaces.</p></li><li><p>Use the <strong>Quick Actions</strong> (+ button) to create Meeting Notes, SOPs, and Campaign Strategies.</p></li><li><p>Ask the <strong>AI Knowledge Assistant</strong> questions about your documents.</p></li></ul>",
      workspaceId: currentWorkspace?.id,
      projectId: newProjectId,
      createdBy: user.id,
      updatedBy: user.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isPinned: true,
      isArchived: false,
      isDeleted: false,
      favorite: true,
      isFolder: false,
      parentId: null,
      tags: [],
      emoji: "👋",
    });

    await logActivity(newProjectId, "Project Created", {
      name: projectData.name,
    });

    if (currentWorkspace) {
      await AutomationEngine.evaluateRules(
        "PROJECT_CREATED",
        newProject,
        user.id,
        currentWorkspace.id,
      );
    }

    // Notify project members
    if (projectData.memberIds) {
      for (const memberId of projectData.memberIds) {
        if (memberId !== user.id) {
          await addNotification(
            memberId,
            "PROJECT_INVITATION",
            "Added to Project",
            `You were added to project: ${projectData.name}`,
            `/projects/${newProjectId}`,
            user.id,
          );
        }
      }
    }
  };

  const updateProject = async (id: string, updates: Partial<Project>) => {
    if (!user) return;
    const projectRef = doc(db, "projects", id);
    const existingProject = getProject(id);

    const projectToUpdate = { ...existingProject, ...updates };
    const newAssignedUsers = calculateAssignedUsers(projectToUpdate);

    await updateDoc(projectRef, {
      ...updates,
      assignedUsers: newAssignedUsers,
      memberIds: newAssignedUsers,
      updatedAt: new Date().toISOString(),
    });

    let action = "Project Updated";
    if (updates.status === "ARCHIVED") action = "Project Archived";
    if (updates.status === "ACTIVE") action = "Project Restored";

    await logActivity(id, action, updates);

    if (currentWorkspace) {
      await AutomationEngine.evaluateRules(
        "PROJECT_UPDATED",
        { id, ...updates },
        user.id,
        currentWorkspace.id,
      );
    }

    // Notify about new members
    if (existingProject && updates.memberIds) {
      const newMembers = updates.memberIds.filter(
        (id) => !existingProject.memberIds.includes(id),
      );
      for (const memberId of newMembers) {
        if (memberId !== user.id) {
          await addNotification(
            memberId,
            "PROJECT_INVITATION",
            "Added to Project",
            `You were added to project: ${existingProject.name}`,
            `/projects/${id}`,
            user.id,
          );
        }
      }
    }
  };

  const deleteProject = async (id: string) => {
    if (!user) return;
    const projectRef = doc(db, "projects", id);
    // Let's implement soft delete instead of hard delete
    await updateDoc(projectRef, {
      status: "DELETED",
      isDeleted: true,
      deletedAt: new Date().toISOString(),
    });
    await logActivity(id, "Project Deleted");
  };

  const duplicateProject = async (id: string) => {
    if (!user) return;
    const project = getProject(id);
    if (!project) return;

    const { id: _, createdAt, updatedAt, ...projectData } = project;

    await addProject({
      ...projectData,
      name: `${project.name} (Copy)`,
      status: "PLANNING", // Reset status
    });
  };

  const value = React.useMemo(() => ({
    projects,
    getProject,
    addProject,
    updateProject,
    deleteProject,
    duplicateProject,
  }), [projects]);

  return (
    <ProjectContext.Provider value={value}>
      {children}
    </ProjectContext.Provider>
  );
};

export const useProjects = () => {
  const context = useContext(ProjectContext);
  if (context === undefined) {
    throw new Error("useProjects must be used within a ProjectProvider");
  }
  return context;
};
