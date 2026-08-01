import React, { createContext, useContext, useState, ReactNode, useEffect } from "react";
import {
  Integration,
  ConnectedAccount,
  SyncLog,
  Webhook,
  ApiKey,
  DeveloperApp,
  ApiLogEntry,
} from "../types";
import { db } from "../lib/firebase";
import { collection, onSnapshot, query, where, addDoc, doc, updateDoc, deleteDoc, orderBy, limit } from "firebase/firestore";
import { useAuth } from "./AuthContext";
import { useWorkspace } from "./WorkspaceContext";

interface IntegrationContextType {
  integrations: Integration[];
  connectedAccounts: ConnectedAccount[];
  syncLogs: SyncLog[];
  webhooks: Webhook[];
  apiKeys: ApiKey[];
  developerApps: DeveloperApp[];
  apiLogs: ApiLogEntry[];
  connectIntegration: (integrationId: string) => Promise<void>;
  disconnectIntegration: (accountId: string) => Promise<void>;
  syncNow: (accountId: string) => Promise<void>;
  createWebhook: (webhook: Partial<Webhook>) => Promise<void>;
  deleteWebhook: (webhookId: string) => Promise<void>;
  toggleWebhook: (webhookId: string, isActive: boolean) => Promise<void>;
  createApiKey: (name: string, permissions: string[]) => Promise<void>;
  revokeApiKey: (keyId: string) => Promise<void>;
  createDeveloperApp: (app: Partial<DeveloperApp>) => Promise<void>;
  updateDeveloperApp: (appId: string, app: Partial<DeveloperApp>) => Promise<void>;
  deleteDeveloperApp: (appId: string) => Promise<void>;
  regenerateClientSecret: (appId: string) => Promise<string>;
  publishToMarketplace: (appId: string, publish: boolean) => Promise<void>;
}

const IntegrationContext = createContext<IntegrationContextType | undefined>(undefined);

export const availableIntegrations: Integration[] = [
  {
    id: "int-slack",
    name: "Slack",
    description: "Send notifications to channels and direct messages.",
    category: "Communication",
    developer: "Slack Technologies",
    version: "2.0.1",
    isPopular: true,
    permissionsRequired: ["channels:read", "chat:write"],
    features: ["Channel notifications", "Task creation from messages"],
  },
  {
    id: "int-gdrive",
    name: "Google Drive",
    description: "Attach and sync files directly from Google Drive.",
    category: "Storage",
    developer: "Google",
    version: "1.4.2",
    isPopular: true,
    permissionsRequired: ["drive.readonly"],
    features: ["File picking", "Two-way sync"],
  },
  {
    id: "int-hubspot",
    name: "Zendesk",
    description: "Sync support tickets and customer feedback.",
    category: "Communication",
    developer: "Zendesk Inc.",
    version: "3.1.0",
    permissionsRequired: ["tickets.read"],
    features: ["Ticket sync", "Feedback tracking"],
  },
  {
    id: "int-figma",
    name: "Figma",
    description: "Embed designs and get comment notifications.",
    category: "Design",
    developer: "Figma",
    version: "1.0.5",
    isFeatured: true,
    permissionsRequired: ["file.read"],
    features: ["Live embeds", "Comment sync"],
  },
  {
    id: "int-zapier",
    name: "Zapier",
    description: "Connect to 5000+ apps using Zaps.",
    category: "Automation",
    developer: "Zapier",
    version: "1.0.0",
    isFeatured: true,
    permissionsRequired: ["webhook:write"],
    features: ["Trigger events", "Custom actions"],
  },
];

