import React, { createContext, useContext, useState, ReactNode } from "react";
import { TimeEntry, Goal, Note, Reminder, Task } from "../types";

interface ProductivityContextType {
  timeEntries: TimeEntry[];
  goals: Goal[];
  notes: Note[];
  reminders: Reminder[];

  // Timer State
  activeTimer: TimeEntry | null;
  startTimer: (taskId?: string, description?: string) => void;
  stopTimer: () => void;

  // Focus Mode State
  isFocusModeActive: boolean;
  toggleFocusMode: () => void;
}

// Mock Data
const MOCK_GOALS: Goal[] = [
  {
    id: "goal-1",
    userId: "usr-1",
    title: "Complete Q3 Product Plan",
    target: 100,
    progress: 85,
    unit: "%",
    timeframe: "WEEKLY",
    isCompleted: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: "goal-2",
    userId: "usr-1",
    title: "Write 3 Blog Posts",
    target: 3,
    progress: 1,
    unit: "posts",
    timeframe: "WEEKLY",
    isCompleted: false,
    createdAt: new Date().toISOString(),
  },
];

const MOCK_NOTES: Note[] = [
  {
    id: "note-1",
    userId: "usr-1",
    title: "Meeting Notes: Q3 Strategy",
    content: "We need to focus on enterprise growth...",
    isPinned: true,
    isArchived: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "note-2",
    userId: "usr-1",
    title: "Ideas for next campaign",
    content: "Use the new branding colors...",
    isPinned: false,
    isArchived: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const MOCK_REMINDERS: Reminder[] = [
  {
    id: "rem-1",
    userId: "usr-1",
    title: "Follow up with design team",
    dueDate: new Date().toISOString(),
    isCompleted: false,
    createdAt: new Date().toISOString(),
  },
];

const ProductivityContext = createContext<ProductivityContextType | undefined>(
  undefined,
);

export function ProductivityProvider({ children }: { children: ReactNode }) {
  const [timeEntries, setTimeEntries] = useState<TimeEntry[]>([]);
  const [goals, setGoals] = useState<Goal[]>(MOCK_GOALS);
  const [notes, setNotes] = useState<Note[]>(MOCK_NOTES);
  const [reminders, setReminders] = useState<Reminder[]>(MOCK_REMINDERS);

  const [activeTimer, setActiveTimer] = useState<TimeEntry | null>(null);
  const [isFocusModeActive, setIsFocusModeActive] = useState(false);

  const startTimer = (taskId?: string, description?: string) => {
    if (activeTimer) {
      stopTimer();
    }
    setActiveTimer({
      id: `te-${Date.now()}`,
      userId: "usr-1",
      startTime: new Date().toISOString(),
      durationSeconds: 0,
      taskId,
      description,
    });
  };

  const stopTimer = () => {
    if (activeTimer) {
      setTimeEntries([
        ...timeEntries,
        {
          ...activeTimer,
          endTime: new Date().toISOString(),
          // mock a duration calculation or just random
          durationSeconds: Math.floor(
            (new Date().getTime() - new Date(activeTimer.startTime).getTime()) /
              1000,
          ),
        },
      ]);
      setActiveTimer(null);
    }
  };

  const toggleFocusMode = () => setIsFocusModeActive(!isFocusModeActive);

  return (
    <ProductivityContext.Provider
      value={{
        timeEntries,
        goals,
        notes,
        reminders,
        activeTimer,
        startTimer,
        stopTimer,
        isFocusModeActive,
        toggleFocusMode,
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
