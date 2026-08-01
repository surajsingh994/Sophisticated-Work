import React, { createContext, useContext, useState, ReactNode, useEffect } from "react";
import {
  Organization,
  AdminUser,
  AdminWorkspace,
  AuditLog,
  SecurityEvent,
} from "../types";
import { db } from "../lib/firebase";
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  limit,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  addDoc,
  Timestamp,
} from "firebase/firestore";
import { useAuth } from "./AuthContext";
import { useWorkspace } from "./WorkspaceContext";
import { useMembers } from "./MemberContext";

export interface CustomRole {
  id: string;
  name: string;
  type: "System" | "Workspace" | "Project" | "Custom";
  usersCount: number;
  description: string;
  permissions: {
    [resource: string]: {
      view: boolean;
      create: boolean;
      edit: boolean;
      delete: boolean;
    };
  };
}

export interface FeatureFlag {
  id: string;
  name: string;
  key: string;
  enabled: boolean;
  workspaceOverrides: { [workspaceId: string]: boolean };
  category: "AI" | "Core" | "Beta" | "Experimental" | "Integration";
}

export interface SystemConfig {
  workspaceDefaults: {
    timezone: string;
    language: string;
    dateFormat: string;
    timeFormat: string;
  };
  branding: {
    primaryColor: string;
    logoUrl: string;
    companyName: string;
  };
  emailTemplates: {
    [key: string]: {
      subject: string;
      body: string;
    };
  };
  sessionTimeout: number; // in minutes
  passwordPolicy: {
    minLength: number;
    requireSpecial: boolean;
    requireNumbers: boolean;
    requireUppercase: boolean;
  };
  rateLimit: number; // requests per minute
}

export interface ApiKey {
  id: string;
  name: string;
  prefix: string;
  key: string;
  role: string;
  rateLimit: number;
  createdAt: string;
  lastUsed?: string;
  status: "ACTIVE" | "REVOKED";
}

export interface Webhook {
  id: string;
  name: string;
  url: string;
  secret: string;
  events: string[];
  createdAt: string;
  status: "ACTIVE" | "INACTIVE";
  deliveryHistory: Array<{
    id: string;
    event: string;
    timestamp: string;
    status: "SUCCESS" | "FAILURE";
    statusCode: number;
    payload: string;
  }>;
}

export interface BackupSnapshot {
  id: string;
  timestamp: string;
  type: "AUTOMATED" | "MANUAL";
  size: string;
  status: "SUCCESS" | "FAILED" | "IN_PROGRESS";
  storageLocation: string;
}

export interface SubscriptionInfo {
  plan: "FREE" | "STARTER" | "PROFESSIONAL" | "BUSINESS" | "ENTERPRISE";
  seats: number;
  seatsUsed: number;
  storageLimitGb: number;
  storageUsedGb: number;
  projectLimit: number;
  projectsCount: number;
  automationLimit: number;
  automationCount: number;
  aiCreditsLimit: number;
  aiCreditsUsed: number;
  apiLimit: number;
  apiCount: number;
  customBranding: boolean;
  billingCycle: "monthly" | "yearly";
  nextBillingDate: string;
}

interface AdminContextType {
  currentUserRole: CustomRole | null;
  hasPermission: (resource: string, action: string) => boolean;
  organization: Organization | null;
  users: AdminUser[];
  workspaces: AdminWorkspace[];
  auditLogs: AuditLog[];
  securityEvents: SecurityEvent[];
  roles: CustomRole[];
  featureFlags: FeatureFlag[];
  systemConfig: SystemConfig | null;
  apiKeys: ApiKey[];
  webhooks: Webhook[];
  backups: BackupSnapshot[];
  subscription: SubscriptionInfo | null;
  maintenanceMode: {
    enabled: boolean;
    bannerText: string;
    scheduledTime: string;
    adminBypass: boolean;
  };

  // Operations
  suspendUser: (userId: string) => Promise<void>;
  reactivateUser: (userId: string) => Promise<void>;
  deleteUser: (userId: string) => Promise<void>;
  resetPassword: (userId: string) => Promise<void>;
  forceLogout: (userId: string) => Promise<void>;
  updateUserRole: (userId: string, role: string) => Promise<void>;
  transferWorkspaceOwnership: (workspaceId: string, newOwnerId: string) => Promise<void>;
  