export function IntegrationProvider({ children }: { children: ReactNode }) {
  const [integrations, setIntegrations] = useState<Integration[]>(availableIntegrations);
  const [connectedAccounts, setConnectedAccounts] = useState<ConnectedAccount[]>([]);
  const [syncLogs, setSyncLogs] = useState<SyncLog[]>([]);
  const [webhooks, setWebhooks] = useState<Webhook[]>([]);
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [developerApps, setDeveloperApps] = useState<DeveloperApp[]>([]);
  const [apiLogs, setApiLogs] = useState<ApiLogEntry[]>([]);

  const { user } = useAuth();
  const { currentWorkspace } = useWorkspace();

  // Combine static integrations with published developer apps for a dynamic marketplace
  useEffect(() => {
    const publishedApps = developerApps
      .filter((app) => app.isPublished)
      .map((app) => ({
        id: app.id,
        name: app.name,
        description: app.description,
        category: app.category as any,
        developer: app.developer || "Unknown Partner",
        version: app.version || "1.0.0",
        permissionsRequired: app.scopes,
        features: ["Custom extension", "Custom API integration"],
        isPopular: false,
      }));
    setIntegrations([...availableIntegrations, ...publishedApps]);
  }, [developerApps]);

  useEffect(() => {
    if (!user || !currentWorkspace) {
      setConnectedAccounts([]);
      setSyncLogs([]);
      setWebhooks([]);
      setApiKeys([]);
      setDeveloperApps([]);
      setApiLogs([]);
      return;
    }

    const unsubs: (() => void)[] = [];

    const connectedAccountsQuery = query(collection(db, "connectedAccounts"), where("workspaceId", "==", currentWorkspace.id));
    unsubs.push(onSnapshot(connectedAccountsQuery, (snap) => {
      setConnectedAccounts(snap.docs.map(d => ({ id: d.id, ...d.data() } as ConnectedAccount)));
    }));

    // sync logs for workspace
    const syncLogsQuery = query(collection(db, "syncLogs"), orderBy("startedAt", "desc"), limit(50));
    unsubs.push(onSnapshot(syncLogsQuery, (snap) => {
      setSyncLogs(snap.docs.map(d => ({ id: d.id, ...d.data() } as SyncLog)));
    }));

    const webhooksQuery = query(collection(db, "webhooks"), where("workspaceId", "==", currentWorkspace.id));
    unsubs.push(onSnapshot(webhooksQuery, (snap) => {
      setWebhooks(snap.docs.map(d => ({ id: d.id, ...d.data() } as Webhook)));
    }));

    const apiKeysQuery = query(collection(db, "apiKeys"), where("workspaceId", "==", currentWorkspace.id));
    unsubs.push(onSnapshot(apiKeysQuery, (snap) => {
      setApiKeys(snap.docs.map(d => ({ id: d.id, ...d.data() } as ApiKey)));
    }));

    const developerAppsQuery = query(collection(db, "developerApps"), where("workspaceId", "==", currentWorkspace.id));
    unsubs.push(onSnapshot(developerAppsQuery, (snap) => {
      setDeveloperApps(snap.docs.map(d => ({ id: d.id, ...d.data() } as DeveloperApp)));
    }));

    const apiLogsQuery = query(collection(db, "apiLogs"), orderBy("timestamp", "desc"), limit(100));
    unsubs.push(onSnapshot(apiLogsQuery, (snap) => {
      setApiLogs(snap.docs.map(d => ({ id: d.id, ...d.data() } as ApiLogEntry)));
    }));

    return () => unsubs.forEach(u => u());
  }, [user, currentWorkspace]);

  const connectIntegration = async (integrationId: string) => {
    if (!user || !currentWorkspace) return;
    const integration = integrations.find((i) => i.id === integrationId);
    if (!integration) return;

    await addDoc(collection(db, "connectedAccounts"), {
      integrationId,
      workspaceId: currentWorkspace.id,
      userId: user.id,
      accountName: `My ${integration.name} Account`,
      status: "CONNECTED",
      syncFrequency: "Manual",
      permissionsGranted: integration.permissionsRequired,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  };

  const disconnectIntegration = async (accountId: string) => {
    await deleteDoc(doc(db, "connectedAccounts", accountId));
  };

  const syncNow = async (accountId: string) => {
    const account = connectedAccounts.find((ca) => ca.id === accountId);
    if (!account) return;

    const newLog = {
      connectedAccountId: accountId,
      integrationId: account.integrationId,
      status: "SUCCESS",
      recordsSynced: Math.floor(Math.random() * 100),
      startedAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
    };

    await addDoc(collection(db, "syncLogs"), newLog);
    await updateDoc(doc(db, "connectedAccounts", accountId), {
      lastSync: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
  };

  const createWebhook = async (webhook: Partial<Webhook>) => {
    if (!currentWorkspace) return;
    await addDoc(collection(db, "webhooks"), {
      workspaceId: currentWorkspace.id,
      name: webhook.name || "New Webhook",
      url: webhook.url || "",
      secretKeyPlaceholder: "whsec_" + Math.random().toString(36).substr(2, 12),
      events: webhook.events || [],
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  };

  const deleteWebhook = async (id: string) => {
    await deleteDoc(doc(db, "webhooks", id));
  };

  const toggleWebhook = async (id: string, isActive: boolean) => {
    await updateDoc(doc(db, "webhooks", id), {
      isActive,
      updatedAt: new Date().toISOString()
    });
  };

  const createApiKey = async (name: string, permissions: string[]) => {
    if (!currentWorkspace) return;
    await addDoc(collection(db, "apiKeys"), {
      workspaceId: currentWorkspace.id,
      name,
      prefix: "pk_live_" + Math.random().toString(36).substr(2, 4),
      permissions,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  };

  const revokeApiKey = async (id: string) => {
    await deleteDoc(doc(db, "apiKeys", id));
  };

  const createDeveloperApp = async (app: Partial<DeveloperApp>) => {
    if (!currentWorkspace || !user) return;
    const clientId = "client_" + Math.random().toString(36).substr(2, 14);
    const clientSecret = "secret_" + Math.random().toString(36).substr(2, 24);
    const webhookSecret = "whsec_" + Math.random().toString(36).substr(2, 16);
    
    await addDoc(collection(db, "developerApps"), {
      workspaceId: currentWorkspace.id,
      userId: user.id,
      name: app.name || "My Extensible App",
      description: app.description || "",
      category: app.category || "Productivity",
      clientId,
      clientSecret,
      webhookSecret,
      redirectUrls: app.redirectUrls || [],
      webhookUrl: app.webhookUrl || "",
      webhookEvents: app.webhookEvents || [],
      scopes: app.scopes || [],
      isPublished: false,
      rating: 5.0,
      developer: app.developer || user.name || "Independent Developer",
      version: app.version || "1.0.0",
      status: "ACTIVE",
      rateLimitRequestsPerMin: 60,
      totalRequests: 0,
      errorRate: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  };

  const updateDeveloperApp = async (appId: string, app: Partial<DeveloperApp>) => {
    const docRef = doc(db, "developerApps", appId);
    await updateDoc(docRef, {
      ...app,
      updatedAt: new Date().toISOString()
    });
  };

  const deleteDeveloperApp = async (appId: string) => {
    await deleteDoc(doc(db, "developerApps", appId));
  };

  const regenerateClientSecret = async (appId: string) => {
    const newSecret = "secret_" + Math.random().toString(36).substr(2, 24);
    await updateDoc(doc(db, "developerApps", appId), {
      clientSecret: newSecret,
      updatedAt: new Date().toISOString()
    });
    return newSecret;
  };

  const publishToMarketplace = async (appId: string, publish: boolean) => {
    await updateDoc(doc(db, "developerApps", appId), {
      isPublished: publish,
      updatedAt: new Date().toISOString()
    });
  };

  return (
    <IntegrationContext.Provider
      value={{
        integrations,
        connectedAccounts,
        syncLogs,
        webhooks,
        apiKeys,
        developerApps,
        apiLogs,
        connectIntegration,
        disconnectIntegration,
        syncNow,
        createWebhook,
        deleteWebhook,
        toggleWebhook,
        createApiKey,
        revokeApiKey,
        createDeveloperApp,
        updateDeveloperApp,
        deleteDeveloperApp,
        regenerateClientSecret,
        publishToMarketplace,
      }}
    >
      {children}
    </IntegrationContext.Provider>
  );
}

export function useIntegration() {
  const context = useContext(IntegrationContext);
  if (context === undefined) {
    throw new Error(
      "useIntegration must be used within an IntegrationProvider",
    );
  }
  return context;
}
