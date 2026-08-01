import React, { createContext, useContext, useState, ReactNode, useEffect } from "react";
import type { TimeEntry, Goal, Note, Reminder, Task, KnowledgeSpace, KnowledgeFolder } from "../types";
import { db } from "../lib/firebase";
import { collection, onSnapshot, query, where, addDoc, doc, updateDoc, deleteDoc, serverTimestamp } from "firebase/firestore";
import { useAuth } from "./AuthContext";
import { useWorkspace } from "./WorkspaceContext";

interface ProductivityContextType {
  timeEntries: TimeEntry[];
  goals: Goal[];
  notes: Note[];
  reminders: Reminder[];
  knowledgeSpaces: KnowledgeSpace[];
  knowledgeFolders: KnowledgeFolder[];
  addKnowledgeSpace: (space: Omit<KnowledgeSpace, "id" | "createdAt" | "updatedAt">) => Promise<void>;
  updateKnowledgeSpace: (id: string, updates: Partial<KnowledgeSpace>) => Promise<void>;
  deleteKnowledgeSpace: (id: string) => Promise<void>;
  addKnowledgeFolder: (folder: Omit<KnowledgeFolder, "id" | "createdAt" | "updatedAt">) => Promise<void>;
  updateKnowledgeFolder: (id: string, updates: Partial<KnowledgeFolder>) => Promise<void>;
  deleteKnowledgeFolder: (id: string) => Promise<void>;

  // Actions
  addGoal: (goal: Omit<Goal, "id" | "createdAt">) => Promise<void>;
  updateGoal: (id: string, updates: Partial<Goal>) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;

  addNote: (note: Omit<Note, "id" | "createdAt" | "updatedAt">) => Promise<string | undefined>;
  updateNote: (id: string, updates: Partial<Note>) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;

  addReminder: (reminder: Omit<Reminder, "id" | "createdAt">) => Promise<void>;
  updateReminder: (id: string, updates: Partial<Reminder>) => Promise<void>;
  deleteReminder: (id: string) => Promise<void>;

  // Timer State
  activeTimer: TimeEntry | null;
  startTimer: (taskId?: string, description?: string) => void;
  stopTimer: () => void;

  // Focus Mode State
  isExecutionModeActive: boolean;
  toggleExecutionMode: () => void;
  executionTaskId: string | null;
  startExecutionSession: (taskId: string) => void;
}

const ProductivityContext = createContext<ProductivityContextType | undefined>(undefined);

