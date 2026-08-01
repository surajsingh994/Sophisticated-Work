import React from "react";
import type { Project, Task } from "../../types";
import { format, addDays, subDays, isSameDay } from "date-fns";
import { cn } from "../../lib/utils";
import { Calendar } from "lucide-react";

interface TaskTimelineProps {
  tasks: Task[];
  project: Project;
  onSelectTask: (id: string) => void;
}

export function TaskTimeline({
  tasks,
  project,
  onSelectTask,
}: TaskTimelineProps) {
  const today = new Date();
  const startDate = subDays(today, 14); // 2 weeks ago
  const endDate = addDays(today, 28); // 4 weeks ahead

  const days = [];
  let d = startDate;
  while (d <= endDate) {
    days.push(d);
    d = addDays(d, 1);
  }

  const tasksWithDates = tasks
    .filter((t) => t.dueDate)
    .sort(
      (a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime(),
    );
  const tasksWithoutDates = tasks.filter((t) => !t.dueDate);

  return (
    <div className="h-full flex flex-col bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/80">
        <h3 className="font-bold text-gray-900 dark:text-gray-50 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-gray-400" />
          Project Timeline
        </h3>
        <div className="text-xs text-gray-500 font-medium bg-white dark:bg-gray-900 px-3 py-1.5 rounded-md shadow-sm border border-gray-200 dark:border-gray-700">
          Viewing 6 Weeks
        </div>
      </div>

      {/* Timeline Grid */}
      <div className="flex-1 overflow-auto flex">
        {/* Task List (Left sidebar) */}
        <div className="w-64 flex-none border-r border-gray-200 dark:border-gray-700 flex flex-col">
          <div className="h-12 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 flex items-center px-4">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              Task
            </span>
          </div>
          <div className="flex-1 overflow-y-auto">
            {tasksWithDates.map((task) => (
              <div
                key={task.id}
                className="h-12 border-b border-gray-100 flex items-center px-4 hover:bg-gray-50 dark:bg-gray-800 cursor-pointer"
                onClick={() => onSelectTask(task.id)}
              >
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300 truncate">
                  {task.title}
                </span>
              </div>
            ))}
            {tasksWithoutDates.length > 0 && (
              <div className="h-12 flex items-center px-4 text-xs font-medium text-gray-400 bg-gray-50 dark:bg-gray-800/30">
                + {tasksWithoutDates.length} tasks without dates
              </div>
            )}
          </div>
        </div>

        {/* Gantt Chart Area */}
        <div className="flex-1 overflow-x-auto flex flex-col">
          {/* Days Header */}
          <div className="flex-none h-12 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 flex min-w-max">
            {days.map((day) => (
              <div
                key={day.toISOString()}
                className={cn(
                  "w-12 h-full flex flex-col items-center justify-center border-r border-gray-200 dark:border-gray-700 shrink-0",
                  isSameDay(day, today) ? "bg-blue-50/50" : "",
                )}
              >
                <span className="text-[9px] font-bold text-gray-400 uppercase">
                  {format(day, "E")}
                </span>
                <span
                  className={cn(
                    "text-[11px] font-semibold",
                    isSameDay(day, today)
                      ? "text-primary-600"
                      : "text-gray-600 dark:text-gray-400",
                  )}
                >
                  {format(day, "d")}
                </span>
              </div>
            ))}
          </div>

          {/* Timeline Rows */}
          <div className="flex-1 overflow-y-auto min-w-max relative">
            {tasksWithDates.map((task, i) => {
              const due = new Date(task.dueDate!);

              // Calculate horizontal position
              // Since start date isn't defined, we'll draw a 3-day bar ending on the due date.
              const barDurationDays = 3;

              const daysFromStart = Math.floor(
                (due.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24),
              );
              const leftOffset = Math.max(
                0,
                (daysFromStart - barDurationDays + 1) * 48,
              ); // 48px per day
              const width = barDurationDays * 48;

              return (
                <div
                  key={task.id}
                  className="h-12 border-b border-gray-100 relative group"
                  onClick={() => onSelectTask(task.id)}
                >
                  {/* Grid lines */}
                  <div className="absolute inset-0 flex pointer-events-none">
                    {days.map((day) => (
                      <div
                        key={day.toISOString()}
                        className={cn(
                          "w-12 h-full border-r border-gray-100",
                          isSameDay(day, today) ? "bg-blue-50/20" : "",
                        )}
                      />
                    ))}
                  </div>

                  {/* Task Bar */}
                  {daysFromStart >= 0 && (
                    <div
                      className={cn(
                        "absolute top-2.5 h-7 rounded-md px-2 flex items-center shadow-sm cursor-pointer transition-colors border",
                        task.status === "COMPLETED"
                          ? "bg-emerald-100 border-emerald-200 text-emerald-700"
                          : "bg-primary-100 border-primary-200 text-primary-700 hover:bg-primary-200",
                      )}
                      style={{ left: `${leftOffset}px`, width: `${width}px` }}
                    >
                      <span className="text-[10px] font-bold truncate">
                        {task.title}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Today indicator line */}
            <div
              className="absolute top-0 bottom-0 border-l-2 border-primary-500 z-10 pointer-events-none"
              style={{
                left: `${Math.floor((today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) * 48 + 24}px`,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
