import React, { createContext, useContext, useState, ReactNode } from "react";
import { Project, ProjectStatus, ProjectHealth } from "../types";

interface ProjectContextType {
  projects: Project[];
  getProject: (id: string) => Project | undefined;
  addProject: (
    project: Omit<Project, "id" | "createdAt" | "updatedAt">,
  ) => void;
  updateProject: (id: string, updates: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  toggleFavorite: (id: string) => void;
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

const initialProjects: Project[] = [
  {
    id: "proj-1",
    workspaceId: "ws-1",
    name: "Website Redesign",
    shortCode: "WEB",
    description:
      "Complete overhaul of the main corporate website using the new design system and brand guidelines.",
    emoji: "🌐",
    brandColor: "#067400",
    status: "ACTIVE",
    health: "GOOD",
    department: "Engineering",
    visibility: "PUBLIC",
    tags: ["Web", "Design", "Brand"],
    ownerId: "usr-1",
    memberIds: ["usr-1", "usr-2"],
    isFavorite: true,
    startDate: "2023-10-01",
    targetDate: "2023-12-15",
    createdAt: "2023-09-15T10:00:00Z",
    updatedAt: "2023-10-25T14:30:00Z",
  },
  {
    id: "proj-2",
    workspaceId: "ws-1",
    name: "Q4 Global Campaign",
    shortCode: "Q4C",
    description:
      "Planning and execution of the Q4 global launch campaign across all channels.",
    emoji: "📈",
    status: "PLANNING",
    health: "NEEDS_ATTENTION",
    department: "Product",
    visibility: "PUBLIC",
    tags: ["Campaign", "Global", "Q4"],
    ownerId: "usr-2",
    memberIds: ["usr-1", "usr-2", "usr-3"],
    isFavorite: false,
    startDate: "2023-11-01",
    targetDate: "2023-12-31",
    createdAt: "2023-10-05T09:15:00Z",
    updatedAt: "2023-10-20T11:20:00Z",
  },
  {
    id: "proj-3",
    workspaceId: "ws-1",
    name: "Product Launch: Nexus",
    shortCode: "NEX",
    description:
      "Go-to-market strategy and asset creation for the upcoming Nexus product launch.",
    emoji: "🚀",
    brandColor: "#F59E0B",
    status: "ON_HOLD",
    health: "AT_RISK",
    department: "Product",
    visibility: "PRIVATE",
    tags: ["Launch", "Product", "GTM"],
    ownerId: "usr-1",
    memberIds: ["usr-1"],
    isFavorite: true,
    startDate: "2024-01-15",
    targetDate: "2024-03-30",
    createdAt: "2023-10-10T16:45:00Z",
    updatedAt: "2023-10-26T08:10:00Z",
  },
];

export const ProjectProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [projects, setProjects] = useState<Project[]>(initialProjects);

  const getProject = (id: string) => projects.find((p) => p.id === id);

  const addProject = (
    projectData: Omit<Project, "id" | "createdAt" | "updatedAt">,
  ) => {
    const newProject: Project = {
      ...projectData,
      id: `proj-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setProjects((prev) => [...prev, newProject]);
  };

  const updateProject = (id: string, updates: Partial<Project>) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, ...updates, updatedAt: new Date().toISOString() }
          : p,
      ),
    );
  };

  const deleteProject = (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
  };

  const toggleFavorite = (id: string) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              isFavorite: !p.isFavorite,
              updatedAt: new Date().toISOString(),
            }
          : p,
      ),
    );
  };

  return (
    <ProjectContext.Provider
      value={{
        projects,
        getProject,
        addProject,
        updateProject,
        deleteProject,
        toggleFavorite,
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
};

export const useProjects = () => {
  const context = useContext(ProjectContext);
  if (context === undefined) {
    throw new Error("useProjects must be used within a ProjectProvider");
  }
  return context;
};