export function ProductivityProvider({ children }: { children: ReactNode }) {
  const [timeEntries, setTimeEntries] = useState<TimeEntry[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [knowledgeSpaces, setKnowledgeSpaces] = useState<KnowledgeSpace[]>([]);
  const [knowledgeFolders, setKnowledgeFolders] = useState<KnowledgeFolder[]>([]);
  const { user } = useAuth();
  const { currentWorkspace } = useWorkspace();

  const [activeTimer, setActiveTimer] = useState<TimeEntry | null>(null);
  const [isExecutionModeActive, setIsExecutionModeActive] = useState(false);
  const [executionTaskId, setExecutionTaskId] = useState<string | null>(null);

  const startExecutionSession = (taskId: string) => {
    setExecutionTaskId(taskId);
    setIsExecutionModeActive(true);
  };

  useEffect(() => {
    if (!user || !currentWorkspace) {
      setGoals([]);
      setNotes([]);
      setReminders([]);
      setTimeEntries([]);
      setKnowledgeSpaces([]);
      setKnowledgeFolders([]);
      return;
    }

    const unsubs: (() => void)[] = [];
    const isMainAdmin = user.isSystemAdmin;
    const isOwner = currentWorkspace.ownerId === user.id;

    let qGoals: any, qNotes: any, qReminders: any, qTimeEntries: any, qSpaces: any, qFolders: any;
    
    if (isMainAdmin || isOwner) {
      qGoals = query(collection(db, "goals")); // Admins see all for now, or we can filter by workspaceId if we add it
      qNotes = query(collection(db, "notes"));
      qReminders = query(collection(db, "reminders"));
      qTimeEntries = query(collection(db, "timeEntries"));
      qSpaces = query(collection(db, "knowledgeSpaces"));
      qFolders = query(collection(db, "knowledgeFolders"));
    } else {
      qGoals = query(collection(db, "goals"), where("userId", "==", user.id));
      qNotes = query(collection(db, "notes"), where("userId", "==", user.id));
      qReminders = query(collection(db, "reminders"), where("userId", "==", user.id));
      qTimeEntries = query(collection(db, "timeEntries"), where("userId", "==", user.id));
      // For now, load all spaces and folders for the workspace. We don't have workspace isolation fully enforced yet, but we will assume it is accessible.
      qSpaces = query(collection(db, "knowledgeSpaces"));
      qFolders = query(collection(db, "knowledgeFolders"));
    }

    unsubs.push(onSnapshot(qGoals, (snap: any) => setGoals(snap.docs.map(d => ({ id: d.id, ...d.data() } as Goal)))));
    unsubs.push(onSnapshot(qNotes, (snap: any) => setNotes(snap.docs.map(d => ({ id: d.id, ...d.data() } as Note)))));
    unsubs.push(onSnapshot(qReminders, (snap: any) => setReminders(snap.docs.map(d => ({ id: d.id, ...d.data() } as Reminder)))));
    unsubs.push(onSnapshot(qSpaces, (snap: any) => setKnowledgeSpaces(snap.docs.map(d => ({ id: d.id, ...d.data() } as KnowledgeSpace)))));
    unsubs.push(onSnapshot(qFolders, (snap: any) => setKnowledgeFolders(snap.docs.map(d => ({ id: d.id, ...d.data() } as KnowledgeFolder)))));
    unsubs.push(onSnapshot(qTimeEntries, (snap: any) => setTimeEntries(snap.docs.map(d => ({ id: d.id, ...d.data() } as TimeEntry)))));

    return () => unsubs.forEach(u => u());
  }, [user]);

  const addKnowledgeSpace = async (space: Omit<KnowledgeSpace, "id" | "createdAt" | "updatedAt">) => {
    if (!user) return;
    const cleanSpace = Object.fromEntries(Object.entries(space).filter(([_, v]) => v !== undefined));
    await addDoc(collection(db, "knowledgeSpaces"), { ...cleanSpace, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
  };
  
  const updateKnowledgeSpace = async (id: string, updates: Partial<KnowledgeSpace>) => {
    const cleanUpdates = Object.fromEntries(Object.entries(updates).filter(([_, v]) => v !== undefined));
    await updateDoc(doc(db, "knowledgeSpaces", id), { ...cleanUpdates, updatedAt: new Date().toISOString() });
  };
  
  const deleteKnowledgeSpace = async (id: string) => {
    await deleteDoc(doc(db, "knowledgeSpaces", id));
  };
  
  const addKnowledgeFolder = async (folder: Omit<KnowledgeFolder, "id" | "createdAt" | "updatedAt">) => {
    if (!user) return;
    const cleanFolder = Object.fromEntries(Object.entries(folder).filter(([_, v]) => v !== undefined));
    await addDoc(collection(db, "knowledgeFolders"), { ...cleanFolder, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
  };
  
  const updateKnowledgeFolder = async (id: string, updates: Partial<KnowledgeFolder>) => {
    const cleanUpdates = Object.fromEntries(Object.entries(updates).filter(([_, v]) => v !== undefined));
    await updateDoc(doc(db, "knowledgeFolders", id), { ...cleanUpdates, updatedAt: new Date().toISOString() });
  };
  
  const deleteKnowledgeFolder = async (id: string) => {
    await deleteDoc(doc(db, "knowledgeFolders", id));
  };

  const addGoal = async (goal: Omit<Goal, "id" | "createdAt">) => {
    if (!user) return;
    const cleanGoal = Object.fromEntries(Object.entries(goal).filter(([_, v]) => v !== undefined));
    await addDoc(collection(db, "goals"), { ...cleanGoal, createdAt: new Date().toISOString() });
  };

  const updateGoal = async (id: string, updates: Partial<Goal>) => {
    await updateDoc(doc(db, "goals", id), updates);
  };

  const deleteGoal = async (id: string) => {
    await deleteDoc(doc(db, "goals", id));
  };

  const addNote = async (note: Omit<Note, "id" | "createdAt" | "updatedAt">) => {
    if (!user) return;
    const now = new Date().toISOString();
    const cleanNote = Object.fromEntries(Object.entries(note).filter(([_, v]) => v !== undefined));
    const docRef = await addDoc(collection(db, "notes"), { ...cleanNote, createdAt: now, updatedAt: now });
    return docRef.id;
  };

  const updateNote = async (id: string, updates: Partial<Note>) => {
    const cleanUpdates = Object.fromEntries(Object.entries(updates).filter(([_, v]) => v !== undefined));
    await updateDoc(doc(db, "notes", id), { ...cleanUpdates, updatedAt: new Date().toISOString() });
  };

  const deleteNote = async (id: string) => {
    await deleteDoc(doc(db, "notes", id));
  };

  const addReminder = async (reminder: Omit<Reminder, "id" | "createdAt">) => {
    if (!user) return;
    const cleanReminder = Object.fromEntries(Object.entries(reminder).filter(([_, v]) => v !== undefined));
    await addDoc(collection(db, "reminders"), { ...cleanReminder, createdAt: new Date().toISOString() });
  };

  const updateReminder = async (id: string, updates: Partial<Reminder>) => {
    await updateDoc(doc(db, "reminders", id), updates);
  };

  const deleteReminder = async (id: string) => {
    await deleteDoc(doc(db, "reminders", id));
  };

  const startTimer = async (taskId?: string, description?: string) => {
    if (!user) return;
    if (activeTimer) {
      stopTimer();
    }
    setActiveTimer({
      id: `temp-${Date.now()}`,
      userId: user.id,
      workspaceId: currentWorkspace?.id,
      startTime: new Date().toISOString(),
      durationSeconds: 0,
      taskId,
      description,
    });
  };

  const stopTimer = async () => {
    if (activeTimer && user) {
      const endTime = new Date().toISOString();
      const durationSeconds = Math.floor((new Date(endTime).getTime() - new Date(activeTimer.startTime).getTime()) / 1000);
      
      const newEntry = {
        userId: user.id,
        startTime: activeTimer.startTime,
        endTime,
        durationSeconds,
        taskId: activeTimer.taskId,
        description: activeTimer.description
      };
      
      const cleanEntry = Object.fromEntries(Object.entries(newEntry).filter(([_, v]) => v !== undefined));
      await addDoc(collection(db, "timeEntries"), cleanEntry);
      setActiveTimer(null);
    }
  };

  const toggleExecutionMode = () => setIsExecutionModeActive(!isExecutionModeActive);

  return (
    <ProductivityContext.Provider
      value={{
        timeEntries,
        goals,
        notes,
        reminders,
        knowledgeSpaces,
        knowledgeFolders,
        addKnowledgeSpace,
        updateKnowledgeSpace,
        deleteKnowledgeSpace,
        addKnowledgeFolder,
        updateKnowledgeFolder,
        deleteKnowledgeFolder,
        addGoal,
        updateGoal,
        deleteGoal,
        addNote,
        updateNote,
        deleteNote,
        addReminder,
        updateReminder,
        deleteReminder,
        activeTimer,
        startTimer,
        stopTimer,
        isExecutionModeActive,
        toggleExecutionMode,
        executionTaskId,
        startExecutionSession,
      }}
    >
      {children}
    </ProductivityContext.Provider>
  );
}

export function useProductivity() {
  const context = useContext(ProductivityContext);
  if (context === undefined) {
    throw new Error(
      "useProductivity must be used within a ProductivityProvider",
    );
  }
  return context;
}