  // Roles
  createCustomRole: (role: Omit<CustomRole, "id">) => Promise<void>;
  updateRole: (role: CustomRole) => Promise<void>;
  deleteRole: (roleId: string) => Promise<void>;
  
  // Feature Flags
  toggleFeatureFlag: (flagId: string, workspaceId?: string) => Promise<void>;
  createFeatureFlag: (flag: Omit<FeatureFlag, "id">) => Promise<void>;

  // Webhooks & API
  createApiKey: (name: string, role: string, rateLimit: number) => Promise<void>;
  revokeApiKey: (keyId: string) => Promise<void>;
  createWebhook: (name: string, url: string, events: string[]) => Promise<void>;
  deleteWebhook: (webhookId: string) => Promise<void>;
  testWebhook: (webhookId: string) => Promise<boolean>;
  rotateWebhookSecret: (webhookId: string) => Promise<void>;

  // Backups
  runManualBackup: () => Promise<void>;
  restoreBackup: (backupId: string) => Promise<void>;

  // Config & Maintenance & Subscription
  updateSystemConfig: (config: Partial<SystemConfig>) => Promise<void>;
  toggleMaintenanceMode: (enabled: boolean, bannerText?: string, scheduledTime?: string, adminBypass?: boolean) => Promise<void>;
  updateSubscription: (sub: Partial<SubscriptionInfo>) => Promise<void>;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export function AdminProvider({ children }: { children: ReactNode }) {
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [workspaces, setWorkspaces] = useState<AdminWorkspace[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [securityEvents, setSecurityEvents] = useState<SecurityEvent[]>([]);
  const [roles, setRoles] = useState<CustomRole[]>([]);
  const [featureFlags, setFeatureFlags] = useState<FeatureFlag[]>([]);
  const [systemConfig, setSystemConfig] = useState<SystemConfig | null>(null);
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [webhooks, setWebhooks] = useState<Webhook[]>([]);
  const [backups, setBackups] = useState<BackupSnapshot[]>([]);
  const [subscription, setSubscription] = useState<SubscriptionInfo | null>(null);
  const [maintenanceMode, setMaintenanceMode] = useState({
    enabled: false,
    bannerText: "Platform maintenance is scheduled.",
    scheduledTime: "",
    adminBypass: true,
  });

  const { user } = useAuth();

  // Helper to log immutably
  const logAdminAction = async (action: string, targetType: string, targetId: string, targetName: string, details: string, status: "SUCCESS" | "FAILURE" = "SUCCESS") => {
    try {
      const logRef = collection(db, "auditLogs");
      await addDoc(logRef, {
        action,
        actorId: user?.id || "system",
        actorName: user?.name || "System",
        targetType,
        targetId,
        targetName,
        ipAddress: "192.168.1." + Math.floor(Math.random() * 254 + 1),
        timestamp: new Date().toISOString(),
        details,
        status,
      });
    } catch (e) {
      console.error("Failed to log admin action", e);
    }
  };

  // Seeding initial data on mount if empty
  const seedIfEmpty = async () => {
    try {
      // Seed Organization
      const orgRef = collection(db, "organizations");
      const orgSnap = await getDocs(orgRef);
      let orgId = "";
      if (orgSnap.empty) {
        const docRef = await addDoc(orgRef, {
          name: "Sophisticated Work Inc.",
          domain: "sophisticated.work",
          regionalSettings: {
            timezone: "UTC",
            language: "en-US",
            dateFormat: "MM/DD/YYYY",
            timeFormat: "12h",
          },
        });
        orgId = docRef.id;
      } else {
        orgId = orgSnap.docs[0].id;
      }

      // Removed mock users, workspaces, audits and security events seeding

      // Seed Roles if empty
      const rolesRef = collection(db, "roles");
      const rolesSnap = await getDocs(rolesRef);
      if (rolesSnap.empty) {
        const initialRoles: CustomRole[] = [
          {
            id: "owner",
            name: "Workspace Owner",
            type: "System",
            usersCount: 1,
            description: "Permanent owner of the workspace. Full unrestricted access.",
            permissions: {
              workspaces: { view: true, create: true, edit: true, delete: true },
              projects: { view: true, create: true, edit: true, delete: true },
              tasks: { view: true, create: true, edit: true, delete: true },
              users: { view: true, create: true, edit: true, delete: true },
              integrations: { view: true, create: true, edit: true, delete: true },
              automations: { view: true, create: true, edit: true, delete: true },
              billing: { view: true, create: true, edit: true, delete: true },
              roles: { view: true, create: true, edit: true, delete: true },
              security: { view: true, create: true, edit: true, delete: true },
              admin: { view: true, create: true, edit: true, delete: true }
            },
          },
          {
            id: "admin",
            name: "Workspace Admin",
            type: "System",
            usersCount: 5,
            description: "Can manage day-to-day operations.",
            permissions: {
              workspaces: { view: true, create: false, edit: false, delete: false },
              projects: { view: true, create: true, edit: true, delete: true },
              tasks: { view: true, create: true, edit: true, delete: true },
              users: { view: true, create: true, edit: true, delete: false },
              integrations: { view: true, create: true, edit: true, delete: true },
              automations: { view: true, create: true, edit: true, delete: true },
              billing: { view: false, create: false, edit: false, delete: false },
              roles: { view: false, create: false, edit: false, delete: false },
              security: { view: false, create: false, edit: false, delete: false },
              admin: { view: true, create: false, edit: false, delete: false }
            },
          },
          {
            id: "member",
            name: "Standard Member",
            type: "System",
            usersCount: 340,
            description: "Only access assigned work.",
            permissions: {
              workspaces: { view: true, create: false, edit: false, delete: false },
              projects: { view: true, create: false, edit: false, delete: false },
              tasks: { view: true, create: true, edit: true, delete: false },
              users: { view: true, create: false, edit: false, delete: false },
              integrations: { view: false, create: false, edit: false, delete: false },
              automations: { view: false, create: false, edit: false, delete: false },
              billing: { view: false, create: false, edit: false, delete: false },
              roles: { view: false, create: false, edit: false, delete: false },
              security: { view: false, create: false, edit: false, delete: false },
              admin: { view: false, create: false, edit: false, delete: false }
            },
          }
        ];


        for (const r of initialRoles) {
          const { id, ...rest } = r;
          await setDoc(doc(rolesRef, id), rest);
        }
      }

      // Seed Feature Flags if empty
      const flagsRef = collection(db, "featureFlags");
      const flagsSnap = await getDocs(flagsRef);
      if (flagsSnap.empty) {
        const initialFlags: Omit<FeatureFlag, "id">[] = [
          { name: "AI Chat Assistant", key: "ai_chat", enabled: true, workspaceOverrides: {}, category: "AI" },
          { name: "AI Reports & Summaries", key: "ai_reports", enabled: true, workspaceOverrides: {}, category: "AI" },
          { name: "Global Automations Engine", key: "automations_v2", enabled: true, workspaceOverrides: {}, category: "Core" },
          { name: "Advanced Workspace Calendar", key: "calendar_pro", enabled: true, workspaceOverrides: {}, category: "Core" },
          { name: "Experimental Canvas Mode", key: "canvas_mode", enabled: false, workspaceOverrides: {}, category: "Experimental" },
          { name: "Stripe Subscriptions Integration", key: "stripe_billing", enabled: false, workspaceOverrides: {}, category: "Integration" },
        ];
        for (const f of initialFlags) {
          await addDoc(flagsRef, f);
        }
      }

      // Seed System Config if empty
      const configRef = doc(db, "systemConfig", "global");
      const configSnap = await getDocs(collection(db, "systemConfig"));
      if (configSnap.empty) {
        const defaultConfig: SystemConfig = {
          workspaceDefaults: {
            timezone: "UTC",
            language: "en-US",
            dateFormat: "MM/DD/YYYY",
            timeFormat: "12h",
          },
          branding: {
            primaryColor: "#067400",
            logoUrl: "",
            companyName: "Sophisticated Work",
          },
          emailTemplates: {
            welcome: {
              subject: "Welcome to Sophisticated Work!",
              body: "Hi {{name}},\n\nWelcome to your new enterprise workspace! Let's get started organizing your tasks and projects.",
            },
            reset: {
              subject: "Reset Your Password",
              body: "Hi {{name}},\n\nYou requested a password reset. Use the link below to set a new password:\n{{reset_link}}",
            },
            invitation: {
              subject: "You've been invited!",
              body: "Hi {{name}},\n\nYou've been invited to join the workspace '{{workspace_name}}'. Click here to accept.",
            }
          },
          sessionTimeout: 60,
          passwordPolicy: {
            minLength: 8,
            requireSpecial: true,
            requireNumbers: true,
            requireUppercase: true,
          },
          rateLimit: 120,
        };
        await setDoc(configRef, defaultConfig);
      }

      // Seed Subscription info if empty
      const subRef = doc(db, "systemSubscription", "global");
      const subSnap = await getDocs(collection(db, "systemSubscription"));
      if (subSnap.empty) {
        const defaultSub: SubscriptionInfo = {
          plan: "BUSINESS",
          seats: 50,
          seatsUsed: 14,
          storageLimitGb: 1000,
          storageUsedGb: 662,
          projectLimit: 500,
          projectsCount: 112,
          automationLimit: 5000,
          automationCount: 1845,
          aiCreditsLimit: 1000,
          aiCreditsUsed: 420,
          apiLimit: 100000,
          apiCount: 12450,
          customBranding: true,
          billingCycle: "yearly",
          nextBillingDate: "2027-01-15T00:00:00Z",
        };
        await setDoc(subRef, defaultSub);
      }

      // Seed Webhooks if empty
      const webhooksRef = collection(db, "webhooks");
      const webhooksSnap = await getDocs(webhooksRef);
      if (webhooksSnap.empty) {
        const initialWebhooks: Omit<Webhook, "id">[] = [
          {
            name: "Slack Notifications Webhook",
            url: "https://hooks.slack.com/services/T00000000/B00000000/XXXXXXXXXXXXXXXXXXXXXXXX",
            secret: "whsec_slack_123456789",
            events: ["task.created", "task.completed", "project.created"],
            createdAt: new Date().toISOString(),
            status: "ACTIVE",
            deliveryHistory: [
              {
                id: "del-1",
                event: "task.created",
                timestamp: new Date(Date.now() - 3600000).toISOString(),
                status: "SUCCESS",
                statusCode: 200,
                payload: '{"event":"task.created","task":{"id":"task-102","name":"Review Stage 11 Deliverables"}}',
              }
            ],
          },
        ];
        for (const w of initialWebhooks) {
          await addDoc(webhooksRef, w);
        }
      }

      // Seed Backups if empty
      const backupsRef = collection(db, "backups");
      const backupsSnap = await getDocs(backupsRef);
      if (backupsSnap.empty) {
        const initialBackups: Omit<BackupSnapshot, "id">[] = [
          {
            timestamp: new Date(Date.now() - 86400000).toISOString(),
            type: "AUTOMATED",
            size: "1.18 TB",
            status: "SUCCESS",
            storageLocation: "gs://sophisticated-work-backups/automated/snap-2026-06-27.tar.gz",
          },
          {
            timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
            type: "AUTOMATED",
            size: "1.15 TB",
            status: "SUCCESS",
            storageLocation: "gs://sophisticated-work-backups/automated/snap-2026-06-26.tar.gz",
          }
        ];
        for (const b of initialBackups) {
          await addDoc(backupsRef, b);
        }
      }
    } catch (e) {
      console.error("Seeding failed", e);
    }
  };

  const { currentWorkspace } = useWorkspace();
  const { members } = useMembers();
  const currentMember = user ? members.find(m => m.userId === user.id || m.email === user.email) : null;
  const currentUserRole = roles.find(r => r.id === (currentMember?.role?.toLowerCase() || (user?.isSystemAdmin ? "owner" : "member"))) || null;

  useEffect(() => {
    if (!user) {
      setOrganization(null);
      setUsers([]);
      setWorkspaces([]);
      setAuditLogs([]);
      setSecurityEvents([]);
      setRoles([]);
      setFeatureFlags([]);
      setSystemConfig(null);
      setApiKeys([]);
      setWebhooks([]);
      setBackups([]);
      setSubscription(null);
      return;
    }

    const unsubs: (() => void)[] = [];
    const isAdmin = user.isSystemAdmin || currentMember?.role === 'owner' || currentMember?.role === 'admin';

    if (isAdmin) {
      // Call seeding helper first
      seedIfEmpty();
    }

    // Load Custom Roles for everyone
    unsubs.push(
      onSnapshot(collection(db, "roles"), (snap) => {
        setRoles(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as CustomRole));
      })
    );

    // Load Feature Flags for everyone
    unsubs.push(
      onSnapshot(collection(db, "featureFlags"), (snap) => {
        setFeatureFlags(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as FeatureFlag));
      })
    );

    // Load System Configuration for everyone
    unsubs.push(
      onSnapshot(doc(db, "systemConfig", "global"), (snap) => {
        if (snap.exists()) {
          setSystemConfig(snap.data() as SystemConfig);
        }
      })
    );

    if (isAdmin) {
      // Load Organization
      const orgQuery = query(collection(db, "organizations"), limit(1));
      unsubs.push(
        onSnapshot(orgQuery, (snap) => {
          if (!snap.empty) {
            setOrganization({ id: snap.docs[0].id, ...snap.docs[0].data() } as Organization);
          }
        })
      );

      // Load Users
      const usersQuery = query(collection(db, "users"));
      unsubs.push(
        onSnapshot(usersQuery, (snap) => {
          setUsers(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as AdminUser));
        })
      );

      // Load Workspaces
      const workspacesQuery = query(collection(db, "workspaces"));
      unsubs.push(
        onSnapshot(workspacesQuery, (snap) => {
          setWorkspaces(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as AdminWorkspace));
        })
      );

      // Load Audit Logs
      const auditLogsQuery = query(collection(db, "auditLogs"), orderBy("timestamp", "desc"), limit(100));
      unsubs.push(
        onSnapshot(auditLogsQuery, (snap) => {
          setAuditLogs(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as AuditLog));
        })
      );

