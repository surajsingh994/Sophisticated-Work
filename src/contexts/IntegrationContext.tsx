import React, { createContext, useContext, useState, ReactNode } from "react";
import {
  Integration,
  ConnectedAccount,
  SyncLog,
  Webhook,
  ApiKey,
} from "../types";

interface IntegrationContextType {
  integrations: Integration[];
  connectedAccounts: ConnectedAccount[];
  syncLogs: SyncLog[];
  webhooks: Webhook[];
  apiKeys: ApiKey[];
  connectIntegration: (integrationId: string) => void;
  disconnectIntegration: (accountId: string) => void;
  syncNow: (accountId: string) => void;
  createWebhook: (webhook: Partial<Webhook>) => void;
  deleteWebhook: (webhookId: string) => void;
  toggleWebhook: (webhookId: string, isActive: boolean) => void;
  createApiKey: (name: string, permissions: string[]) => void;
  revokeApiKey: (keyId: string) => void;
}

const IntegrationContext = createContext<IntegrationContextType | undefined>(
  undefined,
);

export const mockIntegrations: Integration[] = [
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

export const mockConnectedAccounts: ConnectedAccount[] = [
  {
    id: "ca-1",
    integrationId: "int-slack",
    workspaceId: "1",
    userId: "u1",
    accountName: "Acme Corp Slack",
    status: "CONNECTED",
    lastSync: new Date(Date.now() - 3600000).toISOString(),
    syncFrequency: "Real-time",
    permissionsGranted: ["channels:read", "chat:write"],
    createdAt: "2024-01-15T00:00:00Z",
    updatedAt: "2024-01-15T00:00:00Z",
  },
];

export const mockSyncLogs: SyncLog[] = [
  {
    id: "sl-1",
    connectedAccountId: "ca-1",
    integrationId: "int-slack",
    status: "SUCCESS",
    recordsSynced: 42,
    startedAt: new Date(Date.now() - 3605000).toISOString(),
    completedAt: new Date(Date.now() - 3600000).toISOString(),
  },
];

export const mockWebhooks: Webhook[] = [
  {
    id: "wh-1",
    workspaceId: "1",
    name: "Client Updates",
    url: "https://api.example.com/webhooks/clients",
    secretKeyPlaceholder: "whsec_xxxxxxxxxxxx",
    events: ["CLIENT_CREATED", "CLIENT_UPDATED"],
    isActive: true,
    createdAt: "2024-03-01T00:00:00Z",
    updatedAt: "2024-03-01T00:00:00Z",
  },
];

export const mockApiKeys: ApiKey[] = [
  {
    id: "ak-1",
    workspaceId: "1",
    name: "Production Server",
    prefix: "pk_prod_8f92",
    permissions: ["READ_ALL", "WRITE_TASKS"],
    lastUsedAt: new Date(Date.now() - 86400000).toISOString(),
    createdAt: "2024-02-10T00:00:00Z",
    updatedAt: "2024-02-10T00:00:00Z",
  },
];

export function IntegrationProvider({ children }: { children: ReactNode }) {
  const [integrations] = useState<Integration[]>(mockIntegrations);
  const [connectedAccounts, setConnectedAccounts] = useState<
    ConnectedAccount[]
  >(mockConnectedAccounts);
  const [syncLogs, setSyncLogs] = useState<SyncLog[]>(mockSyncLogs);
  const [webhooks, setWebhooks] = useState<Webhook[]>(mockWebhooks);
  const [apiKeys, setApiKeys] = useState<ApiKey[]>(mockApiKeys);

  const connectIntegration = (integrationId: string) => {
    const integration = integrations.find((i) => i.id === integrationId);
    if (!integration) return;

    const newAccount: ConnectedAccount = {
      id: Math.random().toString(36).substr(2, 9),
      integrationId,
      workspaceId: "1",
      userId: "u1",
      accountName: `My ${integration.name} Account`,
      status: "CONNECTED",
      syncFrequency: "Manual",
      permissionsGranted: integration.permissionsRequired,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setConnectedAccounts((prev) => [...prev, newAccount]);
  };

  const disconnectIntegration = (accountId: string) => {
    setConnectedAccounts((prev) => prev.filter((ca) => ca.id !== accountId));
  };

  const syncNow = (accountId: string) => {
    const account = connectedAccounts.find((ca) => ca.id === accountId);
    if (!account) return;

    const newLog: SyncLog = {
      id: Math.random().toString(36).substr(2, 9),
      connectedAccountId: accountId,
      integrationId: account.integrationId,
      status: "SUCCESS",
      recordsSynced: Math.floor(Math.random() * 100),
      startedAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
    };

    setSyncLogs((prev) => [newLog, ...prev]);
    setConnectedAccounts((prev) =>
      prev.map((ca) =>
        ca.id === accountId
          ? { ...ca, lastSync: new Date().toISOString() }
          : ca,
      ),
    );
  };

  const createWebhook = (webhook: Partial<Webhook>) => {
    const newWebhook: Webhook = {
      id: Math.random().toString(36).substr(2, 9),
      workspaceId: "1",
      name: webhook.name || "New Webhook",
      url: webhook.url || "",
      secretKeyPlaceholder: "whsec_" + Math.random().toString(36).substr(2, 12),
      events: webhook.events || [],
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setWebhooks((prev) => [...prev, newWebhook]);
  };

  const deleteWebhook = (id: string) => {
    setWebhooks((prev) => prev.filter((w) => w.id !== id));
  };

  const toggleWebhook = (id: string, isActive: boolean) => {
    setWebhooks((prev) =>
      prev.map((w) => (w.id === id ? { ...w, isActive } : w)),
    );
  };

  const createApiKey = (name: string, permissions: string[]) => {
    const newKey: ApiKey = {
      id: Math.random().toString(36).substr(2, 9),
      workspaceId: "1",
      name,
      prefix: "pk_live_" + Math.random().toString(36).substr(2, 4),
      permissions,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setApiKeys((prev) => [...prev, newKey]);
  };

  const revokeApiKey = (id: string) => {
    setApiKeys((prev) => prev.filter((k) => k.id !== id));
  };

  return (
    <IntegrationContext.Provider
      value={{
        integrations,
        connectedAccounts,
        syncLogs,
        webhooks,
        apiKeys,
        connectIntegration,
        disconnectIntegration,
        syncNow,
        createWebhook,
        deleteWebhook,
        toggleWebhook,
        createApiKey,
        revokeApiKey,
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
