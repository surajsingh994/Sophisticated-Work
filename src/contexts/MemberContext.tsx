import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import type { WorkspaceMember } from "../types";
import { db } from "../lib/firebase";
import { collection, onSnapshot, doc, setDoc, updateDoc, deleteDoc, query } from "firebase/firestore";
import { useAuth } from "./AuthContext";
import { useWorkspace } from "./WorkspaceContext";
import { initializeApp, deleteApp } from "firebase/app";
import { getAuth, createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { firebaseConfig } from "../lib/firebase";

interface MemberContextType {
  members: WorkspaceMember[];
  getMember: (id: string) => WorkspaceMember | undefined;
  createMember: (memberData: Partial<WorkspaceMember>, authData?: { password?: string, inviteByEmail?: boolean }) => Promise<void>;
  updateMember: (id: string, updates: Partial<WorkspaceMember>) => Promise<void>;
  deleteMember: (id: string, action: "DEACTIVATE" | "SUSPENDED" | "ARCHIVE" | "DELETE") => Promise<void>;
}

const MemberContext = createContext<MemberContextType | undefined>(undefined);

export function MemberProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { currentWorkspace } = useWorkspace();
  const [members, setMembers] = useState<WorkspaceMember[]>([]);

  useEffect(() => {
    if (!user || !currentWorkspace) {
      setMembers([]);
      return;
    }
    
    // Master Admin sees all workspaces' members? The prompt says "Master Admin sees every member... Across the platform."
    // But since members are now inside workspaces/{workspaceId}/workspaceMembers, to see ALL members across the platform, we need a collectionGroup query!
    // However, the sprint says: "Each workspace only displays its own members."
    // "Master Admin sees every member... Across the platform." - maybe in a specific Master Admin view, they query collectionGroup.
    // But in the regular workspace view, they should see currentWorkspace members.
    // We'll stick to currentWorkspace for the MemberProvider.
    
    const membersRef = collection(db, "workspaces", currentWorkspace.id, "workspaceMembers");
    const unsubscribe = onSnapshot(membersRef, (snap) => {
      setMembers(snap.docs.map(d => ({ id: d.id, ...d.data() } as WorkspaceMember)));
    });

    return () => unsubscribe();
  }, [user, currentWorkspace]);

  const getMember = (id: string) => members.find(m => m.id === id);

  const createMember = async (memberData: Partial<WorkspaceMember>, authData?: { password?: string, inviteByEmail?: boolean }) => {
    if (!user || !currentWorkspace) throw new Error("Not authenticated");

    let targetUserId = `user-\${Date.now()}`;

    if (!authData?.inviteByEmail && authData?.password && memberData.email) {
      const secondaryApp = initializeApp(firebaseConfig, `SecondaryApp_\${Date.now()}`);
      const secondaryAuth = getAuth(secondaryApp);
      try {
        const userCred = await createUserWithEmailAndPassword(secondaryAuth, memberData.email, authData.password);
        await updateProfile(userCred.user, { displayName: memberData.displayName || memberData.firstName || "" });
        targetUserId = userCred.user.uid;
        
        // Optionally create in global users collection if needed, but per instructions, we just need them in workspaceMembers.
        // We will create the global users doc just so Firebase Auth has a corresponding user doc.
        const { getFirestore } = await import("firebase/firestore");
        const secondaryDb = getFirestore(secondaryApp, firebaseConfig.firestoreDatabaseId);
        await setDoc(doc(secondaryDb, "users", targetUserId), {
          id: targetUserId,
          name: memberData.displayName || "",
          email: memberData.email,
          createdAt: new Date().toISOString()
        });
      } catch (err: any) {
        console.error("Failed to create auth user:", err);
        throw new Error(err.message || "Failed to create authentication user.");
      } finally {
        await secondaryAuth.signOut();
        await deleteApp(secondaryApp);
      }
    }

    const memberRef = doc(collection(db, "workspaces", currentWorkspace.id, "workspaceMembers"), targetUserId);
    const newMember: WorkspaceMember = {
      id: memberRef.id,
      workspaceId: currentWorkspace.id,
      userId: targetUserId,
      firstName: memberData.firstName || "",
      lastName: memberData.lastName || "",
      displayName: memberData.displayName || memberData.firstName || "",
      email: memberData.email || "",
      phone: memberData.phone || "",
      photoURL: memberData.photoURL || "",
      department: memberData.department || "",
      jobTitle: memberData.jobTitle || "",
      role: memberData.role || "MEMBER",
      permissions: memberData.permissions || [],
      employmentType: memberData.employmentType || "",
      timeZone: memberData.timeZone || "",
      status: memberData.status || "ACTIVE",
      managerId: memberData.managerId || "",
      notes: memberData.notes || "",
      joinedAt: new Date().toISOString(),
      lastActive: new Date().toISOString()
    };

    await setDoc(memberRef, newMember);
    
    // Also make sure they are in the workspace members array for access
    const wsRef = doc(db, "workspaces", currentWorkspace.id);
    const { arrayUnion } = await import("firebase/firestore");
    await updateDoc(wsRef, {
       members: arrayUnion(targetUserId)
    });
  };

  const updateMember = async (id: string, updates: Partial<WorkspaceMember>) => {
    if (!currentWorkspace) return;
    const memberRef = doc(db, "workspaces", currentWorkspace.id, "workspaceMembers", id);
    await updateDoc(memberRef, updates);
  };

  const deleteMember = async (id: string, action: "DEACTIVATE" | "SUSPENDED" | "ARCHIVE" | "DELETE") => {
    if (!currentWorkspace) return;
    const memberRef = doc(db, "workspaces", currentWorkspace.id, "workspaceMembers", id);
    if (action === "DELETE") {
      await deleteDoc(memberRef);
      // Remove from workspace array
      const wsRef = doc(db, "workspaces", currentWorkspace.id);
      const { arrayRemove } = await import("firebase/firestore");
      await updateDoc(wsRef, { members: arrayRemove(id) });
    } else if (action === "ARCHIVE") {
      await updateDoc(memberRef, { status: "ARCHIVED" });
    } else if (action === "DEACTIVATE" || action === "SUSPENDED") {
      await updateDoc(memberRef, { status: action === "SUSPENDED" ? "SUSPENDED" : "INACTIVE" });
    }
  };

  const value = React.useMemo(() => ({ members, getMember, createMember, updateMember, deleteMember }), [members]);

  return (
    <MemberContext.Provider value={value}>
      {children}
    </MemberContext.Provider>
  );
}

export function useMembers() {
  const context = useContext(MemberContext);
  if (context === undefined) {
    throw new Error("useMembers must be used within a MemberProvider");
  }
  return context;
}
