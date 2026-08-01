import React, { createContext, useContext, useState, useEffect, ReactNode, useMemo } from "react";
import type { Employee, Team, Department, TeamMember, Invitation } from "../types";
import { db } from "../lib/firebase";
import { collection, onSnapshot, doc, setDoc, updateDoc, deleteDoc, query, where, arrayUnion } from "firebase/firestore";
import { useAuth } from "./AuthContext";
import { useWorkspace } from "./WorkspaceContext";
import { useCollaboration } from "./CollaborationContext";
import { useMembers } from "./MemberContext";

interface OrganizationContextType {
  employees: Employee[];
  departments: Department[];
  teams: Team[];
  teamMembers: TeamMember[];
  invitations: Invitation[];
  getEmployee: (id: string) => Employee | undefined;
  getDepartment: (id: string) => Department | undefined;
  getTeam: (id: string) => Team | undefined;
  getEmployeeTeams: (employeeId: string) => Team[];
  getTeamMembers: (teamId: string) => Employee[];
  getDepartmentMembers: (departmentId: string) => Employee[];
  getDirectReports: (managerId: string) => Employee[];
  
  // Employee Actions
  createEmployee: (employeeData: Partial<Employee>, authData?: { password?: string, requirePasswordChange?: boolean, inviteByEmail?: boolean }) => Promise<void>;
  updateEmployee: (id: string, updates: Partial<Employee>) => Promise<void>;
  deleteEmployee: (id: string, softDelete?: boolean) => Promise<void>;

  // Team Actions
  createTeam: (team: Partial<Team> & { initialMembers?: string[] }) => Promise<Team>;
  updateTeam: (id: string, updates: Partial<Team>) => Promise<void>;
  deleteTeam: (id: string) => Promise<void>;
  archiveTeam: (id: string) => Promise<void>;
  restoreTeam: (id: string) => Promise<void>;
  
  // Member Actions
  addTeamMember: (teamId: string, userId: string, role: TeamMember["role"]) => Promise<void>;
  removeTeamMember: (memberId: string) => Promise<void>;
  updateTeamMemberRole: (memberId: string, role: TeamMember["role"]) => Promise<void>;
  // Invitation Actions
  inviteMember: (teamId: string, email: string, role: TeamMember["role"]) => Promise<void>;
  cancelInvitation: (invitationId: string) => Promise<void>;
  acceptInvitation: (invitationId: string) => Promise<void>;
  declineInvitation: (invitationId: string) => Promise<void>;
}

const OrganizationContext = createContext<OrganizationContextType | undefined>(undefined);

