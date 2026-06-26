import React, { useState } from "react";
import { Project, Task, TaskPriority, TaskStatus } from "../../types";
import { useTasks } from "../../contexts/TaskContext";
import { cn } from "../../lib/utils";
import { CheckCircle2, Circle, AlertCircle, Calendar } from "lucide-react";
import { Badge } from "../ui/badge";

interface TaskTableProps {
  tasks: Task[];
  project: Project;
  onSelectTask: (id: string) => void;
}

const statusConfig: Record<TaskStatus, { label: string; color: string }> = {
  TODO: { label: "To Do", color: "bg-gray-100 text-gray-700" },
  IN_PROGRESS: { label: "In Progress", color: "bg-blue-100 text-blue-700" },
  IN_REVIEW: { label: "In Review", color: "bg-purple-100 text-purple-700" },
  WAITING: { label: "Waiting", color: "bg-amber-100 text-amber-700" },
  BLOCKED: { label: "Blocked", color: "bg-red-100 text-red-700" },
  COMPLETED: { label: "Completed", color: "bg-emerald-100 text-emerald-700" },
  CANCELLED: { label: "Cancelled", color: "bg-gray-100 text-gray-500" },
};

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

export function TaskTable({ tasks, project, onSelectTask }: TaskTableProps) {
  const { getProjectSections } = useTasks();
  const sections = getProjectSections(project.id);
  const sectionsMap = new Map(sections.map((s) => [s.id, s.name]));

  return (
    <div className="h-full flex flex-col bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead>
            <tr className="bg-gray-50/80 border-b border-gray-200 text-xs font-bold text-gray-500 uppercase tracking-wider">
              <th className="py-3 px-4 font-semibold w-12 text-center">#</th>
              <th className="py-3 px-4 font-semibold min-w-[300px]">Name</th>
              <th className="py-3 px-4 font-semibold w-32">Status</th>
              <th className="py-3 px-4 font-semibold w-32">Priority</th>
              <th className="py-3 px-4 font-semibold w-32">Due Date</th>
              <th className="py-3 px-4 font-semibold w-40">Section</th>
              <th className="py-3 px-4 font-semibold w-32">Assignee</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {tasks.map((task) => (
              <tr
                key={task.id}
                onClick={() => onSelectTask(task.id)}
                className="hover:bg-gray-50 cursor-pointer group transition-colors"
              >
                <td className="py-2.5 px-4 text-[10px] font-bold text-gray-400 text-center uppercase tracking-wider">
                  {project.shortCode}-{task.taskNumber}
                </td>
                <td className="py-2.5 px-4 min-w-[300px]">
                  <div className="flex items-center gap-2">
                    {task.status === "COMPLETED" ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    ) : (
                      <Circle className="w-4 h-4 text-gray-300 shrink-0" />
                    )}
                    <span
                      className={cn(
                        "text-sm font-medium truncate",
                        task.status === "COMPLETED"
                          ? "text-gray-400 line-through"
                          : "text-gray-900",
                      )}
                    >
                      {task.title}
                    </span>
                  </div>
                </td>
                <td className="py-2.5 px-4 w-32">
                  <Badge
                    variant="outline"
                    className={cn(
                      "px-2 py-0.5 text-[10px] uppercase font-bold border-transparent",
                      statusConfig[task.status].color,
                    )}
                  >
                    {statusConfig[task.status].label}
                  </Badge>
                </td>
                <td className="py-2.5 px-4 w-32">
                  {task.priority !== "NONE" ? (
                    <Badge
                      variant="outline"
                      className={cn(
                        "px-1.5 py-0.5 text-[10px] gap-1 border-transparent",
                        priorityConfig[task.priority].color,
                      )}
                    >
                      <span className="font-bold">
                        {priorityConfig[task.priority].icon}
                      </span>{" "}
                      {priorityConfig[task.priority].label}
                    </Badge>
                  ) : (
                    <span className="text-gray-400 text-xs">-</span>
                  )}
                </td>
                <td className="py-2.5 px-4 w-32">
                  {task.dueDate ? (
                    <div className="flex items-center gap-1.5 text-xs text-gray-500">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(task.dueDate).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                      })}
                    </div>
                  ) : (
                    <span className="text-gray-400 text-xs">-</span>
                  )}
                </td>
                <td className="py-2.5 px-4 w-40">
                  {task.sectionId ? (
                    <span className="text-xs font-medium text-gray-600 bg-gray-100 px-2 py-1 rounded-md">
                      {sectionsMap.get(task.sectionId) || "Unknown"}
                    </span>
                  ) : (
                    <span className="text-gray-400 text-xs">-</span>
                  )}
                </td>
                <td className="py-2.5 px-4 w-32">
                  {task.assigneeId ? (
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-[10px] font-bold ring-2 ring-white">
                        O
                      </div>
                    </div>
                  ) : (
                    <div className="w-6 h-6 rounded-full border border-dashed border-gray-300 flex items-center justify-center text-gray-400 bg-gray-50"></div>
                  )}
                </td>
              </tr>
            ))}
            {tasks.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="py-8 text-center text-sm text-gray-500"
                >
                  No tasks to display in this view.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
