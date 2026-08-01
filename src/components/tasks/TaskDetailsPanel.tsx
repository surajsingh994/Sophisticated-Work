import { useExecutionDelight } from "../../contexts/ExecutionDelightContext";
import { motion, AnimatePresence } from "motion/react";
import React, { useState } from "react";
import type { Task, Project, TaskStatus, TaskPriority } from "../../types";
import { useTasks } from "../../contexts/TaskContext";
import { useProductivity } from "../../contexts/ProductivityContext";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { TaskCheckbox } from "./TaskCheckbox";
import { useTaskCompletion } from "../../contexts/TaskCompletionEngine";
import { useAuth } from "../../contexts/AuthContext";
import { AssigneeSelect } from "./AssigneeSelect";
import {
  X,
  CheckCircle2,
  Circle,
  MoreHorizontal,
  Star,
  Calendar,
  MessageSquare,
  Paperclip,
  Activity,
  AlignLeft,
  Tags,
  Hash,
  AlertCircle,
  Play,
} from "lucide-react";
import { cn } from "../../lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { CommentThread } from "../collaboration/CommentThread";
import { ActivityTimeline } from "../collaboration/ActivityTimeline";
import { FileAttachmentList } from "../collaboration/FileAttachment";

import { useMembers } from "../../contexts/MemberContext";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { Users } from "lucide-react";

import { TaskSubtasks } from "./TaskSubtasks";
import { TaskChecklists } from "./TaskChecklists";
import { AITaskActions } from "./AITaskActions";

interface TaskDetailsPanelProps {
  task: Task;
  project?: Project;
  onClose: () => void;
}

const statusColors = {
  TODO: "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300",
  IN_PROGRESS: "bg-blue-100 text-blue-700",
  IN_REVIEW: "bg-purple-100 text-purple-700",
  WAITING: "bg-amber-100 text-amber-700",
  BLOCKED: "bg-red-100 text-red-700",
  COMPLETED: "bg-emerald-100 text-emerald-700",
  CANCELLED: "bg-gray-100 dark:bg-gray-800 text-gray-500",
};

const priorityColors = {
  CRITICAL: "text-red-700 bg-red-50 ring-red-600/20",
  HIGH: "text-orange-700 bg-orange-50 ring-orange-600/20",
  MEDIUM: "text-blue-700 bg-blue-50 ring-blue-600/20",
  LOW: "text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 ring-gray-600/20",
  NONE: "text-gray-500 bg-gray-50 dark:bg-gray-800 ring-gray-500/20",
};

