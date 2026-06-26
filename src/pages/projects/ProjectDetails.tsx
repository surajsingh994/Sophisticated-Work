import React from "react";
import {
  useParams,
  Routes,
  Route,
  NavLink,
  Navigate,
  useNavigate,
} from "react-router-dom";
import { useProjects } from "../../contexts/ProjectContext";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../components/ui/dropdown-menu";
import {
  Star,
  MoreHorizontal,
  Layout,
  CheckSquare,
  Calendar,
  Activity,
  Files,
  FileText,
  Settings,
  Sparkles,
  Zap,
  Target,
  History,
  Table,
  KanbanSquare,
  UserCircle,
} from "lucide-react";
import { ProjectOverview } from "./ProjectOverview";
import { ProjectSettings } from "./ProjectSettings";
import { ProjectTasks } from "./ProjectTasks";

export function ProjectDetails() {
  const { projectId } = useParams<{ projectId: string }>();
  const { getProject, toggleFavorite } = useProjects();
  const navigate = useNavigate();

  const project = getProject(projectId || "");

  if (!project) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Project not found
          </h2>
          <p className="text-gray-500 mb-6">
            The project you're looking for doesn't exist or you don't have
            access.
          </p>
          <Button onClick={() => navigate("/projects")}>
            Back to Projects
          </Button>
        </div>
      </div>
    );
  }

  const tabs = [
    { label: "Overview", path: "", icon: Layout, exact: true },
    { label: "List", path: "list", icon: CheckSquare, disabled: false },
    { label: "Board", path: "board", icon: KanbanSquare, disabled: false },
    { label: "Calendar", path: "calendar", icon: Calendar, disabled: false },
    { label: "Timeline", path: "timeline", icon: Activity, disabled: false },
    { label: "Table", path: "table", icon: Table, disabled: false },
    { label: "My Tasks", path: "my-tasks", icon: UserCircle, disabled: false },
    { label: "Settings", path: "settings", icon: Settings, exact: false },
  ];

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Project Header */}
      <div className="flex-none border-b border-gray-200">
        <div className="px-8 py-6 flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className="w-14 h-14 rounded-xl flex items-center justify-center text-3xl shadow-sm border border-gray-100 shrink-0"
              style={{
                backgroundColor: project.brandColor
                  ? `${project.brandColor}15`
                  : "#f3f4f6",
              }}
            >
              {project.emoji || "📁"}
            </div>
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
                  {project.name}
                </h1>
                <Badge
                  variant="outline"
                  className="uppercase tracking-wider font-bold text-[10px] px-1.5 py-0.5"
                >
                  {project.shortCode}
                </Badge>
              </div>
              <p className="text-sm text-gray-500 line-clamp-1 max-w-2xl">
                {project.description || "No description provided."}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="outline"
              className={`gap-2 ${project.isFavorite ? "text-amber-500 border-amber-200 bg-amber-50" : ""}`}
              onClick={() => toggleFavorite(project.id)}
            >
              <Star
                className="w-4 h-4"
                fill={project.isFavorite ? "currentColor" : "none"}
              />
              {project.isFavorite ? "Favorited" : "Favorite"}
            </Button>
            <Button variant="outline">Share</Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="px-2">
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>Archive Project</DropdownMenuItem>
                <DropdownMenuItem className="text-danger">
                  Delete Project
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Project Navigation */}
        <div className="px-8 flex overflow-x-auto scrollbar-hide">
          <nav
            className="flex items-center gap-6"
            aria-label="Project Navigation"
          >
            {tabs.map((tab) => (
                <NavLink
                  key={tab.label}
                  to={tab.path}
                  end={tab.exact}
                  className={({ isActive }) => `
                    flex items-center gap-2 py-4 text-sm font-medium whitespace-nowrap border-b-2 transition-colors
                    ${isActive ? "border-primary-500 text-primary-600" : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"}
                  `}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </NavLink>
              ))}
          </nav>
        </div>
      </div>

      {/* Project Content */}
      <div className="flex-1 overflow-auto bg-gray-50 relative">
        <Routes>
          <Route path="/" element={<ProjectOverview project={project} />} />
          <Route
            path="/list/*"
            element={<ProjectTasks project={project} view="list" />}
          />
          <Route
            path="/board/*"
            element={<ProjectTasks project={project} view="board" />}
          />
          <Route
            path="/calendar/*"
            element={<ProjectTasks project={project} view="calendar" />}
          />
          <Route
            path="/timeline/*"
            element={<ProjectTasks project={project} view="timeline" />}
          />
          <Route
            path="/table/*"
            element={<ProjectTasks project={project} view="table" />}
          />
          <Route
            path="/my-tasks/*"
            element={<ProjectTasks project={project} view="my-tasks" />}
          />
          <Route
            path="/settings/*"
            element={<ProjectSettings project={project} />}
          />
          <Route path="*" element={<Navigate to="" replace />} />
        </Routes>
      </div>
    </div>
  );
}
