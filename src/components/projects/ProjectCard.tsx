import React from "react";
import { useNavigate } from "react-router-dom";
import { Project } from "../../types";
import { useProjects } from "../../contexts/ProjectContext";
import { Star, MoreHorizontal, Clock, Users } from "lucide-react";
import { Badge } from "../ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";

interface ProjectCardProps {
  project: Project;
  viewMode: "grid" | "list";
}

const statusColors = {
  PLANNING: "bg-blue-50 text-blue-700 ring-blue-600/20",
  ACTIVE: "bg-primary-50 text-primary-700 ring-primary-600/20",
  ON_HOLD: "bg-amber-50 text-amber-700 ring-amber-600/20",
  COMPLETED: "bg-gray-100 text-gray-700 ring-gray-600/20",
  ARCHIVED: "bg-gray-50 text-gray-500 ring-gray-500/20",
  CANCELLED: "bg-red-50 text-red-700 ring-red-600/20",
};

const healthColors = {
  EXCELLENT: "bg-primary-500",
  GOOD: "bg-blue-500",
  NEEDS_ATTENTION: "bg-amber-500",
  AT_RISK: "bg-orange-500",
  CRITICAL: "bg-red-500",
};

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  viewMode,
}) => {
  const navigate = useNavigate();
  const { toggleFavorite } = useProjects();

  const handleCardClick = () => {
    navigate(`/projects/${project.id}`);
  };

  if (viewMode === "list") {
    return (
      <div
        onClick={handleCardClick}
        className="group flex items-center gap-4 bg-white border border-gray-200 rounded-xl p-4 hover:border-gray-300 hover:shadow-sm cursor-pointer transition-all duration-200"
      >
        <div
          className="w-12 h-12 rounded-lg flex items-center justify-center text-xl shrink-0 border border-gray-100 shadow-sm"
          style={{
            backgroundColor: project.brandColor
              ? `${project.brandColor}10`
              : "#f3f4f6",
          }}
        >
          {project.emoji || "📁"}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold text-gray-900 truncate">
              {project.name}
            </h3>
            <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-0.5 rounded uppercase tracking-wider">
              {project.shortCode}
            </span>
          </div>
          <p className="text-sm text-gray-500 truncate">
            {project.description || "No description provided."}
          </p>
        </div>

        <div className="flex items-center gap-6 shrink-0">
          <div className="flex items-center gap-2">
            <div
              className={`w-2 h-2 rounded-full ${healthColors[project.health]}`}
            />
            <span
              className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${statusColors[project.status]}`}
            >
              {project.status.replace("_", " ")}
            </span>
          </div>

          <div className="flex items-center gap-4 text-gray-400">
            <div className="flex items-center gap-1.5" title="Members">
              <Users className="w-4 h-4" />
              <span className="text-xs font-medium">
                {project.memberIds.length}
              </span>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleFavorite(project.id);
              }}
              className={`p-1.5 rounded-full hover:bg-gray-100 transition-colors ${project.isFavorite ? "text-amber-400 hover:text-amber-500" : "hover:text-gray-600"}`}
            >
              <Star
                className="w-4 h-4"
                fill={project.isFavorite ? "currentColor" : "none"}
              />
            </button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  onClick={(e) => e.stopPropagation()}
                  className="p-1.5 rounded-full hover:bg-gray-100 hover:text-gray-600 transition-colors"
                >
                  <MoreHorizontal className="w-4 h-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/projects/${project.id}`);
                  }}
                >
                  View Details
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/projects/${project.id}/settings`);
                  }}
                >
                  Settings
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    );
  }

  // Grid View
  return (
    <div
      onClick={handleCardClick}
      className="group bg-white border border-gray-200 rounded-xl hover:border-gray-300 hover:shadow-level-2 cursor-pointer transition-all duration-200 overflow-hidden flex flex-col h-[300px]"
    >
      {project.coverImage && (
        <div className="h-20 w-full overflow-hidden shrink-0 bg-gray-100">
          <img
            src={project.coverImage}
            alt={project.name}
            className="w-full h-full object-cover"
          />
        </div>
      )}
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl border border-gray-100 shadow-sm shrink-0"
              style={{
                backgroundColor: project.brandColor
                  ? `${project.brandColor}15`
                  : "#f3f4f6",
              }}
            >
              {project.emoji || "📁"}
            </div>
            <div>
              <div className="flex items-center gap-1.5 mb-0.5">
                <h3
                  className="font-bold text-gray-900 truncate max-w-[140px]"
                  title={project.name}
                >
                  {project.name}
                </h3>
                <span className="text-[10px] font-bold text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded uppercase tracking-wider shrink-0">
                  {project.shortCode}
                </span>
              </div>
              <p className="text-xs text-gray-500 flex items-center gap-1">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: project.brandColor || "#ccc" }}
                ></span>
                {project.department || "General"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleFavorite(project.id);
              }}
              className={`p-2 rounded-full hover:bg-gray-50 transition-colors ${project.isFavorite ? "text-amber-400" : "text-gray-300 hover:text-gray-500"}`}
            >
              <Star
                className="w-4 h-4"
                fill={project.isFavorite ? "currentColor" : "none"}
              />
            </button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  onClick={(e) => e.stopPropagation()}
                  className="p-2 rounded-full text-gray-400 hover:bg-gray-50 hover:text-gray-600 transition-colors"
                >
                  <MoreHorizontal className="w-4 h-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/projects/${project.id}`);
                  }}
                >
                  View Details
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/projects/${project.id}/settings`);
                  }}
                >
                  Settings
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <p className="text-sm text-gray-500 line-clamp-2 mb-4 flex-1">
          {project.description || "No description provided for this project."}
        </p>

        <div className="flex flex-col gap-3 mt-auto">
          {/* Progress Placeholder */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-gray-700">Progress</span>
              <span className="text-gray-500">0%</span>
            </div>
            <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-primary-500 w-0 rounded-full transition-all duration-500"></div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-gray-100">
            <span
              className={`inline-flex items-center rounded-md px-2 py-1 text-[10px] font-semibold ring-1 ring-inset ${statusColors[project.status]}`}
            >
              {project.status.replace("_", " ")}
            </span>
            <div className="flex items-center gap-3">
              <div className="flex items-center -space-x-2">
                <div
                  className="w-6 h-6 rounded-full bg-primary-100 border-2 border-white flex items-center justify-center text-[10px] font-bold text-primary-700 z-10"
                  title="Owner"
                >
                  O
                </div>
                {project.memberIds.length > 1 && (
                  <div
                    className="w-6 h-6 rounded-full bg-blue-100 border-2 border-white flex items-center justify-center text-[10px] font-bold text-blue-700 z-0"
                    title={`${project.memberIds.length} Members`}
                  >
                    +{project.memberIds.length - 1}
                  </div>
                )}
              </div>
              <div className="w-px h-4 bg-gray-200"></div>
              <div
                className={`w-2.5 h-2.5 rounded-full ${healthColors[project.health]}`}
                title={`Health: ${project.health.replace("_", " ")}`}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