import { initializeApp, deleteApp } from "firebase/app";
import { getAuth, createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { firebaseConfig } from "../lib/firebase";

export function OrganizationProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { currentWorkspace } = useWorkspace();
  const { addNotification } = useCollaboration();
  
  const { members: workspaceMembers, createMember, updateMember: updateWorkspaceMember, deleteMember: deleteWorkspaceMember } = useMembers();
  const employees: any[] = workspaceMembers.map(m => ({ ...m, name: m.displayName || m.firstName, avatarUrl: m.photoURL, userId: m.userId || m.id }));
  const [departments, setDepartments] = useState<Department[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);

  useEffect(() => {
    if (!user || !currentWorkspace) {
      
      setDepartments([]);
      setTeams([]);
      setTeamMembers([]);
      setInvitations([]);
      return;
    }
    
    const unsubs: (() => void)[] = [];
    
    const wsQ = (col: string) => query(collection(db, col), where("workspaceId", "==", currentWorkspace.id));
    
    
    
    unsubs.push(onSnapshot(wsQ("departments"), (snap) => {
      setDepartments(snap.docs.map(d => ({ id: d.id, ...d.data() } as Department)));
    }));
    
    unsubs.push(onSnapshot(wsQ("teams"), (snap) => {
      let loadedTeams = snap.docs.map(d => ({ id: d.id, ...d.data() } as Team));
      const isOwner = currentWorkspace.ownerId === user.id;
      const isSystemAdmin = user.isSystemAdmin;
      
      // If not an admin/owner, we will wait for teamMembers to load to filter them,
      // but actually teamMembers is also fetched here. Let's do client-side filtering below.
      setTeams(loadedTeams);
    }));
    
    unsubs.push(onSnapshot(wsQ("teamMembers"), (snap) => {
      setTeamMembers(snap.docs.map(d => ({ id: d.id, ...d.data() } as TeamMember)));
    }));
    
    unsubs.push(onSnapshot(wsQ("invitations"), (snap) => {
      setInvitations(snap.docs.map(d => ({ id: d.id, ...d.data() } as Invitation)));
    }));
    
    return () => unsubs.forEach(u => u());
  }, [user, currentWorkspace]);

  const getEmployee = (id: string) => employees.find((e) => e.userId === id || e.id === id);
  const getDepartment = (id: string) => departments.find((d) => d.id === id);
  const getTeam = (id: string) => teams.find((t) => t.id === id);

  const getEmployeeTeams = (employeeId: string) => {
    const members = teamMembers.filter(m => m.userId === employeeId);
    const myTeamIds = members.map(m => m.teamId);
    return teams.filter(t => myTeamIds.includes(t.id));
  };

  const getTeamMembers = (teamId: string) => {
    const members = teamMembers.filter(m => m.teamId === teamId);
    const userIds = members.map(m => m.userId);
    return employees.filter(e => userIds.includes(e.userId) && e.employmentStatus !== "DELETED");
  };
  
  const getDepartmentMembers = (departmentId: string) =>
    employees.filter((e) => e.departmentId === departmentId && e.employmentStatus !== "DELETED");
    
  const getDirectReports = (managerId: string) =>
    employees.filter((e) => e.managerId === managerId && e.employmentStatus !== "DELETED");

  const createEmployee = async (employeeData: Partial<Employee>, authData?: { password?: string, requirePasswordChange?: boolean, inviteByEmail?: boolean }) => {
    if (!user || !currentWorkspace) throw new Error("Not authenticated");

    let targetUserId = `user-${Date.now()}`;

    if (!authData?.inviteByEmail && authData?.password && employeeData.email) {
      const secondaryApp = initializeApp(firebaseConfig, `SecondaryApp_${Date.now()}`);
      const secondaryAuth = getAuth(secondaryApp);
      try {
        const userCred = await createUserWithEmailAndPassword(secondaryAuth, employeeData.email, authData.password);
        await updateProfile(userCred.user, { displayName: employeeData.name });
        targetUserId = userCred.user.uid;
        
        const { getFirestore } = await import("firebase/firestore");
        const secondaryDb = getFirestore(secondaryApp, firebaseConfig.firestoreDatabaseId);
        
        // Create user document in users collection using secondaryDb
        await setDoc(doc(secondaryDb, "users", targetUserId), {
          id: targetUserId,
          name: employeeData.name || "",
          firstName: employeeData.firstName || "",
          lastName: employeeData.lastName || "",
          displayName: employeeData.displayName || employeeData.name || "",
          email: employeeData.email,
          avatarUrl: employeeData.avatarUrl || "",
          jobTitle: employeeData.jobTitle || "",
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

    const employeeRef = doc(collection(db, "employees"));
    const newEmployee: Employee = {
      id: employeeRef.id,
      userId: targetUserId,
      workspaceId: currentWorkspace.id,
      name: employeeData.name || "",
      firstName: employeeData.firstName || "",
      lastName: employeeData.lastName || "",
      displayName: employeeData.displayName || "",
      email: employeeData.email || "",
      employeeId: employeeData.employeeId || "",
      avatarUrl: employeeData.avatarUrl || "",
      jobTitle: employeeData.jobTitle || "Member",
      departmentId: employeeData.departmentId || "",
      teamIds: employeeData.teamIds || [],
      managerId: employeeData.managerId || "",
      phone: employeeData.phone || "",
      location: employeeData.location || "",
      joinDate: employeeData.joinDate || new Date().toISOString(),
      employmentStatus: employeeData.employmentStatus || "FULL_TIME",
      organizationRole: employeeData.organizationRole || "MEMBER",
      availability: "AVAILABLE",
      skills: [],
      timeZone: employeeData.timeZone || Intl.DateTimeFormat().resolvedOptions().timeZone,
      language: employeeData.language || navigator.language || "en-US",
      themePreference: employeeData.themePreference || "system",
    };

    await setDoc(employeeRef, newEmployee);

    const wsMemberRef = doc(db, "workspace_members", `${currentWorkspace.id}_${targetUserId}`);
    await setDoc(wsMemberRef, {
      workspaceId: currentWorkspace.id,
      userId: targetUserId,
      role: employeeData.organizationRole || "MEMBER",
      joinedAt: new Date().toISOString(),
    }, { merge: true });

    const wsRef = doc(db, "workspaces", currentWorkspace.id);
    await updateDoc(wsRef, {
      members: arrayUnion(targetUserId)
    });

    if (employeeData.teamIds && employeeData.teamIds.length > 0) {
      for (const teamId of employeeData.teamIds) {
        await addTeamMember(teamId, targetUserId, "MEMBER");
      }
    }

    if (authData?.inviteByEmail && employeeData.email) {
       // Simulate invitation creation if inviting by email
       // But usually we just use `inviteMember` for a team. For workspace, we'll store a workspace invite.
       const newId = `inv-${Date.now()}`;
       const expiresAt = new Date();
       expiresAt.setDate(expiresAt.getDate() + 7);
       await setDoc(doc(db, "invitations", newId), {
         id: newId,
         email: employeeData.email,
         workspaceId: currentWorkspace.id,
         role: employeeData.organizationRole || "MEMBER",
         invitedBy: user.id,
         status: "PENDING",
         expiresAt: expiresAt.toISOString(),
         createdAt: new Date().toISOString()
       });
    }

    await logActivity("MEMBER_CREATED", "workspace", { employeeId: newEmployee.id, name: newEmployee.name });
  };

  const updateEmployee = async (id: string, updates: Partial<Employee>) => {
    // try to find member id by employee id (which is now same as member id)
    await updateWorkspaceMember(id, {
      displayName: updates.name,
      department: updates.department,
      jobTitle: updates.jobTitle,
      photoURL: updates.avatarUrl
    });
  };

  const deleteEmployee = async (id: string, softDelete: boolean = true) => {
    const employee = employees.find(e => e.id === id || e.userId === id);
    if (!employee) return;
    
    if (softDelete) {
      await updateDoc(doc(db, "employees", id), { employmentStatus: "DELETED", isArchived: true });
      await logActivity("MEMBER_SOFT_DELETED", "workspace", { employeeId: id });
    } else {
      await deleteDoc(doc(db, "employees", id));
      await logActivity("MEMBER_PERMANENTLY_DELETED", "workspace", { employeeId: id });
    }
  };

  const logActivity = async (action: string, teamId: string, details?: any) => {
    try {
      const actId = `act-${Date.now()}`;
      await setDoc(doc(db, "activities", actId), {
        id: actId,
        type: action,
        teamId,
        actorId: user?.id,
        details,
        createdAt: new Date().toISOString()
      });
    } catch (e) {
      console.error("Failed to log activity", e);
    }
  };

  const createTeam = async (team: Partial<Team> & { initialMembers?: string[] }) => {
    if (!user) throw new Error("Not authenticated");
    const newId = `team-${Date.now()}`;
    const newTeam: Team = {
      id: newId,
      workspaceId: currentWorkspace.id,
      name: team.name || "New Team",
      description: team.description || "",
      color: team.color || "#3b82f6",
      icon: team.icon || "Users",
      leadId: team.leadId,
      visibility: team.visibility || "PUBLIC",
      status: "ACTIVE",
      isArchived: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    await setDoc(doc(db, "teams", newId), newTeam);
    
    // Automatically add creator as OWNER
    await addTeamMember(newId, user.id, "OWNER");
    
    if (team.initialMembers && team.initialMembers.length > 0) {
      for (const memberId of team.initialMembers) {
        if (memberId !== user.id) {
          await addTeamMember(newId, memberId, "MEMBER");
        }
      }
    }
    
    await logActivity("TEAM_CREATED", newId, { name: newTeam.name });
    
    return newTeam;
  };

  const updateTeam = async (id: string, updates: Partial<Team>) => {
    await updateDoc(doc(db, "teams", id), {
      ...updates,
      updatedAt: new Date().toISOString()
    });
    await logActivity("TEAM_UPDATED", id, updates);
  };

  const deleteTeam = async (id: string) => {
    await updateDoc(doc(db, "teams", id), { status: "DELETED" });
    await logActivity("TEAM_DELETED", id);
  };

  const archiveTeam = async (id: string) => {
    await updateDoc(doc(db, "teams", id), { isArchived: true, status: "ARCHIVED", updatedAt: new Date().toISOString() });
    await logActivity("TEAM_ARCHIVED", id);
  };

  const restoreTeam = async (id: string) => {
    await updateDoc(doc(db, "teams", id), { isArchived: false, status: "ACTIVE", updatedAt: new Date().toISOString() });
    await logActivity("TEAM_RESTORED", id);
  };
  
  const addTeamMember = async (teamId: string, userId: string, role: TeamMember["role"]) => {
    const newId = `tm-${Date.now()}`;
    const member: TeamMember = {
      id: newId,
      userId,
      teamId,
      role,
      status: "ACTIVE",
      joinedAt: new Date().toISOString()
    };
    await setDoc(doc(db, "teamMembers", newId), member);
    await logActivity("MEMBER_ADDED", teamId, { userId, role });
    const team = teams.find(t => t.id === teamId);
    if (team && userId !== user?.id) {
      await addNotification(
        userId,
        "MEMBER_JOINED",
        "Added to Team",
        `You were added to the team: ${team.name}`,
        `/teams/${teamId}`,
        user?.id
      );
    }
  };
  
  const removeTeamMember = async (memberId: string) => {
    const member = teamMembers.find(m => m.id === memberId);
    await deleteDoc(doc(db, "teamMembers", memberId));
    if (member) await logActivity("MEMBER_REMOVED", member.teamId, { userId: member.userId });
  };
  
  const updateTeamMemberRole = async (memberId: string, role: TeamMember["role"]) => {
    const member = teamMembers.find(m => m.id === memberId);
    await updateDoc(doc(db, "teamMembers", memberId), { role });
    if (member) await logActivity("ROLE_CHANGED", member.teamId, { userId: member.userId, role });
  };

  const inviteMember = async (teamId: string, email: string, role: TeamMember["role"]) => {
    if (!user) throw new Error("Not authenticated");
    const newId = `inv-${Date.now()}`;
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // Expires in 7 days
    
    const invitation: Invitation = {
      id: newId,
      email,
      teamId,
      role,
      invitedBy: user.id,
      status: "PENDING",
      expiresAt: expiresAt.toISOString(),
      createdAt: new Date().toISOString()
    };
    await setDoc(doc(db, "invitations", newId), invitation);
    await logActivity("INVITATION_SENT", teamId, { email, role });
    
    const invitedUser = employees.find(e => e.email === email);
    const team = teams.find(t => t.id === teamId);
    if (invitedUser && team) {
      await addNotification(
        invitedUser.userId,
        "TEAM_INVITATION",
        "Team Invitation",
        `You were invited to join the team: ${team.name}`,
        `/teams/${teamId}`,
        user.id
      );
    }
  };

  const cancelInvitation = async (invitationId: string) => {
    await deleteDoc(doc(db, "invitations", invitationId));
  };

  const acceptInvitation = async (invitationId: string) => {
    if (!user) throw new Error("Not authenticated");
    const invitation = invitations.find(i => i.id === invitationId);
    if (!invitation) throw new Error("Invitation not found");
    
    const team = teams.find(t => t.id === invitation.teamId);
    if (!team) throw new Error("Team not found");

    await updateDoc(doc(db, "invitations", invitationId), { status: "ACCEPTED" });
    await addTeamMember(invitation.teamId, user.id, invitation.role);
    await logActivity("INVITATION_ACCEPTED", invitation.teamId, { userId: user.id });

    // Ensure user is in the workspace
    const wsMemberRef = doc(db, "workspace_members", `${team.workspaceId}_${user.id}`);
    await setDoc(wsMemberRef, {
      workspaceId: team.workspaceId,
      userId: user.id,
      role: "MEMBER",
      joinedAt: new Date().toISOString(),
    }, { merge: true });

    // Check if employee record exists, if not create one
    const existingEmployee = employees.find(e => e.userId === user.id && e.workspaceId === team.workspaceId);
    if (!existingEmployee) {
      const employeeRef = doc(collection(db, "employees"));
      await setDoc(employeeRef, {
        id: employeeRef.id,
        userId: user.id,
        workspaceId: team.workspaceId,
        name: user.name,
        email: user.email,
        avatarUrl: user.avatarUrl || "",
        jobTitle: "Team Member",
        joinDate: new Date().toISOString(),
        employmentStatus: "ACTIVE",
        organizationRole: "MEMBER",
        teamIds: [invitation.teamId],
        skills: [],
        availability: "AVAILABLE"
      });
    }
    
    // Add to workspace members array
    const wsRef = doc(db, "workspaces", team.workspaceId);
    await updateDoc(wsRef, {
      members: arrayUnion(user.id)
    });
  };

  const declineInvitation = async (invitationId: string) => {
    await updateDoc(doc(db, "invitations", invitationId), { status: "DECLINED" });
  };

  const filteredTeams = useMemo(() => {
    if (!user) return [];
    if (user.isSystemAdmin || currentWorkspace?.ownerId === user.id) return teams;
    const userTeamIds = teamMembers.filter(m => m.userId === user.id).map(m => m.teamId);
    return teams.filter(t => userTeamIds.includes(t.id));
  }, [teams, teamMembers, user, currentWorkspace]);

  return (
    <OrganizationContext.Provider
      value={{
        employees,
        departments,
        teams: filteredTeams.filter(t => t.status !== "DELETED"),
        teamMembers,
        invitations,
        getEmployee,
        getDepartment,
        getTeam,
        getEmployeeTeams,
        getTeamMembers,
        getDepartmentMembers,
        getDirectReports,
        createEmployee,
        updateEmployee,
        deleteEmployee,
        createTeam,
        updateTeam,
        deleteTeam,
        archiveTeam,
        restoreTeam,
        addTeamMember,
        removeTeamMember,
        updateTeamMemberRole,
        inviteMember,
        cancelInvitation,
        acceptInvitation,
        declineInvitation,
      }}
    >
      {children}
    </OrganizationContext.Provider>
  );
}

export function useOrganization() {
  const context = useContext(OrganizationContext);
  if (context === undefined) {
    throw new Error("useOrganization must be used within an OrganizationProvider");
  }
  return context;
}
