import React, { useMemo } from "react";
import { Project, Task, TaskSection, TaskStatus } from "../../types";
import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult,
} from "@hello-pangea/dnd";
import { TaskCard } from "./TaskCard";
import { useTasks } from "../../contexts/TaskContext";
import { Plus, MoreHorizontal } from "lucide-react";
import { Button } from "../ui/button";
import { cn } from "../../lib/utils";

interface TaskBoardProps {
  tasks: Task[];
  sections: TaskSection[];
  project: Project;
  onSelectTask: (id: string) => void;
}

const COLUMNS: { id: TaskStatus; title: string; color: string }[] = [
  { id: "TODO", title: "To Do", color: "bg-gray-100 text-gray-700" },
  {
    id: "IN_PROGRESS",
    title: "In Progress",
    color: "bg-blue-100 text-blue-700",
  },
  {
    id: "IN_REVIEW",
    title: "In Review",
    color: "bg-purple-100 text-purple-700",
  },
  { id: "WAITING", title: "Waiting", color: "bg-amber-100 text-amber-700" },
  { id: "BLOCKED", title: "Blocked", color: "bg-red-100 text-red-700" },
  {
    id: "COMPLETED",
    title: "Completed",
    color: "bg-emerald-100 text-emerald-700",
  },
];

export function TaskBoard({
  tasks,
  sections,
  project,
  onSelectTask,
}: TaskBoardProps) {
  const { updateTask } = useTasks();

  const tasksByStatus = useMemo(() => {
    const map = new Map<TaskStatus, Task[]>();
    COLUMNS.forEach((col) => map.set(col.id, []));
    tasks.forEach((task) => {
      if (map.has(task.status)) {
        map.get(task.status)!.push(task);
      }
    });
    // Optional: Sort tasks within status if needed
    return map;
  }, [tasks]);

  const onDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    )
      return;

    const newStatus = destination.droppableId as TaskStatus;
    updateTask(draggableId, {
      status: newStatus,
      completedAt:
        newStatus === "COMPLETED" ? new Date().toISOString() : undefined,
    });
  };

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="flex-1 overflow-x-auto overflow-y-hidden pb-4 scrollbar-hide">
          <div className="flex gap-6 h-full min-w-max px-2">
            {COLUMNS.map((column) => {
              const columnTasks = tasksByStatus.get(column.id) || [];

              return (
                <div
                  key={column.id}
                  className="w-80 flex flex-col max-h-full bg-gray-50/50 rounded-xl border border-gray-200"
                >
                  {/* Column Header */}
                  <div className="flex items-center justify-between p-3 border-b border-gray-200 bg-gray-50/80 rounded-t-xl">
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-sm text-gray-900">
                        {column.title}
                      </h3>
                      <span className="px-2 py-0.5 rounded-full bg-gray-200 text-gray-600 text-[10px] font-bold">
                        {columnTasks.length}
                      </span>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-gray-400 hover:text-gray-900"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>

                  {/* Droppable Area */}
                  <Droppable droppableId={column.id}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={cn(
                          "flex-1 overflow-y-auto p-3 flex flex-col gap-3 min-h-[150px]",
                          snapshot.isDraggingOver ? "bg-primary-50/30" : "",
                        )}
                      >
                        {columnTasks.map((task, index) => {
                          const DraggableAny = Draggable as any;
                          return (
                            <DraggableAny
                              key={task.id}
                              draggableId={task.id}
                              index={index}
                            >
                              {(provided, snapshot) => (
                                <div
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  {...provided.dragHandleProps}
                                  style={{
                                    ...provided.draggableProps.style,
                                    opacity: snapshot.isDragging ? 0.8 : 1,
                                  }}
                                >
                                  <TaskCard
                                    task={task}
                                    project={project}
                                    onClick={() => onSelectTask(task.id)}
                                  />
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
              );
            })}
          </div>
        </div>
      </DragDropContext>
    </div>
  );
}
