import React, { createContext, useContext, useState, ReactNode } from "react";
import {
  Organization,
  AdminUser,
  AdminWorkspace,
  AuditLog,
  SecurityEvent,
} from "../types";

interface AdminContextType {
  organization: Organization;
  users: AdminUser[];
  workspaces: AdminWorkspace[];
  auditLogs: AuditLog[];
  securityEvents: SecurityEvent[];
}

const mockOrg: Organization = {
  id: "org-1",
  name: "Acme Corporation",
  domain: "acme.corp",
  regionalSettings: {
    timezone: "UTC-8",
    language: "en-US",
    dateFormat: "MM/DD/YYYY",
    timeFormat: "12h",
  },
};

const mockUsers: AdminUser[] = [
  {
    id: "u-1",
    name: "Sarah Jenkins",
    email: "sarah@acme.corp",
    status: "ACTIVE",
    department: "Engineering",
    role: "System Admin",
    teams: ["Core Platform", "DevOps"],
    lastLogin: new Date(Date.now() - 3600000).toISOString(),
    authStatus: "MFA_ENABLED",
    workspaceIds: ["ws-1", "ws-2"],
  },
  {
    id: "u-2",
    name: "David Chen",
    email: "david@acme.corp",
    status: "ACTIVE",
    department: "Design",
    role: "Member",
    teams: ["Product Design"],
    lastLogin: new Date(Date.now() - 86400000).toISOString(),
    authStatus: "PASSWORD_ONLY",
    workspaceIds: ["ws-1"],
  },
  {
    id: "u-3",
    name: "Elena Rodriguez",
    email: "elena@acme.corp",
    status: "SUSPENDED",
    department: "Product",
    role: "Manager",
    teams: ["Growth"],
    lastLogin: new Date(Date.now() - 7 * 86400000).toISOString(),
    authStatus: "MFA_ENABLED",
    workspaceIds: ["ws-2"],
  },
];

const mockWorkspaces: AdminWorkspace[] = [
  {
    id: "ws-1",
    name: "Product Development",
    ownerId: "u-1",
    status: "ACTIVE",
    userCount: 45,
    storageUsed: 1024 * 1024 * 1024 * 50, // 50GB
    createdAt: "2023-01-15T00:00:00Z",
  },
  {
    id: "ws-2",
    name: "Product Campaigns",
    ownerId: "u-3",
    status: "ACTIVE",
    userCount: 12,
    storageUsed: 1024 * 1024 * 1024 * 120, // 120GB
    createdAt: "2023-03-20T00:00:00Z",
  },
];

const mockAuditLogs: AuditLog[] = [
  {
    id: "al-1",
    action: "USER_CREATED",
    actorId: "u-1",
    actorName: "Sarah Jenkins",
    targetType: "USER",
    targetId: "u-4",
    targetName: "New Employee",
    ipAddress: "192.168.1.1",
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    details: "Invited new user to workspace Product Development",
    status: "SUCCESS",
  },
  {
    id: "al-2",
    action: "WORKSPACE_DELETED",
    actorId: "u-1",
    actorName: "Sarah Jenkins",
    targetType: "WORKSPACE",
    targetId: "ws-3",
    targetName: "Old Project",
    ipAddress: "192.168.1.1",
    timestamp: new Date(Date.now() - 86400000).toISOString(),
    details: "Deleted archived workspace",
    status: "SUCCESS",
  },
];

const mockSecurityEvents: SecurityEvent[] = [
  {
    id: "se-1",
    type: "LOGIN_FAILURE",
    userId: "u-3",
    userName: "Elena Rodriguez",
    ipAddress: "45.22.11.33",
    device: "Unknown Device",
    browser: "Chrome 120",
    os: "Windows",
    location: "Unknown Location",
    timestamp: new Date(Date.now() - 3600000 * 5).toISOString(),
    riskLevel: "HIGH",
  },
  {
    id: "se-2",
    type: "MFA_ENABLED",
    userId: "u-2",
    userName: "David Chen",
    ipAddress: "192.168.1.5",
    device: "MacBook Pro",
    browser: "Safari 17",
    os: "macOS",
    location: "San Francisco, CA",
    timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
    riskLevel: "LOW",
  },
];

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export function AdminProvider({ children }: { children: ReactNode }) {
  const [organization] = useState<Organization>(mockOrg);
  const [users] = useState<AdminUser[]>(mockUsers);
  const [workspaces] = useState<AdminWorkspace[]>(mockWorkspaces);
  const [auditLogs] = useState<AuditLog[]>(mockAuditLogs);
  const [securityEvents] = useState<SecurityEvent[]>(mockSecurityEvents);

  return (
    <AdminContext.Provider
      value={{
        organization,
        users,
        workspaces,
        auditLogs,
        securityEvents,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (context === undefined) {
    throw new Error("useAdmin must be used within an AdminProvider");
  }
  return context;
}