export function TaskDetailsPanel({
  task,
  project,
  onClose,
}: TaskDetailsPanelProps) {
  const { completingTaskIds, completeTask } = useTaskCompletion();
  const isCompleting = completingTaskIds.includes(task.id);
  const { updateTask, toggleTaskFavorite, getProjectSections, deleteTask } = useTasks();
  const sections = project ? getProjectSections(project.id) : [];
  const { members: employees } = useMembers();
  const { user } = useAuth();
  const activeEmployees = (employees || []).filter(e => e.status === "ACTIVE");
  const { startExecutionSession } = useProductivity();

  const [activeTab, setActiveTab] = useState<"comments" | "activity">(
    "comments",
  );

  const isCompleted = task.status === "COMPLETED";
  const { triggerTaskCompletion } = useExecutionDelight();

  const handleStatusToggle = (e: React.MouseEvent) => {
    if (!isCompleted) {
      triggerTaskCompletion(task.id, e);
    }
    updateTask(task.id, {
      status: isCompleted ? "TODO" : "COMPLETED",
      completedAt: isCompleted ? undefined : new Date().toISOString(),
    });
  };

  return (
    <div className="absolute top-0 right-0 bottom-0 w-full xl:w-[480px] sm:w-[400px] bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-700 shadow-xl flex flex-col z-20 animate-in slide-in-from-right duration-300">
      {/* Header */}
      <div className="flex-none px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-white dark:bg-gray-900 sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 cursor-pointer group" onClick={handleStatusToggle}>
            <TaskCheckbox taskId={task.id} isCompleted={isCompleted || isCompleting} />
            <span className={cn("text-xs font-medium transition-colors", (isCompleted || isCompleting) ? "text-emerald-700" : "text-gray-600 dark:text-gray-400 group-hover:text-emerald-600")}>
              {(isCompleted || isCompleting) ? "Completed" : "Mark Complete"}
            </span>
          </div>
          <div className="w-px h-4 bg-gray-200 mx-1"></div>
          <span className="text-xs font-bold text-gray-400 tracking-widest uppercase">
            {project?.shortCode || "TSK"}-{task.taskNumber}
          </span>
        </div>

        <div className="flex items-center gap-1 text-gray-400">

          <button
            onClick={() => startExecutionSession(task.id)}
            title="Execute this task"
            className="p-1.5 rounded hover:bg-primary-50 hover:text-primary-600 transition-colors mr-1"
          >
            <Play className="w-4 h-4" />
          </button>

          <button
            onClick={() => toggleTaskFavorite(task.id)}
            className={`p-1.5 rounded hover:bg-gray-100 dark:bg-gray-800 transition-colors ${task.isFavorite ? "text-amber-400" : "hover:text-gray-600 dark:text-gray-400"}`}
          >
            <Star
              className="w-4 h-4"
              fill={task.isFavorite ? "currentColor" : "none"}
            />
          </button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="p-1.5 rounded hover:bg-gray-100 dark:bg-gray-800 hover:text-gray-600 dark:text-gray-400 transition-colors">
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href);
                }}
              >
                Copy Task Link
              </DropdownMenuItem>
              {task.isArchived ? (
                <DropdownMenuItem
                  onClick={() => {
                    updateTask(task.id, { isArchived: false });
                  }}
                >
                  Restore Task
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem
                  onClick={() => {
                    updateTask(task.id, { isArchived: true });
                    onClose();
                  }}
                >
                  Archive Task
                </DropdownMenuItem>
              )}
              <DropdownMenuItem
                onClick={() => {
                  deleteTask(task.id);
                  onClose();
                }}
                className="text-red-600 focus:text-red-600"
              >
                Delete Task
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <button
            onClick={onClose}
            className="p-1.5 rounded hover:bg-gray-100 dark:bg-gray-800 hover:text-gray-600 dark:text-gray-400 transition-colors ml-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto flex flex-col">
        <div className="px-6 py-6 space-y-8 flex-none">
          {/* Title & Description */}
          <div>
            <textarea
              className="w-full text-2xl font-bold text-gray-900 dark:text-gray-50 border-none outline-none resize-none bg-transparent placeholder-gray-300 focus:ring-0 p-0 overflow-hidden min-h-[40px]"
              value={task.title}
              onChange={(e) => updateTask(task.id, { title: e.target.value })}
              placeholder="Task title"
              rows={1}
              onInput={(e) => {
                const target = e.target as HTMLTextAreaElement;
                target.style.height = "auto";
                target.style.height = `${target.scrollHeight}px`;
              }}
            />

            <div className="mt-6 space-y-4">
              {/* Properties Grid */}
              <div className="grid grid-cols-[120px_1fr] gap-y-3 gap-x-4 text-sm items-center">
                <div className="text-gray-500 font-medium flex items-center gap-2">
                  <Users className="w-4 h-4" /> Assignee
                </div>
                <div>
                  <div className="w-full max-w-[250px]">
                    <AssigneeSelect
                      value={task.assigneeId}
                      onChange={(data) => {
                        updateTask(task.id, {
                          assigneeId: data?.uid || undefined,
                          assigneeUid: data?.uid || undefined,
                          assigneeName: data?.name || undefined,
                          assigneeEmail: data?.email || undefined,
                          assignedBy: data?.uid ? user?.id : undefined,
                          assignedAt: data?.uid ? new Date().toISOString() : undefined,
                        });
                      }}
                    />
                  </div>
                </div>

                <div className="text-gray-500 font-medium flex items-center gap-2">
                  <Circle className="w-4 h-4" /> Status
                </div>
                <div>
                  <select
                    className="h-8 text-xs font-semibold rounded bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 outline-none focus:ring-2 focus:ring-primary-500 cursor-pointer"
                    value={task.status}
                    onChange={(e) =>
                      updateTask(task.id, {
                        status: e.target.value as TaskStatus,
                        ...(e.target.value === 'IN_PROGRESS' || e.target.value === 'TODO' ? { sectionId: '', personalSectionId: '' } : {})
                      })
                    }
                  >
                    <option value="TODO">To Do</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="IN_REVIEW">In Review</option>
                    <option value="WAITING">Waiting</option>
                    <option value="BLOCKED">Blocked</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="CANCELLED">Cancelled</option>
                  </select>
                </div>

                <div className="text-gray-500 font-medium flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" /> Priority
                </div>
                <div>
                  <select
                    className="h-8 text-xs font-semibold rounded bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 outline-none focus:ring-2 focus:ring-primary-500 cursor-pointer"
                    value={task.priority}
                    onChange={(e) =>
                      updateTask(task.id, {
                        priority: e.target.value as TaskPriority,
                      })
                    }
                  >
                    <option value="CRITICAL">Critical</option>
                    <option value="HIGH">High</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="LOW">Low</option>
                    <option value="NONE">None</option>
                  </select>
                </div>

                <div className="text-gray-500 font-medium flex items-center gap-2">
                  <Hash className="w-4 h-4" /> Section
                </div>
                <div>
                  <select
                    className="h-8 text-xs rounded bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 outline-none focus:ring-2 focus:ring-primary-500 w-full max-w-[200px]"
                    value={task.sectionId || ""}
                    onChange={(e) =>
                      updateTask(task.id, {
                        sectionId: e.target.value || undefined,
                      })
                    }
                  >
                    <option value="">No Section</option>
                    {(sections || []).map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="text-gray-500 font-medium flex items-center gap-2">
                  <Calendar className="w-4 h-4" /> Start Date
                </div>
                <div>
                  <input
                    type="date"
                    className="h-8 text-xs rounded bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 outline-none focus:ring-2 focus:ring-primary-500"
                    value={task.startDate ? task.startDate.split("T")[0] : ""}
                    onChange={(e) =>
                      updateTask(task.id, {
                        startDate: e.target.value
                          ? new Date(e.target.value).toISOString()
                          : undefined,
                      })
                    }
                  />
                </div>

                <div className="text-gray-500 font-medium flex items-center gap-2">
                  <Calendar className="w-4 h-4" /> Due Date
                </div>
                <div>
                  <input
                    type="date"
                    className="h-8 text-xs rounded bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 outline-none focus:ring-2 focus:ring-primary-500"
                    value={task.dueDate ? task.dueDate.split("T")[0] : ""}
                    onChange={(e) =>
                      updateTask(task.id, {
                        dueDate: e.target.value
                          ? new Date(e.target.value).toISOString()
                          : undefined,
                      })
                    }
                  />
                </div>

                <div className="text-gray-500 font-medium flex items-center gap-2">
                  <Activity className="w-4 h-4" /> Est. Minutes
                </div>
                <div>
                  <input
                    type="number"
                    min="0"
                    className="h-8 text-xs rounded bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 outline-none focus:ring-2 focus:ring-primary-500 w-24"
                    value={task.estimatedMinutes || ""}
                    onChange={(e) =>
                      updateTask(task.id, {
                        estimatedMinutes: e.target.value
                          ? parseInt(e.target.value, 10)
                          : undefined,
                      })
                    }
                  />
                </div>

                <div className="text-gray-500 font-medium flex items-center gap-2">
                  <Tags className="w-4 h-4" /> Tags
                </div>
                <div className="flex flex-wrap gap-1">
                  {(task.tags || []).map((tag) => (
                    <span
                      key={tag}
                      className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400"
                    >
                      {tag}
                    </span>
                  ))}
                  <button className="text-[10px] font-medium px-2 py-0.5 rounded-md border border-dashed border-gray-300 dark:border-gray-600 text-gray-500 hover:text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:bg-gray-800 transition-colors">
                    + Add Tag
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="h-px bg-gray-100 dark:bg-gray-800" />

          <div>
            <div className="flex items-center justify-between text-gray-900 dark:text-gray-50 font-semibold mb-3">
              <div className="flex items-center gap-2">
                 <AlignLeft className="w-4 h-4 text-gray-500" /> Description
              </div>
              <AITaskActions task={task} />
            </div>
            <textarea
              className="w-full min-h-[120px] text-sm text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 rounded-lg p-3 outline-none resize-y placeholder-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
              value={task.description || ""}
              onChange={(e) =>
                updateTask(task.id, { description: e.target.value })
              }
              placeholder="Add more details to this task..."
            />
          </div>

          <div className="h-px bg-gray-100 dark:bg-gray-800" />

          <TaskSubtasks taskId={task.id} projectId={project?.id || "personal"} />
          
          <div className="h-px bg-gray-100 dark:bg-gray-800" />
          
          <TaskChecklists task={task} />

          <div className="h-px bg-gray-100 dark:bg-gray-800" />

          <FileAttachmentList taskId={task.id} />

          <div className="h-px bg-gray-100 dark:bg-gray-800" />

          {/* Tabs for Comments/Activity */}
          <div>
            <div className="flex items-center gap-6 border-b border-gray-200 dark:border-gray-700 mb-6">
              <button
                onClick={() => setActiveTab("comments")}
                className={cn(
                  "pb-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2",
                  activeTab === "comments"
                    ? "border-primary-500 text-primary-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:border-gray-600",
                )}
              >
                <MessageSquare className="w-4 h-4" /> Comments
              </button>
              <button
                onClick={() => setActiveTab("activity")}
                className={cn(
                  "pb-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2",
                  activeTab === "activity"
                    ? "border-primary-500 text-primary-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:border-gray-600",
                )}
              >
                <Activity className="w-4 h-4" /> Activity Log
              </button>
            </div>

            {/* The rest of the space is managed by flex container for comments vs activity */}
          </div>
        </div>

        {/* Tab Content fills remaining space */}
        <div className="flex-1 min-h-0 flex flex-col px-6 pb-6">
          {activeTab === "comments" ? (
            <CommentThread taskId={task.id} />
          ) : (
            <ActivityTimeline taskId={task.id} />
          )}
        </div>
      </div>
    </div>
  );
}
