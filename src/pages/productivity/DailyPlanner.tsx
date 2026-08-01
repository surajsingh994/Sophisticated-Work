import React, { useState } from "react";
import {
  Clock,
  GripVertical,
  Plus,
  CheckCircle2,
  MoreHorizontal,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { cn } from "../../lib/utils";
import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult,
} from "@hello-pangea/dnd";
import { useTasks } from "../../contexts/TaskContext";
import { useAuth } from "../../contexts/AuthContext";
import type { Task } from "../../types";

interface TimeBlock {
  id: string;
  hour: number;
  tasks: Task[];
}

export function DailyPlanner() {
  const { tasks, updateTask } = useTasks();
  const { user } = useAuth();
  const currentUserId = user?.id || "";

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const todayTasks = tasks.filter(
    (t) =>
      t.assigneeId === currentUserId &&
      !t.isArchived &&
      t.status !== "DELETED" &&
      t.status !== "COMPLETED"
  );

  const blocks: TimeBlock[] = Array.from({ length: 9 }).map((_, i) => {
    const hour = i + 9;
    const hourTasks = todayTasks.filter(t => {
      if (!t.plannedDate) return false;
      const pd = new Date(t.plannedDate);
      return pd.getDate() === today.getDate() && pd.getHours() === hour;
    });
    return {
      id: `block-${hour}`,
      hour,
      tasks: hourTasks,
    };
  });

  const unplannedTasks = todayTasks.filter(
    (t) => !blocks.some((b) => b.tasks.some((bt) => bt.id === t.id))
  );

  const handleDragEnd = async (result: DropResult) => {
    if (!result.destination) return;
    
    const sourceId = result.source.droppableId;
    const destId = result.destination.droppableId;
    
    let taskToMove: Task | undefined;
    
    if (sourceId === "unplanned") {
      taskToMove = unplannedTasks[result.source.index];
    } else {
      const sourceBlock = blocks.find(b => b.id === sourceId);
      taskToMove = sourceBlock?.tasks[result.source.index];
    }
    
    if (!taskToMove) return;
    
    if (destId === "unplanned") {
      await updateTask(taskToMove.id, { plannedDate: undefined });
    } else {
      const destBlock = blocks.find(b => b.id === destId);
      if (destBlock) {
        const plannedDate = new Date();
        plannedDate.setHours(destBlock.hour, 0, 0, 0);
        await updateTask(taskToMove.id, { plannedDate: plannedDate.toISOString() });
      }
    }
  };

  const formatHour = (hour: number) => {
    const ampm = hour >= 12 ? "PM" : "AM";
    const h = hour > 12 ? hour - 12 : hour;
    return `${h}:00 ${ampm}`;
  };

  return (
    <div className="max-w-6xl mx-auto h-[calc(100vh-14rem)] flex flex-col">
      <div className="flex items-center justify-between mb-6 flex-none">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-gray-50">Daily Planner</h2>
          <p className="text-sm text-gray-500 mt-1">
            Plan your day and block time for deep work.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            className="text-gray-600 dark:text-gray-400 bg-white dark:bg-gray-900 shadow-sm"
          >
            Auto-Schedule
          </Button>
          <Button className="bg-primary-600 hover:bg-primary-700 text-white shadow-sm">
            Save Plan
          </Button>
        </div>
      </div>

      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="flex-1 min-h-0 flex gap-6">
          {/* Unplanned Tasks */}
          <div className="w-80 flex flex-col bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100 bg-gray-50 dark:bg-gray-800/50">
              <h3 className="font-semibold text-gray-900 dark:text-gray-50 flex items-center justify-between">
                To Plan
                <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-gray-200 text-gray-600 dark:text-gray-400">
                  {unplannedTasks.length}
                </span>
              </h3>
            </div>
            <Droppable droppableId="unplanned">
              {(provided) => (
                <div
                  {...provided.droppableProps}
                  ref={provided.innerRef}
                  className="flex-1 overflow-y-auto p-3 space-y-2"
                >
                  {unplannedTasks.map((task, index) => {
                    const DraggableAny = Draggable as any;
                    return (
                      <DraggableAny
                        key={task.id}
                        draggableId={task.id}
                        index={index}
                      >
                        {(provided: any, snapshot: any) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            className={cn(
                              "bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-3 shadow-sm hover:border-primary-300 transition-colors group",
                              snapshot.isDragging &&
                                "shadow-lg ring-2 ring-primary-500 relative z-50",
                            )}
                          >
                            <div className="flex items-start gap-2">
                              <div
                                {...provided.dragHandleProps}
                                className="mt-0.5 text-gray-300 cursor-grab active:cursor-grabbing hover:text-gray-500 transition-colors"
                              >
                                <GripVertical className="w-4 h-4" />
                              </div>
                              <div>
                                <p className="text-sm font-medium text-gray-900 dark:text-gray-50">
                                  {task.title}
                                </p>
                                <div className="flex items-center gap-2 mt-2">
                                  <span className="text-xs text-gray-500 bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    30m
                                  </span>
                                  <span
                                    className={cn(
                                      "text-[10px] font-semibold tracking-wide uppercase px-1.5 py-0.5 rounded",
                                      task.priority === "CRITICAL" ||
                                        task.priority === "HIGH"
                                        ? "bg-red-50 text-red-600"
                                        : task.priority === "MEDIUM"
                                          ? "bg-orange-50 text-orange-600"
                                          : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400",
                                    )}
                                  >
                                    {task.priority}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </DraggableAny>
                    );
                  })}
                  {provided.placeholder}
                  {unplannedTasks.length === 0 && (
                    <div className="text-center p-8 text-gray-500 text-sm">
                      All tasks planned!
                    </div>
                  )}
                </div>
              )}
            </Droppable>
          </div>

          {/* Timeline */}
          <div className="flex-1 flex flex-col bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
            <div className="flex-1 overflow-y-auto">
              <div className="p-6 space-y-4">
                {blocks.map((block) => (
                  <div key={block.id} className="flex gap-4 min-h-[60px]">
                    <div className="w-20 text-right pt-2 shrink-0">
                      <span className="text-sm font-medium text-gray-500">
                        {formatHour(block.hour)}
                      </span>
                    </div>
                    <Droppable droppableId={block.id}>
                      {(provided, snapshot) => (
                        <div
                          {...provided.droppableProps}
                          ref={provided.innerRef}
                          className={cn(
                            "flex-1 border-t border-dashed border-gray-200 dark:border-gray-700 pt-2 pb-4 space-y-2",
                            snapshot.isDraggingOver &&
                              "bg-primary-50/30 rounded-lg border-transparent",
                          )}
                        >
                          {block.tasks.map((task, index) => {
                            const DraggableAny = Draggable as any;
                            return (
                              <DraggableAny
                                key={task.id}
                                draggableId={task.id}
                                index={index}
                              >
                                {(provided: any, snapshot: any) => (
                                  <div
                                    ref={provided.innerRef}
                                    {...provided.draggableProps}
                                    className={cn(
                                      "bg-white dark:bg-gray-900 border-l-4 border-l-primary-500 border border-gray-200 dark:border-gray-700 rounded shadow-sm p-3 flex items-start justify-between group",
                                      snapshot.isDragging &&
                                        "shadow-lg ring-1 ring-primary-500 relative z-50",
                                    )}
                                  >
                                    <div className="flex items-start gap-3">
                                      <div
                                        {...provided.dragHandleProps}
                                        className="mt-0.5 text-gray-300 cursor-grab active:cursor-grabbing hover:text-gray-500 transition-colors"
                                      >
                                        <GripVertical className="w-4 h-4" />
                                      </div>
                                      <button className="mt-0.5 shrink-0 w-4 h-4 rounded border border-gray-300 dark:border-gray-600 flex items-center justify-center text-transparent hover:border-emerald-500 hover:text-emerald-500 transition-colors">
                                        <CheckCircle2 className="w-3 h-3" />
                                      </button>
                                      <div>
                                        <p className="text-sm font-medium text-gray-900 dark:text-gray-50 leading-tight">
                                          {task.title}
                                        </p>
                                        <p className="text-xs text-gray-500 mt-1">
                                          30m estimate
                                        </p>
                                      </div>
                                    </div>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="opacity-0 group-hover:opacity-100 h-6 w-6"
                                    >
                                      <MoreHorizontal className="w-4 h-4 text-gray-400" />
                                    </Button>
                                  </div>
                                )}
                              </DraggableAny>
                            );
                          })}
                          {provided.placeholder}
                        </div>
                      )}
                    </Droppable>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </DragDropContext>
    </div>
  );
}
