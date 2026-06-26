import React from "react";
import { Task, Project, TaskPriority } from "../../types";
import { Badge } from "../ui/badge";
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

interface TaskCardProps {
  task: Task;
  project: Project;
  onClick: () => void;
}

const priorityConfig: Record<
  TaskPriority,
  { label: string; color: string; icon: string }
> = {
  CRITICAL: { label: "Critical", color: "text-red-600 bg-red-50", icon: "!!" },
  HIGH: { label: "High", color: "text-orange-600 bg-orange-50", icon: "!" },
  MEDIUM: { label: "Medium", color: "text-blue-600 bg-blue-50", icon: "=" },
  LOW: { label: "Low", color: "text-gray-600 bg-gray-50", icon: "↓" },
  NONE: { label: "None", color: "text-gray-400 bg-gray-50", icon: "-" },
};

export function TaskCard({ task, project, onClick }: TaskCardProps) {
  const isCompleted = task.status === "COMPLETED";
  const priority = priorityConfig[task.priority];

  return (
    <div
      onClick={onClick}
      className={cn(
        "bg-white border border-gray-200 rounded-lg p-3 shadow-sm hover:shadow-md hover:border-primary-300 transition-all cursor-pointer group flex flex-col gap-3",
        isCompleted ? "opacity-75" : "",
      )}
    >
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <h4
            className={cn(
              "text-sm font-medium leading-tight",
              isCompleted ? "text-gray-500 line-through" : "text-gray-900",
            )}
          >
            {task.title}
          </h4>
        </div>
      </div>

      <div className="flex items-center gap-2 mt-auto">
        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
          {project.shortCode}-{task.taskNumber}
        </span>

        {task.dueDate && (
          <div
            className={cn(
              "flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded",
              new Date(task.dueDate) < new Date() && !isCompleted
                ? "bg-red-50 text-red-600"
                : "bg-gray-50 text-gray-500",
            )}
          >
            <Calendar className="w-3 h-3" />
            {new Date(task.dueDate).toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
            })}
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
          <div className="w-5 h-5 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-[9px] font-bold ring-2 ring-white ml-1">
            O
          </div>
        ) : (
          <div className="w-5 h-5 rounded-full border border-dashed border-gray-300 flex items-center justify-center text-gray-400 bg-gray-50 ml-1">
            <div className="w-2.5 h-2.5 rounded-full border border-gray-300"></div>
          </div>
        )}
      </div>
    </div>
  );
}
