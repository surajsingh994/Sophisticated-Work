import React, { useState } from "react";
import { Project, Task } from "../../types";
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  format,
  addDays,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "../ui/button";
import { cn } from "../../lib/utils";

interface TaskCalendarProps {
  tasks: Task[];
  project: Project;
  onSelectTask: (id: string) => void;
}

export function TaskCalendar({
  tasks,
  project,
  onSelectTask,
}: TaskCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const onNextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const onPrevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const onToday = () => setCurrentMonth(new Date());

  const renderHeader = () => {
    return (
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-4">
          <h2 className="text-xl font-bold text-gray-900">
            {format(currentMonth, "MMMM yyyy")}
          </h2>
          <div className="flex items-center bg-gray-100 rounded-md p-0.5">
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-gray-600 rounded-sm"
              onClick={onPrevMonth}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-3 text-xs font-semibold text-gray-700 bg-white shadow-sm rounded-sm"
              onClick={onToday}
            >
              Today
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-gray-600 rounded-sm"
              onClick={onNextMonth}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
        <div className="flex bg-gray-100 rounded-md p-1">
          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-3 text-xs font-semibold bg-white shadow-sm rounded-sm"
          >
            Month
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-3 text-xs font-semibold text-gray-500 hover:text-gray-900 rounded-sm"
          >
            Week
          </Button>
        </div>
      </div>
    );
  };

  const renderDays = () => {
    const dateFormat = "EEEE";
    const days = [];
    let startDate = startOfWeek(currentMonth);

    for (let i = 0; i < 7; i++) {
      days.push(
        <div
          key={i}
          className="text-center font-bold text-[11px] uppercase tracking-wider text-gray-400 py-2"
        >
          {format(addDays(startDate, i), dateFormat)}
        </div>,
      );
    }
    return (
      <div className="grid grid-cols-7 border-b border-gray-200">{days}</div>
    );
  };

  const renderCells = () => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const rows = [];
    let days = [];
    let day = startDate;
    let formattedDate = "";

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        formattedDate = format(day, "d");
        const cloneDay = day;

        // Find tasks for this day
        const dayTasks = tasks.filter(
          (t) => t.dueDate && isSameDay(new Date(t.dueDate), cloneDay),
        );

        days.push(
          <div
            key={day.toISOString()}
            className={cn(
              "min-h-[120px] p-2 border-r border-b border-gray-100 transition-colors",
              !isSameMonth(day, monthStart)
                ? "bg-gray-50/50 text-gray-300"
                : "bg-white text-gray-900",
              isSameDay(day, new Date()) ? "bg-blue-50/30" : "",
            )}
          >
            <div className="flex justify-between items-start">
              <span
                className={cn(
                  "text-xs font-semibold w-6 h-6 flex items-center justify-center rounded-full",
                  isSameDay(day, new Date()) ? "bg-primary-600 text-white" : "",
                )}
              >
                {formattedDate}
              </span>
            </div>
            <div className="mt-2 space-y-1 overflow-y-auto max-h-[80px] scrollbar-hide">
              {dayTasks.map((task) => (
                <div
                  key={task.id}
                  onClick={() => onSelectTask(task.id)}
                  className={cn(
                    "text-[10px] px-2 py-1 rounded truncate cursor-pointer transition-colors font-medium",
                    task.status === "COMPLETED"
                      ? "bg-emerald-50 text-emerald-700 line-through opacity-75"
                      : "bg-primary-50 text-primary-700 hover:bg-primary-100",
                  )}
                  title={task.title}
                >
                  {task.title}
                </div>
              ))}
            </div>
          </div>,
        );
        day = addDays(day, 1);
      }
      rows.push(
        <div key={day.toISOString()} className="grid grid-cols-7">
          {days}
        </div>,
      );
      days = [];
    }
    return (
      <div className="border-l border-t border-gray-100 rounded-lg overflow-hidden bg-white shadow-sm">
        {rows}
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col max-w-6xl mx-auto">
      {renderHeader()}
      <div className="flex-1 bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm flex flex-col p-4">
        {renderDays()}
        <div className="flex-1 overflow-y-auto">{renderCells()}</div>
      </div>
    </div>
  );
}