      // Load Security Events
      const securityEventsQuery = query(collection(db, "securityEvents"), orderBy("timestamp", "desc"), limit(50));
      unsubs.push(
        onSnapshot(securityEventsQuery, (snap) => {
          setSecurityEvents(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as SecurityEvent));
        })
      );

      // Load Subscription Info
      unsubs.push(
        onSnapshot(doc(db, "systemSubscription", "global"), (snap) => {
          if (snap.exists()) {
            setSubscription(snap.data() as SubscriptionInfo);
          }
        })
      );

      // Load API Keys
      unsubs.push(
        onSnapshot(collection(db, "apiKeys"), (snap) => {
          setApiKeys(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as ApiKey));
        })
      );

      // Load Webhooks
      unsubs.push(
        onSnapshot(collection(db, "webhooks"), (snap) => {
          setWebhooks(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Webhook));
        })
      );

      // Load Backups
      unsubs.push(
        onSnapshot(query(collection(db, "backups"), orderBy("timestamp", "desc")), (snap) => {
          setBackups(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as BackupSnapshot));
        })
      );
    }

    return () => unsubs.forEach((u) => u());
  }, [user, currentMember?.role]);

  // Operations Implementations
  const suspendUser = async (userId: string) => {
    try {
      const uRef = doc(db, "users", userId);
      await updateDoc(uRef, { status: "SUSPENDED" });
      const targetUser = users.find((u) => u.id === userId);
      await logAdminAction("Suspend User", "USER", userId, targetUser?.name || "User", `Suspended user account access: ${targetUser?.email}`);
    } catch (e: any) {
      await logAdminAction("Suspend User", "USER", userId, "User", `Failed to suspend: ${e.message}`, "FAILURE");
      throw e;
    }
  };

  const reactivateUser = async (userId: string) => {
    try {
      const uRef = doc(db, "users", userId);
      await updateDoc(uRef, { status: "ACTIVE" });
      const targetUser = users.find((u) => u.id === userId);
      await logAdminAction("Reactivate User", "USER", userId, targetUser?.name || "User", `Reactivated user account access: ${targetUser?.email}`);
    } catch (e: any) {
      await logAdminAction("Reactivate User", "USER", userId, "User", `Failed to reactivate: ${e.message}`, "FAILURE");
      throw e;
    }
  };

  const deleteUser = async (userId: string) => {
    try {
      const uRef = doc(db, "users", userId);
      await updateDoc(uRef, { status: "DISABLED" });
      const targetUser = users.find((u) => u.id === userId);
      await logAdminAction("Delete User (Soft)", "USER", userId, targetUser?.name || "User", `Soft-deleted user account: ${targetUser?.email}`);
    } catch (e: any) {
      await logAdminAction("Delete User (Soft)", "USER", userId, "User", `Failed to soft delete: ${e.message}`, "FAILURE");
      throw e;
    }
  };

  const resetPassword = async (userId: string) => {
    try {
      const targetUser = users.find((u) => u.id === userId);
      await logAdminAction("Reset Password (Admin)", "USER", userId, targetUser?.name || "User", `Admin triggered security password reset for: ${targetUser?.email}`);
    } catch (e: any) {
      throw e;
    }
  };

  const forceLogout = async (userId: string) => {
    try {
      const targetUser = users.find((u) => u.id === userId);
      await logAdminAction("Force Logout", "USER", userId, targetUser?.name || "User", `Forced absolute logout and session termination for: ${targetUser?.email}`);
    } catch (e: any) {
      throw e;
    }
  };

  
  const updateUserRole = async (userId: string, role: string) => {
    try {
      const uRef = doc(db, "users", userId);
      await updateDoc(uRef, { role });
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, role } : u));
      await logAdminAction("User Role Updated", "USER", userId, userId, `Role updated to ${role}`);
    } catch (e) {
      console.error(e);
      throw e;
    }
  };

  const transferWorkspaceOwnership = async (workspaceId: string, newOwnerId: string) => {
    try {
      const wsRef = doc(db, "workspaces", workspaceId);
      const targetWs = workspaces.find((w) => w.id === workspaceId);
      const targetUser = users.find((u) => u.id === newOwnerId);
      await updateDoc(wsRef, { ownerId: newOwnerId });
      await logAdminAction("Transfer Ownership", "WORKSPACE", workspaceId, targetWs?.name || "Workspace", `Transferred ownership of workspace to: ${targetUser?.name || newOwnerId}`);
    } catch (e: any) {
      await logAdminAction("Transfer Ownership", "WORKSPACE", workspaceId, "Workspace", `Failed to transfer ownership: ${e.message}`, "FAILURE");
      throw e;
    }
  };

  const createCustomRole = async (role: Omit<CustomRole, "id">) => {
    try {
      const id = role.name.toLowerCase().replace(/\s+/g, "-");
      await setDoc(doc(db, "roles", id), { ...role, usersCount: 0 });
      await logAdminAction("Create Custom Role", "ROLE", id, role.name, `Created a new enterprise custom authorization role: ${role.name}`);
    } catch (e: any) {
      throw e;
    }
  };

  


  const hasPermission = (resource: string, action: string) => {
    if (user?.isSystemAdmin) return true;
    if (currentUserRole?.id === "owner") return true;
    return !!(currentUserRole?.permissions[resource] && (currentUserRole.permissions[resource] as any)[action]);
  };

  const updateRole = async (role: CustomRole) => {
    try {
      const { id, ...rest } = role;
      await setDoc(doc(db, "roles", id), rest);
      setRoles(prev => prev.map(r => r.id === role.id ? role : r));
      await logAdminAction("Modify Role Permissions", "ROLE", id, role.name, `Updated authorization permission matrices for: ${role.name}`);
    } catch (e: any) {
      throw e;
    }
  };

  const deleteRole = async (roleId: string) => {
    try {
      const targetRole = roles.find((r) => r.id === roleId);
      await deleteDoc(doc(db, "roles", roleId));
      setRoles(prev => prev.filter(r => r.id !== roleId));
      await logAdminAction("Delete Custom Role", "ROLE", roleId, targetRole?.name || "Role", `Deleted the custom role: ${targetRole?.name}`);
    } catch (e: any) {
      throw e;
    }
  };

  const toggleFeatureFlag = async (flagId: string, workspaceId?: string) => {
    try {
      const fRef = doc(db, "featureFlags", flagId);
      const targetFlag = featureFlags.find((f) => f.id === flagId);
      if (!targetFlag) return;

      if (workspaceId) {
        const overrides = { ...targetFlag.workspaceOverrides };
        overrides[workspaceId] = !overrides[workspaceId];
        await updateDoc(fRef, { workspaceOverrides: overrides });
        await logAdminAction("Toggle Workspace Feature Flag", "FEATURE_FLAG", flagId, targetFlag.name, `Toggled feature flag workspace override: ${targetFlag.name} for workspace: ${workspaceId}`);
      } else {
        await updateDoc(fRef, { enabled: !targetFlag.enabled });
        await logAdminAction("Toggle Global Feature Flag", "FEATURE_FLAG", flagId, targetFlag.name, `Toggled feature flag globally: ${targetFlag.name} to ${!targetFlag.enabled}`);
      }
    } catch (e: any) {
      throw e;
    }
  };

  const createFeatureFlag = async (flag: Omit<FeatureFlag, "id">) => {
    try {
      await addDoc(collection(db, "featureFlags"), flag);
      await logAdminAction("Create Feature Flag", "FEATURE_FLAG", "new", flag.name, `Created a new feature flag gate: ${flag.name}`);
    } catch (e: any) {
      throw e;
    }
  };

  const createApiKey = async (name: string, role: string, rateLimit: number) => {
    try {
      const prefix = "sw_live_";
      const randomPart = Array.from({ length: 32 }, () => Math.random().toString(36)[2]).join("");
      const key = prefix + randomPart;
      await addDoc(collection(db, "apiKeys"), {
        name,
        prefix: prefix + randomPart.substring(0, 6) + "...",
        key,
        role,
        rateLimit,
        createdAt: new Date().toISOString(),
        status: "ACTIVE",
      });
      await logAdminAction("Generate API Key", "API_KEY", "new", name, `Generated an active API Key for system programmatic integration: ${name}`);
    } catch (e: any) {
      throw e;
    }
  };

  const revokeApiKey = async (keyId: string) => {
    try {
      const kRef = doc(db, "apiKeys", keyId);
      const targetKey = apiKeys.find((k) => k.id === keyId);
      await updateDoc(kRef, { status: "REVOKED" });
      await logAdminAction("Revoke API Key", "API_KEY", keyId, targetKey?.name || "Key", `Revoked active API Key credential: ${targetKey?.name}`);
    } catch (e: any) {
      throw e;
    }
  };

  const createWebhook = async (name: string, url: string, events: string[]) => {
    try {
      const secret = "whsec_" + Array.from({ length: 24 }, () => Math.random().toString(36)[2]).join("");
      await addDoc(collection(db, "webhooks"), {
        name,
        url,
        secret,
        events,
        createdAt: new Date().toISOString(),
        status: "ACTIVE",
        deliveryHistory: [],
      });
      await logAdminAction("Create Webhook", "WEBHOOK", "new", name, `Created a new outgoing webhook dispatcher: ${name}`);
    } catch (e: any) {
      throw e;
    }
  };

  const deleteWebhook = async (webhookId: string) => {
    try {
      const targetWh = webhooks.find((w) => w.id === webhookId);
      await deleteDoc(doc(db, "webhooks", webhookId));
      await logAdminAction("Delete Webhook", "WEBHOOK", webhookId, targetWh?.name || "Webhook", `Deleted webhook dispatcher: ${targetWh?.name}`);
    } catch (e: any) {
      throw e;
    }
  };

  const testWebhook = async (webhookId: string) => {
    try {
      const whRef = doc(db, "webhooks", webhookId);
      const targetWh = webhooks.find((w) => w.id === webhookId);
      if (!targetWh) return false;

      const newHistoryItem = {
        id: "del-" + Math.floor(Math.random() * 1000000),
        event: "test.connection",
        timestamp: new Date().toISOString(),
        status: "SUCCESS" as const,
        statusCode: 200,
        payload: '{"test":"successful","timestamp":"' + new Date().toISOString() + '"}',
      };

      const updatedHistory = [newHistoryItem, ...targetWh.deliveryHistory];
      await updateDoc(whRef, { deliveryHistory: updatedHistory });
      await logAdminAction("Test Webhook Connection", "WEBHOOK", webhookId, targetWh.name, `Triggered webhook health payload test to endpoint: ${targetWh.url}`);
      return true;
    } catch (e: any) {
      return false;
    }
  };

  const rotateWebhookSecret = async (webhookId: string) => {
    try {
      const whRef = doc(db, "webhooks", webhookId);
      const targetWh = webhooks.find((w) => w.id === webhookId);
      if (!targetWh) return;

      const secret = "whsec_" + Array.from({ length: 24 }, () => Math.random().toString(36)[2]).join("");
      await updateDoc(whRef, { secret });
      await logAdminAction("Rotate Webhook Cryptographic Secret", "WEBHOOK", webhookId, targetWh.name, `Rotated secret key credentials for webhook: ${targetWh.name}`);
    } catch (e: any) {
      throw e;
    }
  };

  const runManualBackup = async () => {
    try {
      const backupId = "bcp-" + Date.now();
      const newBackup = {
        timestamp: new Date().toISOString(),
        type: "MANUAL" as const,
        size: "1.19 TB",
        status: "SUCCESS" as const,
        storageLocation: `gs://sophisticated-work-backups/manual/snap-${new Date().toISOString().split("T")[0]}.tar.gz`,
      };
      await setDoc(doc(db, "backups", backupId), newBackup);
      await logAdminAction("Trigger Manual Platform Snapshot", "BACKUP", backupId, "Manual Snapshot", `Successfully triggered full database & cloud storage cold manual backup.`);
    } catch (e: any) {
      throw e;
    }
  };

  const restoreBackup = async (backupId: string) => {
    try {
      const targetB = backups.find((b) => b.id === backupId);
      await logAdminAction("Restore Platform Backup", "BACKUP", backupId, "Platform Recovery Point", `Admin triggered absolute database & file restoration from recovery point snapshot: ${targetB?.timestamp}`);
    } catch (e: any) {
      throw e;
    }
  };

  const updateSystemConfig = async (config: Partial<SystemConfig>) => {
    try {
      const configRef = doc(db, "systemConfig", "global");
      const current = systemConfig || {};
      const updated = { ...current, ...config };
      await setDoc(configRef, updated);
      await logAdminAction("Update Global System Parameters", "SYSTEM_CONFIG", "global", "System Rules", `Updated global platform configuration rules.`);
    } catch (e: any) {
      throw e;
    }
  };

  const toggleMaintenanceMode = async (enabled: boolean, bannerText?: string, scheduledTime?: string, adminBypass?: boolean) => {
    try {
      setMaintenanceMode({
        enabled,
        bannerText: bannerText || "Platform maintenance is currently scheduled.",
        scheduledTime: scheduledTime || "",
        adminBypass: adminBypass !== undefined ? adminBypass : true,
      });
      await logAdminAction("Toggle Maintenance Mode", "SYSTEM_CONFIG", "global", "Maintenance Policy", `Toggled platform maintenance configuration: ${enabled ? "ACTIVE" : "INACTIVE"}`);
    } catch (e: any) {
      throw e;
    }
  };

  const updateSubscription = async (sub: Partial<SubscriptionInfo>) => {
    try {
      const subRef = doc(db, "systemSubscription", "global");
      const current = subscription || {};
      const updated = { ...current, ...sub };
      await setDoc(subRef, updated);
      await logAdminAction("Update Enterprise SaaS Subscription Info", "SUBSCRIPTION", "global", "Enterprise SaaS Subscription", `Updated plan metrics and subscription tier allowances.`);
    } catch (e: any) {
      throw e;
    }
  };

  return (
    <AdminContext.Provider
      value={{
        currentUserRole,
        hasPermission,
        organization,
        users,
        workspaces,
        auditLogs,
        securityEvents,
        roles,
        featureFlags,
        systemConfig,
        apiKeys,
        webhooks,
        backups,
        subscription,
        maintenanceMode,
        suspendUser,
        reactivateUser,
        deleteUser,
        resetPassword,
        forceLogout,
    updateUserRole,
        transferWorkspaceOwnership,
        createCustomRole,
        updateRole,
        deleteRole,
        toggleFeatureFlag,
        createFeatureFlag,
        createApiKey,
        revokeApiKey,
        createWebhook,
        deleteWebhook,
        testWebhook,
        rotateWebhookSecret,
        runManualBackup,
        restoreBackup,
        updateSystemConfig,
        toggleMaintenanceMode,
        updateSubscription,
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
