import { useAuth } from "../../contexts/AuthContext";
import { formatAppDate } from "../../lib/dateUtils";
import React from "react";
import type { Task, Project, TaskStatus, TaskPriority } from "../../types";
import { useTasks } from "../../contexts/TaskContext";
import { useProductivity } from "../../contexts/ProductivityContext";
import { useMembers } from "../../contexts/MemberContext";
import { useProjects } from "../../contexts/ProjectContext";
import { useNavigate } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import {
  CheckCircle2,
  Circle,
  AlertCircle,
  Calendar,
  MessageSquare,
  Paperclip,
  MoreHorizontal,
  GripVertical,
  Play,
} from "lucide-react";
import { Badge } from "../ui/badge";
import { TaskCheckbox } from "./TaskCheckbox";
import { useTaskCompletion } from "../../contexts/TaskCompletionEngine";
import { cn } from "../../lib/utils";
import { motion, AnimatePresence } from "motion/react";
import { useExecutionDelight } from "../../contexts/ExecutionDelightContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";

interface TaskRowProps {
  context?: 'my-tasks' | 'project';
  key?: string | number;
  task: Task;
  project?: Project;
  isSelected: boolean;
  onClick: () => void;
}

const statusConfig: Record<
  TaskStatus,
  { label: string; color: string; icon: any }
> = {
  TODO: { label: "To Do", color: "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400", icon: Circle },
  IN_PROGRESS: {
    label: "In Progress",
    color: "bg-blue-100 text-blue-700",
    icon: Circle,
  },
  IN_REVIEW: {
    label: "In Review",
    color: "bg-purple-100 text-purple-700",
    icon: Circle,
  },
  WAITING: {
    label: "Waiting",
    color: "bg-amber-100 text-amber-700",
    icon: Circle,
  },
  BLOCKED: {
    label: "Blocked",
    color: "bg-red-100 text-red-700",
    icon: AlertCircle,
  },
  COMPLETED: {
    label: "Completed",
    color: "bg-emerald-100 text-emerald-700",
    icon: CheckCircle2,
  },
  CANCELLED: {
    label: "Cancelled",
    color: "bg-gray-100 dark:bg-gray-800 text-gray-500",
    icon: Circle,
  },
  ARCHIVED: {
    label: "Archived",
    color: "bg-gray-100 dark:bg-gray-800 text-gray-500",
    icon: Circle,
  },
  DELETED: {
    label: "Deleted",
    color: "bg-red-100 text-red-500",
    icon: Circle,
  },
};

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

