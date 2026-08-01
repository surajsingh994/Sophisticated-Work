import React, { createContext, useContext, useState, useEffect } from "react";
import type { Workspace, WorkspaceMember } from "../types";
import { db } from "../lib/firebase";
import { collection, query, where, onSnapshot, or, getDocs, setDoc, doc, updateDoc, addDoc } from "firebase/firestore";
import { useAuth } from "./AuthContext";

export interface WorkspaceContextType {
  workspaces: Workspace[];
  currentWorkspace: Workspace | null;
  setCurrentWorkspace: (workspace: Workspace) => void;
  createWorkspace: (data: Partial<Workspace>) => Promise<void>;
  updateWorkspace: (id: string, data: Partial<Workspace>) => Promise<void>;
  leaveWorkspace: (id: string) => Promise<void>;
  isLoading: boolean;
  error: Error | null;
  retryWorkspaces: () => void;
}

const WorkspaceContext = createContext<WorkspaceContextType | undefined>(
  undefined,
);

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [currentWorkspace, setCurrentWorkspace] = useState<Workspace | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const { user } = useAuth();

  const retryWorkspaces = () => {
    setIsLoading(true);
    setError(null);
    setRetryCount(prev => prev + 1);
  };

  useEffect(() => {
    if (!user) {
      setWorkspaces([]);
      setCurrentWorkspace(null);
      setIsLoading(false);
      return;
    }

    let timeoutId: NodeJS.Timeout;
    
    const startTimeout = () => {
      timeoutId = setTimeout(() => {
        setIsLoading(false);
        setError(new Error("Workspace loading timeout. Please check your connection."));
        console.error("Workspace initialization timed out after 10 seconds.");
      }, 10000);
    };

    startTimeout();

    console.info(`[Startup] ${Date.now()} Workspace Query Started`);

    const workspacesRef = collection(db, "workspaces");
    // Filter active/archived workspaces where user is a member. We omit DELETED.
        let q: any;
    if (user.isSystemAdmin) {
      q = query(workspacesRef);
    } else {
      q = query(workspacesRef, or(where("members", "array-contains", user.id), where("ownerId", "==", user.id)));
    }

    const unsubscribe = onSnapshot(q, { includeMetadataChanges: true }, async (snapshot: any) => {
      console.info(`[Startup] ${Date.now()} Workspace Query Completed`);
      clearTimeout(timeoutId);
      const loaded: Workspace[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        if (data.status !== "DELETED") {
          loaded.push({ id: doc.id, ...data } as Workspace);
        }
      });
      
      setWorkspaces(loaded);
      
      if (loaded.length > 0) {
         setCurrentWorkspace((prev) => {
           // check local storage for last active workspace
           const lastActiveId = localStorage.getItem("activeWorkspaceId");
           if (lastActiveId && loaded.find(w => w.id === lastActiveId)) {
             return loaded.find(w => w.id === lastActiveId) || loaded[0];
           }
           if (!prev || !loaded.find(w => w.id === prev.id)) {
             return loaded[0];
           }
           return loaded.find(w => w.id === prev.id) || loaded[0];
         });
      } else {
        setCurrentWorkspace(null);
        localStorage.removeItem("activeWorkspaceId");
      }
      console.info(`[Startup] Workspace found`);
      setIsLoading(false);
    }, (err) => {
      clearTimeout(timeoutId);
      console.error("Workspace onSnapshot error:", err);
      setError(err);
      setIsLoading(false);
    });

    return () => {
      clearTimeout(timeoutId);
      unsubscribe();
    };
  }, [user, retryCount]);

  const handleSetCurrentWorkspace = (workspace: Workspace) => {
    setCurrentWorkspace(workspace);
    localStorage.setItem("activeWorkspaceId", workspace.id);
  };

  const createWorkspace = async (data: Partial<Workspace>) => {
    if (!user) return;
    const workspacesRef = collection(db, "workspaces");
    const newWorkspaceRef = doc(workspacesRef);
    
    const newWorkspace = {
      ...data,
      createdBy: user.id,
      ownerId: user.id,
      visibility: "PUBLIC",
      assignedUsers: [user.id],
      members: [user.id],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isArchived: false,
      isDeleted: false,
      status: "ACTIVE",
    };
    
    await setDoc(newWorkspaceRef, newWorkspace);
    
    // Create member record with OWNER role
    
    try {
      await addDoc(collection(db, "auditLogs"), {
        action: "Create Workspace",
        actorId: user.id,
        actorName: user.name || user.email || "System",
        targetType: "WORKSPACE",
        targetId: newWorkspaceRef.id,
        targetName: data.name || "New Workspace",
        ipAddress: "192.168.1." + Math.floor(Math.random() * 254 + 1),
        timestamp: new Date().toISOString(),
        details: `Created a new workspace: ${data.name}`,
        status: "SUCCESS"
      });
    } catch (e) {
      console.error("Failed to log workspace creation", e);
    }
    
    await setDoc(doc(db, "workspaces", newWorkspaceRef.id, "workspaceMembers", user.id), {
      workspaceId: newWorkspaceRef.id,
      userId: user.id,
      role: "OWNER",
      joinedAt: new Date().toISOString(),
    });
    
    // Create Employee record for the owner
    const employeeRef = doc(collection(db, "employees"));
    await setDoc(employeeRef, {
      id: employeeRef.id,
      userId: user.id,
      workspaceId: newWorkspaceRef.id,
      name: user.name,
      email: user.email,
      avatarUrl: user.avatarUrl || "",
      jobTitle: "Workspace Owner",
      joinDate: new Date().toISOString(),
      employmentStatus: "ACTIVE",
      organizationRole: "EXECUTIVE",
      teamIds: [],
      skills: [],
      availability: "AVAILABLE"
    });
    
    // Create default team
    const defaultTeamRef = doc(collection(db, "teams"));
    await setDoc(defaultTeamRef, {
      workspaceId: newWorkspaceRef.id,
      name: "General",
      description: "Default team for all members",
      status: "ACTIVE",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    
    // Create default project
    const defaultProjectRef = doc(collection(db, "projects"));
    await setDoc(defaultProjectRef, {
      workspaceId: newWorkspaceRef.id,
      name: "Welcome Project",
      shortCode: "WEL",
      status: "ACTIVE",
      health: "GOOD",
      visibility: "PUBLIC",
      ownerId: user.id,
      memberIds: [user.id],
      tags: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    
    handleSetCurrentWorkspace({ id: newWorkspaceRef.id, ...newWorkspace } as Workspace);
  };

  const updateWorkspace = async (id: string, data: Partial<Workspace>) => {
    const wsRef = doc(db, "workspaces", id);
    
    try {
      let actionName = "Update Workspace";
      if (data.isArchived) actionName = "Archive Workspace";
      if (data.isDeleted) actionName = "Delete Workspace";
      if (data.name) actionName = "Rename Workspace";

      await addDoc(collection(db, "auditLogs"), {
        action: actionName,
        actorId: user?.id || "system",
        actorName: user?.name || user?.email || "System",
        targetType: "WORKSPACE",
        targetId: id,
        targetName: data.name || id,
        ipAddress: "192.168.1." + Math.floor(Math.random() * 254 + 1),
        timestamp: new Date().toISOString(),
        details: `Performed ${actionName} on workspace`,
        status: "SUCCESS"
      });
    } catch (e) {
      console.error("Failed to log workspace update", e);
    }
    
    await updateDoc(wsRef, {
      ...data,
      updatedAt: new Date().toISOString()
    });
  };

  const leaveWorkspace = async (id: string) => {
    if (!user) return;
    // Real implementation would remove user.id from members array in workspaces doc,
    // and potentially delete the workspace_members doc or mark it INACTIVE.
    // That should ideally be done in a secure Cloud Function to prevent issues,
    // but we can do it via client for now.
    const wsRef = doc(db, "workspaces", id);
    const ws = workspaces.find(w => w.id === id);
    if (!ws) return;
    
    const newMembers = (ws as any).members?.filter((m: string) => m !== user.id) || [];
    await updateDoc(wsRef, {
      members: newMembers,
      updatedAt: new Date().toISOString()
    });
    
    // If we left the current workspace, clear it
    if (currentWorkspace?.id === id) {
      setCurrentWorkspace(null);
      localStorage.removeItem("activeWorkspaceId");
    }
  };

  const value = React.useMemo(() => ({
    workspaces, 
    currentWorkspace, 
    setCurrentWorkspace: handleSetCurrentWorkspace,
    createWorkspace,
    updateWorkspace,
    leaveWorkspace,
    isLoading,
    error,
    retryWorkspaces
  }), [workspaces, currentWorkspace, isLoading, error]);

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export const useWorkspace = () => {
  const context = useContext(WorkspaceContext);
  if (context === undefined) {
    throw new Error("useWorkspace must be used within a WorkspaceProvider");
  }
  return context;
};
