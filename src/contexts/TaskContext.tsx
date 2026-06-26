import React, { createContext, useContext, useState, ReactNode } from "react";
import { Task, TaskSection, TaskStatus, TaskPriority } from "../types";

interface TaskContextType {
  tasks: Task[];
  sections: TaskSection[];
  getProjectTasks: (projectId: string) => Task[];
  getProjectSections: (projectId: string) => TaskSection[];
  addTask: (
    task: Omit<Task, "id" | "createdAt" | "updatedAt" | "taskNumber">,
  ) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  addSection: (section: Omit<TaskSection, "id">) => void;
  updateSection: (id: string, updates: Partial<TaskSection>) => void;
  deleteSection: (id: string) => void;
  toggleTaskFavorite: (id: string) => void;
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

// Initial mock data
const INITIAL_SECTIONS: TaskSection[] = [
  { id: "sec-1", projectId: "prj-1", name: "To Do", order: 0 },
  { id: "sec-2", projectId: "prj-1", name: "In Progress", order: 1 },
  { id: "sec-3", projectId: "prj-1", name: "Done", order: 2 },
];

const INITIAL_TASKS: Task[] = [
  {
    id: "tsk-1",
    projectId: "prj-1",
    sectionId: "sec-1",
    taskNumber: 1,
    title: "Design Task Management UI",
    description:
      "Create high-fidelity mockups for the new task management system.",
    assigneeId: "usr-1",
    followerIds: [],
    priority: "HIGH",
    status: "TODO",
    tags: ["design", "ui"],
    isFavorite: false,
    isArchived: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "tsk-2",
    projectId: "prj-1",
    sectionId: "sec-2",
    taskNumber: 2,
    title: "Implement Task Context",
    description: "Set up the React Context for state management.",
    assigneeId: "usr-1",
    followerIds: [],
    priority: "CRITICAL",
    status: "IN_PROGRESS",
    tags: ["development"],
    isFavorite: true,
    isArchived: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export function TaskProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [sections, setSections] = useState<TaskSection[]>(INITIAL_SECTIONS);
  const [nextTaskNumber, setNextTaskNumber] = useState(3);

  const getProjectTasks = (projectId: string) =>
    tasks.filter((t) => t.projectId === projectId);
  const getProjectSections = (projectId: string) =>
    sections
      .filter((s) => s.projectId === projectId)
      .sort((a, b) => a.order - b.order);

  const addTask = (
    taskData: Omit<Task, "id" | "createdAt" | "updatedAt" | "taskNumber">,
  ) => {
    const newTask: Task = {
      ...taskData,
      id: `tsk-${Date.now()}`,
      taskNumber: nextTaskNumber,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setNextTaskNumber((prev) => prev + 1);
    setTasks((prev) => [...prev, newTask]);
  };

  const updateTask = (id: string, updates: Partial<Task>) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, ...updates, updatedAt: new Date().toISOString() }
          : t,
      ),
    );
  };

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const addSection = (sectionData: Omit<TaskSection, "id">) => {
    const newSection: TaskSection = {
      ...sectionData,
      id: `sec-${Date.now()}`,
    };
    setSections((prev) => [...prev, newSection]);
  };

  const updateSection = (id: string, updates: Partial<TaskSection>) => {
    setSections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...updates } : s)),
    );
  };

  const deleteSection = (id: string) => {
    setSections((prev) => prev.filter((s) => s.id !== id));
    // Also move tasks in this section to no section
    setTasks((prev) =>
      prev.map((t) =>
        t.sectionId === id ? { ...t, sectionId: undefined } : t,
      ),
    );
  };

  const toggleTaskFavorite = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, isFavorite: !t.isFavorite } : t)),
    );
  };

  return (
    <TaskContext.Provider
      value={{
        tasks,
        sections,
        getProjectTasks,
        getProjectSections,
        addTask,
        updateTask,
        deleteTask,
        addSection,
        updateSection,
        deleteSection,
        toggleTaskFavorite,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
}

export function useTasks() {
  const context = useContext(TaskContext);
  if (context === undefined) {
    throw new Error("useTasks must be used within a TaskProvider");
  }
  return context;
}
