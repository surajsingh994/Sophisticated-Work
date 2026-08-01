import React, { createContext, useContext, useState, ReactNode, useEffect } from "react";
import type { Task, TaskSection, TaskStatus, TaskPriority } from "../types";
import { db } from "../lib/firebase";
import { collection, doc, setDoc, updateDoc, deleteDoc, onSnapshot, serverTimestamp, query, orderBy, addDoc, where, or, and } from "firebase/firestore";
import { useAuth } from "./AuthContext";
import { useCollaboration } from "./CollaborationContext";
import { AutomationEngine } from "../lib/AutomationEngine";
import { useWorkspace } from "./WorkspaceContext";
import { useProjects } from "./ProjectContext";
import { useAdmin } from "./AdminContext";

interface TaskContextType {
  tasks: Task[];
  sections: TaskSection[];
  getProjectTasks: (projectId: string) => Task[];
  getProjectSections: (projectId: string) => TaskSection[];
  addTask: (
    task: Omit<Task, "id" | "createdAt" | "updatedAt" | "taskNumber">,
  ) => Promise<string | undefined>;
  updateTask: (id: string, updates: Partial<Task>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  addSection: (section: Omit<TaskSection, "id">) => Promise<void>;
  updateSection: (id: string, updates: Partial<TaskSection>) => Promise<void>;
  deleteSection: (id: string) => Promise<void>;
  toggleTaskFavorite: (id: string) => Promise<void>;
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

export function TaskProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [sections, setSections] = useState<TaskSection[]>([]);
  const { user } = useAuth();
  const { currentWorkspace } = useWorkspace();
  const { projects } = useProjects();
  const { addNotification } = useCollaboration();
  const { hasPermission, currentUserRole } = useAdmin();
  
  useEffect(() => {
    if (!user || !currentWorkspace) {
      setTasks([]);
      setSections([]);
      return;
    }

    const isWorkspaceOwner = currentWorkspace.ownerId === user.id || currentUserRole?.id === 'owner';
    const isMainAdmin = user.isSystemAdmin;
    const isWorkspaceAdmin = currentUserRole?.id === "admin";
    const canViewAllTasks = isMainAdmin || isWorkspaceOwner || isWorkspaceAdmin;

        let unsubscribes: Array<() => void> = [];
    let allTasksMap = new Map<string, Task>();
    let allSectionsMap = new Map<string, TaskSection>();

    const handleTasksUpdate = (snapshot: any) => {
      console.log("Tasks snapshot:", snapshot.docs.length); snapshot.docChanges().forEach((change: any) => {
        if (change.type === 'removed') {
          allTasksMap.delete(change.doc.id);
        } else {
          allTasksMap.set(change.doc.id, { id: change.doc.id, ...change.doc.data() } as Task);
        }
      });
      setTasks(Array.from(allTasksMap.values()));
    };

    const handleSectionsUpdate = (snapshot: any) => {
      snapshot.docChanges().forEach((change: any) => {
        if (change.type === 'removed') {
          allSectionsMap.delete(change.doc.id);
        } else {
          allSectionsMap.set(change.doc.id, { id: change.doc.id, ...change.doc.data() } as TaskSection);
        }
      });
      setSections(Array.from(allSectionsMap.values()).sort((a, b) => a.order - b.order));
    };

    if (canViewAllTasks) {
      const tasksRef = query(collection(db, "tasks"), where("workspaceId", "==", currentWorkspace.id));
      const sectionsRef = query(collection(db, "taskSections"), where("workspaceId", "==", currentWorkspace.id));
      
      unsubscribes.push(onSnapshot(tasksRef, handleTasksUpdate));
      unsubscribes.push(onSnapshot(sectionsRef, handleSectionsUpdate));
    } else {
      // My assigned tasks
      const myTasksRef = query(collection(db, "tasks"), and(where("workspaceId", "==", currentWorkspace.id), where("assigneeId", "==", user.id)));
      unsubscribes.push(onSnapshot(myTasksRef, handleTasksUpdate, (err) => console.error("myTasksRef Error:", err)));

      // My created tasks
      const myCreatedTasksRef = query(collection(db, "tasks"), and(where("workspaceId", "==", currentWorkspace.id), where("createdBy", "==", user.id)));
      unsubscribes.push(onSnapshot(myCreatedTasksRef, handleTasksUpdate, (err) => console.error("myCreatedTasksRef Error:", err)));

      // Tasks for projects I'm in
      const projectIds = projects.map(p => p.id);
      if (projectIds.length > 0) {
        for (let i = 0; i < projectIds.length; i += 30) {
          const chunk = projectIds.slice(i, i + 30);
          const pTasksRef = query(collection(db, "tasks"), and(where("workspaceId", "==", currentWorkspace.id), where("projectId", "in", chunk)));
          const pSectionsRef = query(collection(db, "taskSections"), and(where("workspaceId", "==", currentWorkspace.id), where("projectId", "in", chunk)));
          unsubscribes.push(onSnapshot(pTasksRef, handleTasksUpdate, (err) => console.error("pTasksRef chunk Error:", err)));
          unsubscribes.push(onSnapshot(pSectionsRef, handleSectionsUpdate));
        }
      }
    }

    // Personal sections
    const personalSectionsRef = query(
      collection(db, "taskSections"),
      and(
        where("workspaceId", "==", currentWorkspace.id),
        where("projectId", "==", "personal"),
        where("userId", "==", user.id)
      )
    );
    unsubscribes.push(onSnapshot(personalSectionsRef, handleSectionsUpdate));

    return () => {
      unsubscribes.forEach(u => u());
    };
  }, [user?.id, currentWorkspace?.id, projects.map(p => p.id).sort().join(','), currentUserRole?.id, hasPermission]);

  const logActivity = async (taskId: string, type: string, metadata?: any) => {
    if (!user) return;
    try {
      await addDoc(collection(db, "activities"), {
        taskId,
        type,
        actorId: user.id,
        metadata: metadata || null,
        createdAt: new Date().toISOString(),
      });
    } catch (e) {
      console.error("Failed to log activity:", e);
    }
  };

  const getProjectTasks = (projectId: string) =>
    tasks.filter((t) => t.projectId === projectId && t.status !== "DELETED");
    
  const getProjectSections = (projectId: string) =>
    sections
      .filter((s) => s.projectId === projectId)
      .sort((a, b) => a.order - b.order);

  
  const addTask = async (
    taskData: Omit<Task, "id" | "createdAt" | "updatedAt" | "taskNumber">,
  ) => {
    if (!user) return;
    
    // Auto-place in To Do if no section selected
    let targetSectionId = taskData.sectionId;
    let targetPersonalSectionId = taskData.personalSectionId;
    
    if (taskData.projectId && !targetSectionId) {
       const todoSection = sections.find(s => s.projectId === taskData.projectId && s.name.toLowerCase() === "to do");
       if (todoSection) {
         targetSectionId = todoSection.id;
       }
    }
    
    if (!taskData.projectId && !targetPersonalSectionId) {
       const personalTodo = sections.find(s => s.projectId === "personal" && s.userId === user.id && s.name.toLowerCase() === "to do");
       if (personalTodo) {
         targetPersonalSectionId = personalTodo.id;
       }
    }

    const newTaskId = `tsk-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    const taskNumber = tasks.length + 1;
    
    const newTask = {
      taskId: newTaskId,
      workspaceId: taskData.workspaceId,
      projectId: taskData.projectId || null,
      sectionId: targetSectionId || null,
      personalSectionId: targetPersonalSectionId || null,
      parentId: taskData.parentId || null,

      taskNumber,
      title: taskData.title,
      description: taskData.description || "",
      status: taskData.status || "TODO",
      priority: taskData.priority || "MEDIUM",
      assigneeId: taskData.assigneeId || null,
      reporterId: taskData.reporterId || user.id,
      createdBy: taskData.reporterId || user.id, // Support createdBy explicitly
      ownerId: taskData.reporterId || user.id, // Required field
      visibility: "PRIVATE", // Required field
      assignedUsers: taskData.assigneeId ? [taskData.assigneeId] : [], // Required field
      followerIds: taskData.followerIds || [],
      tags: taskData.tags || [],
      subtasks: [],
      activity: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      deleted: false,
      isDeleted: false,
      archived: false,
      isArchived: false,
      isFavorite: false,
      startDate: taskData.startDate || null,
      dueDate: taskData.dueDate || null,
      estimatedMinutes: taskData.estimatedMinutes || null
    };
    
    const cleanTask = Object.fromEntries(
      Object.entries(newTask).filter(([_, v]) => v !== undefined)
    );
    
    try {
      await setDoc(doc(db, "tasks", newTaskId), cleanTask);
    } catch (e) {
      console.error("[TaskContext] Firestore write FAILED:", e);
      throw e; // Rethrow to let CreateTaskModal catch it
    }
    
    try {
      await logActivity(newTaskId, "TASK_CREATED", { title: taskData.title });
    } catch (e) {
      console.error("Non-fatal error logging activity:", e);
    }
    
    if (currentWorkspace) {
      try {
        await AutomationEngine.evaluateRules("TASK_CREATED", cleanTask, user.id, currentWorkspace.id);
      } catch (e) {
        console.error("Non-fatal error in automation engine:", e);
      }
    }

    if (taskData.assigneeId && taskData.assigneeId !== user.id) {
      try {
        await addNotification(
          taskData.assigneeId,
          "ASSIGNED_TASK",
          "New Task Assigned",
          `You were assigned to task: ${taskData.title}`,
          `/tasks/${newTaskId}`,
          user.id
        );
      } catch (e) {
        console.error("Non-fatal error adding notification:", e);
      }
    }
    
    return newTaskId;
  };

  const updateTask = async (id: string, updates: Partial<Task>) => {
    if (!user) return;
    const taskRef = doc(db, "tasks", id);
    const existingTask = tasks.find(t => t.id === id);
    
    // Enforce section auto-routing based on status
    if (updates.status && existingTask && updates.status !== existingTask.status) {
      let targetSectionName = "";
      if (updates.status === "COMPLETED") targetSectionName = "completed";
      else if (updates.status === "IN_PROGRESS") targetSectionName = "in progress";
      else if (updates.status === "TODO") targetSectionName = "to do";

      if (targetSectionName) {
        if (existingTask.projectId) {
          const targetSection = sections.find(s => s.projectId === existingTask.projectId && s.name.toLowerCase() === targetSectionName);
          if (targetSection) {
            updates.sectionId = targetSection.id;
          }
        } else {
          const targetPersonalSection = sections.find(s => s.projectId === "personal" && s.userId === user.id && s.name.toLowerCase() === targetSectionName);
          if (targetPersonalSection) {
            updates.personalSectionId = targetPersonalSection.id;
          }
        }
      }
    }

    
    const cleanUpdates = Object.fromEntries(
      Object.entries(updates).filter(([_, v]) => v !== undefined)
    );
    
    await updateDoc(taskRef, {
      ...cleanUpdates,
      updatedAt: new Date().toISOString(),
    });
    
    let action = "TASK_UPDATED";
    if (updates.isArchived === true) action = "TASK_ARCHIVED";
    if (updates.status === "DELETED") action = "TASK_DELETED";
    if (updates.status === "TODO") action = "TASK_REOPENED";
    if (updates.status === "IN_PROGRESS" || updates.status === "WAITING" || updates.status === "IN_REVIEW") action = "STATUS_CHANGED";
    if (updates.status === "COMPLETED") action = "TASK_COMPLETED";
    
    if (updates.priority) action = "PRIORITY_CHANGED";
    if (updates.dueDate) action = "DUE_DATE_CHANGED";
    if (updates.assigneeId) action = "ASSIGNEE_CHANGED";
    
    try {
      await logActivity(id, action, updates);
    } catch (e) {
      console.error("Non-fatal error logging activity:", e);
    }

    if (currentWorkspace) {
      try {
        await AutomationEngine.evaluateRules("TASK_UPDATED", { id, ...updates }, user.id, currentWorkspace.id);
        
        if (action === "STATUS_CHANGED") {
          await AutomationEngine.evaluateRules("STATUS_CHANGED", { id, ...updates }, user.id, currentWorkspace.id);
        }
        if (action === "TASK_COMPLETED") {
          await AutomationEngine.evaluateRules("TASK_COMPLETED", { id, ...updates }, user.id, currentWorkspace.id);
        }
        if (action === "ASSIGNEE_CHANGED") {
          await AutomationEngine.evaluateRules("TASK_ASSIGNED", { id, ...updates }, user.id, currentWorkspace.id);
        }
      } catch (e) {
        console.error("Non-fatal error in automation engine:", e);
      }
    }

    // Notifications
    if (existingTask) {
      try {
        if (updates.assigneeId && updates.assigneeId !== existingTask.assigneeId && updates.assigneeId !== user.id) {
          await addNotification(
            updates.assigneeId,
            "ASSIGNED_TASK",
            "Task Reassigned",
            `You were assigned to task: ${existingTask.title}`,
            `/tasks/${id}`,
            user.id
          );
        } else if (updates.status === "COMPLETED" && existingTask.createdBy !== user.id && existingTask.createdBy) {
          await addNotification(
            existingTask.createdBy,
            "TASK_COMPLETED",
            "Task Completed",
            `Task completed: ${existingTask.title}`,
            `/tasks/${id}`,
            user.id
          );
        }
      } catch (e) {
        console.error("Non-fatal error adding notification:", e);
      }
    }
  };

  const deleteTask = async (id: string) => {
    if (!user) return;
    const taskRef = doc(db, "tasks", id);
    // Soft delete
    await updateDoc(taskRef, {
      status: "DELETED",
      isDeleted: true,
      deletedAt: new Date().toISOString(),
    });
    await logActivity(id, "TASK_DELETED");
  };

  const addSection = async (sectionData: Omit<TaskSection, "id">) => {
    if (!user) return;
    
    // Prevent duplicate sections
    const existingSection = sections.find(
      (s) =>
        s.projectId === sectionData.projectId &&
        s.name.trim().toLowerCase() === sectionData.name.trim().toLowerCase()
    );

    if (existingSection) {
      console.warn(`Section with name "${sectionData.name}" already exists.`);
      return;
    }

    const newSectionId = `sec-${Date.now()}`;
    await setDoc(doc(db, "taskSections", newSectionId), sectionData);
  };

  const updateSection = async (id: string, updates: Partial<TaskSection>) => {
    if (!user) return;
    
    // Prevent duplicate rename
    if (updates.name) {
       const existingSection = sections.find(
          (s) =>
            s.id !== id &&
            s.projectId === (updates.projectId || sections.find(ss => ss.id === id)?.projectId) &&
            s.name.trim().toLowerCase() === updates.name!.trim().toLowerCase()
       );
       if (existingSection) return;
    }

    const sectionRef = doc(db, "taskSections", id);
    await updateDoc(sectionRef, updates);
  };

  const deleteSection = async (id: string) => {
    if (!user) return;
    
    // First update all tasks in this section to have no section
    const tasksInSection = tasks.filter(t => t.sectionId === id);
    const updates = tasksInSection.map(t => 
      updateDoc(doc(db, "tasks", t.id), { sectionId: null })
    );
    await Promise.all(updates);
    
    const sectionRef = doc(db, "taskSections", id);
    await deleteDoc(sectionRef);
  };

  const toggleTaskFavorite = async (id: string) => {
    if (!user) return;
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    
    await updateTask(id, { isFavorite: !task.isFavorite });
  };

  const value = React.useMemo(() => ({
    tasks,
    sections,
    getProjectTasks,
    getProjectSections,
    addTask,
    updateTask,
    deleteTask,
    addSection,
    updateSection,
    deleteSection,
    toggleTaskFavorite,
  }), [tasks, sections]);

  return (
    <TaskContext.Provider value={value}>
      {children}
    </TaskContext.Provider>
  );
}

export function useTasks() {
  const context = useContext(TaskContext);
  if (context === undefined) {
    throw new Error("useTasks must be used within a TaskProvider");
  }
  return context;
}
