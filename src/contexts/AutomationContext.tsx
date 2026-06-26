import React, { createContext, useContext, useState, ReactNode } from "react";
import { Automation, AutomationLog } from "../types";

interface AutomationContextType {
  automations: Automation[];
  logs: AutomationLog[];
  addAutomation: (automation: Automation) => void;
  updateAutomation: (id: string, updates: Partial<Automation>) => void;
  deleteAutomation: (id: string) => void;
  addLog: (log: AutomationLog) => void;
}

const MOCK_AUTOMATIONS: Automation[] = [
  {
    id: "auto-1",
    name: "Assign bugs to QA",
    description: 'When a task is labeled "Bug", assign it to QA team.',
    status: "ACTIVE",
    nodes: [],
    edges: [],
    creatorId: "usr-1",
    workspaceId: "ws-1",
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    lastRunAt: new Date(Date.now() - 3600000).toISOString(),
    successCount: 42,
    failCount: 0,
  },
  {
    id: "auto-2",
    name: "Welcome new members",
    description: "Send a welcome message when a new member joins the project.",
    status: "PAUSED",
    nodes: [],
    edges: [],
    creatorId: "usr-1",
    workspaceId: "ws-1",
    createdAt: new Date(Date.now() - 86400000 * 10).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 10).toISOString(),
    successCount: 5,
    failCount: 1,
  },
];

const MOCK_LOGS: AutomationLog[] = [
  {
    id: "log-1",
    automationId: "auto-1",
    status: "SUCCESS",
    triggerType: "TASK_UPDATED",
    triggeredBy: "usr-2",
    startedAt: new Date(Date.now() - 3600000).toISOString(),
    completedAt: new Date(Date.now() - 3599000).toISOString(),
    durationMs: 450,
  },
  {
    id: "log-2",
    automationId: "auto-2",
    status: "FAILURE",
    triggerType: "MEMBER_ADDED",
    triggeredBy: "usr-1",
    startedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    completedAt: new Date(Date.now() - 86400000 * 2 + 5000).toISOString(),
    durationMs: 5000,
    error: "Failed to send notification: API rate limit exceeded.",
  },
];

const AutomationContext = createContext<AutomationContextType | undefined>(
  undefined,
);

export function AutomationProvider({ children }: { children: ReactNode }) {
  const [automations, setAutomations] =
    useState<Automation[]>(MOCK_AUTOMATIONS);
  const [logs, setLogs] = useState<AutomationLog[]>(MOCK_LOGS);

  const addAutomation = (auto: Automation) =>
    setAutomations((prev) => [...prev, auto]);
  const updateAutomation = (id: string, updates: Partial<Automation>) => {
    setAutomations((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...updates } : a)),
    );
  };
  const deleteAutomation = (id: string) =>
    setAutomations((prev) => prev.filter((a) => a.id !== id));
  const addLog = (log: AutomationLog) => setLogs((prev) => [log, ...prev]);

  return (
    <AutomationContext.Provider
      value={{
        automations,
        logs,
        addAutomation,
        updateAutomation,
        deleteAutomation,
        addLog,
      }}
    >
      {children}
    </AutomationContext.Provider>
  );
}

export function useAutomation() {
  const context = useContext(AutomationContext);
  if (context === undefined) {
    throw new Error("useAutomation must be used within an AutomationProvider");
  }
  return context;
}
