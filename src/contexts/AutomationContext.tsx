import React, { createContext, useContext, useState, ReactNode, useEffect } from "react";
import type { Automation, AutomationLog } from "../types";
import { db } from "../lib/firebase";
import { collection, doc, setDoc, updateDoc, deleteDoc, onSnapshot, addDoc, query, orderBy, limit, where } from "firebase/firestore";
import { useAuth } from "./AuthContext";
import { useWorkspace } from "./WorkspaceContext";

interface AutomationContextType {
  automations: Automation[];
  logs: AutomationLog[];
  addAutomation: (automation: Automation) => Promise<void>;
  updateAutomation: (id: string, updates: Partial<Automation>) => Promise<void>;
  deleteAutomation: (id: string) => Promise<void>;
  addLog: (log: Omit<AutomationLog, "id">) => Promise<void>;
}

const AutomationContext = createContext<AutomationContextType | undefined>(undefined);

export function AutomationProvider({ children }: { children: ReactNode }) {
  const [automations, setAutomations] = useState<Automation[]>([]);
  const [logs, setLogs] = useState<AutomationLog[]>([]);
  const { user } = useAuth();
  const { currentWorkspace } = useWorkspace();

  useEffect(() => {
    if (!user || !currentWorkspace) {
      setAutomations([]);
      setLogs([]);
      return;
    }

    const automationsRef = query(collection(db, "automations"), where("workspaceId", "==", currentWorkspace.id));
    const unsubscribeAutomations = onSnapshot(automationsRef, (snapshot) => {
      const loaded: Automation[] = [];
      snapshot.forEach((doc) => {
        loaded.push({ id: doc.id, ...doc.data() } as Automation);
      });
      setAutomations(loaded);
    });

    const logsRef = query(collection(db, "automationLogs"), where("workspaceId", "==", currentWorkspace.id), orderBy("startedAt", "desc"), limit(100));
    const unsubscribeLogs = onSnapshot(logsRef, (snapshot) => {
      const loadedLogs: AutomationLog[] = [];
      snapshot.forEach((doc) => {
        loadedLogs.push({ id: doc.id, ...doc.data() } as AutomationLog);
      });
      setLogs(loadedLogs);
    });

    return () => {
      unsubscribeAutomations();
      unsubscribeLogs();
    };
  }, [user, currentWorkspace]);

  const addAutomation = async (auto: Automation) => {
    if (!user) return;
    await setDoc(doc(db, "automations", auto.id), auto);
  };

  const updateAutomation = async (id: string, updates: Partial<Automation>) => {
    if (!user) return;
    const ref = doc(db, "automations", id);
    await updateDoc(ref, {
      ...updates,
      updatedAt: new Date().toISOString(),
    });
  };

  const deleteAutomation = async (id: string) => {
    if (!user) return;
    const ref = doc(db, "automations", id);
    await deleteDoc(ref);
  };

  const addLog = async (logData: Omit<AutomationLog, "id">) => {
    if (!user) return;
    const newLogId = `log-${Date.now()}`;
    const log = { ...logData, id: newLogId };
    await setDoc(doc(db, "automationLogs", newLogId), log);
  };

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
