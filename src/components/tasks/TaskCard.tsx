import { useAuth } from "../../contexts/AuthContext";
import { formatAppDate } from "../../lib/dateUtils";
import React from "react";
import type { Task, Project, TaskPriority } from "../../types";
import { Badge } from "../ui/badge";
import { TaskCheckbox } from "./TaskCheckbox";
import { useTaskCompletion } from "../../contexts/TaskCompletionEngine";
import {
  Calendar,
  MessageSquare,
  Paperclip,
  CheckCircle2,
  AlertCircle,
  Circle,
} from "lucide-react";
import { cn } from "../../lib/utils";
import { useTasks } from "../../contexts/TaskContext";
import { useMembers } from "../../contexts/MemberContext";
import { useProjects } from "../../contexts/ProjectContext";
import { useNavigate } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";

interface TaskCardProps {
  task: Task;
  project?: Project;
  onClick: () => void;
}

const priorityConfig: Record<
  TaskPriority,
  { label: string; color: string; icon: string }
> = {
  CRITICAL: { label: "Critical", color: "text-red-600 bg-red-50", icon: "!!" },
  HIGH: { label: "High", color: "text-orange-600 bg-orange-50", icon: "!" },
  MEDIUM: { label: "Medium", color: "text-blue-600 bg-blue-50", icon: "=" },
  LOW: { label: "Low", color: "text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800", icon: "↓" },
  NONE: { label: "None", color: "text-gray-400 bg-gray-50 dark:bg-gray-800", icon: "-" },
};

export function TaskCard({ task, project, onClick }: TaskCardProps) {
  const { completingTaskIds } = useTaskCompletion();
  const isCompleting = completingTaskIds.includes(task.id);
  const { user } = useAuth();

  const { members: employees } = useMembers();
  const { projects } = useProjects();
  const navigate = useNavigate();
  const taskProject = project || projects.find(p => p.id === task.projectId);
  const assignee = employees.find((e) => e.userId === task.assigneeId);
  const isCompleted = task.status === "COMPLETED";
  const priority = priorityConfig[task.priority];

  return (
    <div
      onClick={onClick}
      className={cn(
        "bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-3 shadow-sm hover:shadow-md hover:border-primary-300 transition-all cursor-pointer group flex flex-col gap-3",
        isCompleting && "animate-sophisticated-complete",
        isCompleted ? "opacity-75 bg-gray-50 dark:bg-gray-800/50" : "",
      )}
    >
      <div className="flex items-start gap-2">
        <div className="pt-0.5" onClick={(e) => e.stopPropagation()}>
          <TaskCheckbox taskId={task.id} isCompleted={isCompleted || isCompleting} />
        </div>
        <div className="min-w-0 flex-1">
          <h4
            className={cn(
              "text-sm font-medium leading-tight",
              isCompleted ? "text-gray-500 line-through" : "text-gray-900 dark:text-gray-50",
            )}
          >
            {task.title}
          </h4>
        </div>
      </div>

      <div className="flex items-center gap-2 mt-auto">
        {taskProject ? (
          <span 
             className="text-[10px] font-bold text-primary-600 dark:text-primary-400 uppercase tracking-wider cursor-pointer hover:underline"
             onClick={(e) => { e.stopPropagation(); navigate(`/app/projects/${taskProject.id}`); }}
          >
            {taskProject.name}
          </span>
        ) : (
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
            Workspace Task
          </span>
        )}

        {task.dueDate && (
          <div
            className={cn(
              "flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded",
              new Date(task.dueDate) < new Date() && !isCompleted
                ? "bg-red-50 text-red-600"
                : "bg-gray-50 dark:bg-gray-800 text-gray-500",
            )}
          >
            <Calendar className="w-3 h-3" />
            {formatAppDate(task.dueDate, user)}
          </div>
        )}

        <div className="flex-1" />

        {task.priority !== "NONE" && (
          <Badge
            variant="outline"
            className={cn(
              "px-1 py-0 border-transparent text-[9px] font-bold leading-none",
              priority.color,
            )}
          >
            {priority.icon} {priority.label}
          </Badge>
        )}

        {task.assigneeId ? (
          <Avatar className="w-5 h-5 ring-2 ring-white ml-1">
            <AvatarImage src={assignee?.photoURL || assignee?.photoURL || undefined} />
            <AvatarFallback className="bg-primary-100 text-primary-700 text-[9px] font-bold">
              {(assignee?.displayName || assignee?.firstName)?.substring(0, 2).toUpperCase() || "O"}
            </AvatarFallback>
          </Avatar>
        ) : (
          <div className="w-5 h-5 rounded-full border border-dashed border-gray-300 dark:border-gray-600 flex items-center justify-center text-gray-400 bg-gray-50 dark:bg-gray-800 ml-1">
            <div className="w-2.5 h-2.5 rounded-full border border-gray-300 dark:border-gray-600"></div>
          </div>
        )}
      </div>
    </div>
  );
}