export function TaskRow({ task, project, isSelected, onClick }: TaskRowProps) {
  const { user } = useAuth();
  const { projects } = useProjects();
  const navigate = useNavigate();
  const taskProject = project || projects.find(p => p.id === task.projectId);
  const { triggerTaskCompletion } = useExecutionDelight();

  const { updateTask, toggleTaskFavorite } = useTasks();
  const isCompleted = task.status === "COMPLETED";
  const { startExecutionSession } = useProductivity();

  const StatusIcon = statusConfig[task.status].icon;
  const priority = priorityConfig[task.priority];

  const { completingTaskIds, completeTask, undoCompleteTask } = useTaskCompletion();
  const isCompleting = completingTaskIds.includes(task.id);
  
  const handleStatusToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isCompleted) {
      undoCompleteTask(task.id);
    } else {
      completeTask(task.id, e);
    }
  };

  return (
    <motion.div
      layout
      layoutId={task.id}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      onClick={onClick}
      className={cn(
        "group flex items-center px-4 py-3 cursor-pointer transition-colors border-l-2 relative bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800",
        isSelected
          ? "border-primary-500 bg-primary-50/30"
          : "border-transparent",
        isCompleting && "animate-sophisticated-complete",
        isCompleted && "opacity-75 bg-gray-50 dark:bg-gray-800/50"
      )}
    >
      <div className="absolute left-0 top-0 bottom-0 w-8 flex items-center justify-center opacity-0 group-hover:opacity-100 cursor-grab text-gray-300 hover:text-gray-500 transition-opacity">
        <GripVertical className="w-4 h-4" />
      </div>

      <div className="flex-1 min-w-0 flex items-center pl-4">
        <button
          onClick={handleStatusToggle}
          className="shrink-0 mr-3 text-gray-300 hover:text-emerald-500 transition-colors"
        >
          <AnimatePresence mode="wait">
              {isCompleted ? (
                <motion.div
                  key="completed"
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 400, damping: 20 }}
                  className="relative flex items-center justify-center"
                >
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 relative z-10" />
                  <motion.div
                    initial={{ scale: 1, opacity: 0.8 }}
                    animate={{ scale: 2.5, opacity: 0 }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    className="absolute inset-0 rounded-full bg-emerald-400 z-0"
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="todo"
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <Circle className="w-5 h-5" />
                </motion.div>
              )}
            </AnimatePresence>
        </button>

        <div className="min-w-0 flex-1 flex flex-col">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "text-sm font-medium truncate transition-colors",
                isCompleted ? "text-gray-400 line-through" : "text-gray-900 dark:text-gray-50",
              )}
            >
              {task.title}
            </span>
          </div>
          <div className="flex items-center gap-3 mt-1">
            {taskProject ? (
          <span 
             className="text-[10px] font-bold text-primary-600 dark:text-primary-400 uppercase tracking-wider cursor-pointer hover:underline"
             onClick={(e) => { e.stopPropagation(); navigate(`/app/projects/${taskProject.id}`); }}
          >
            {taskProject.name}-{task.taskNumber}
          </span>
        ) : (
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
            Workspace Task-{task.taskNumber}
          </span>
        )}
            {(task.tags || []).length > 0 && (
              <div className="flex gap-1 hidden sm:flex">
                {(task.tags || []).map((tag) => (
                  <span
                    key={tag}
                    className="text-[10px] font-medium px-1.5 py-0.5 rounded-md bg-gray-100 dark:bg-gray-800 text-gray-500"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
            {/* Placeholders for future subtasks/comments/files */}
            <div className="flex items-center gap-2 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">
              <span className="flex items-center gap-1 text-[10px]">
                <MessageSquare className="w-3 h-3" /> 0
              </span>
              <span className="flex items-center gap-1 text-[10px]">
                <Paperclip className="w-3 h-3" /> 0
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="w-32 hidden sm:flex items-center shrink-0">
        {task.assigneeId ? (
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-[10px] font-bold ring-2 ring-white">
              O
            </div>
            <span className="text-xs text-gray-600 dark:text-gray-400 truncate">Owner</span>
          </div>
        ) : (
          <div className="w-6 h-6 rounded-full border border-dashed border-gray-300 dark:border-gray-600 flex items-center justify-center text-gray-400 bg-gray-50 dark:bg-gray-800">
            <div className="w-3 h-3 rounded-full border border-gray-300 dark:border-gray-600"></div>
          </div>
        )}
      </div>

      <div className="w-28 hidden md:flex items-center shrink-0">
        {task.dueDate ? (
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <Calendar className="w-3.5 h-3.5" />
            {formatAppDate(task.dueDate, user)}
          </div>
        ) : (
          <span className="text-xs text-gray-400">-</span>
        )}
      </div>

      <div className="w-28 hidden lg:flex items-center shrink-0">
        <Badge
          variant="outline"
          className={cn(
            "px-1.5 py-0.5 text-[10px] gap-1",
            priority.color,
            "border-transparent",
          )}
        >
          <span className="font-bold">{priority.icon}</span> {priority.label}
        </Badge>
      </div>

      <div className="w-32 hidden lg:flex items-center justify-between shrink-0">
        <Badge
          variant="outline"
          className={cn(
            "px-2 py-0.5 text-[10px] uppercase font-bold border-transparent",
            statusConfig[task.status].color,
          )}
        >
          {statusConfig[task.status].label}
        </Badge>

        
        <button
          onClick={(e) => {
            e.stopPropagation();
            startExecutionSession(task.id);
          }}
          title="Execute this task"
          className="p-1 mr-1 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <Play className="w-4 h-4" />
        </button>
        <DropdownMenu>

          <DropdownMenuTrigger asChild>
            <button
              onClick={(e) => e.stopPropagation()}
              className="p-1 text-gray-400 hover:text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:bg-gray-800 rounded opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation();
                toggleTaskFavorite(task.id);
              }}
            >
              {task.isFavorite ? "Remove from Favorites" : "Add to Favorites"}
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation();
                updateTask(task.id, { isArchived: true });
              }}
            >
              Archive Task
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </motion.div>
  );
}