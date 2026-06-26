import React, { useState } from "react";
import { useTasks } from "../../contexts/TaskContext";
import { Task } from "../../types";
import {
  CheckCircle2,
  Clock,
  Calendar,
  AlertCircle,
  ChevronDown,
  ChevronRight,
  GripVertical,
  MoreHorizontal,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { cn } from "../../lib/utils";
import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult,
} from "react-beautiful-dnd";

interface Props {
  searchQuery: string;
}

interface TaskGroup {
  id: string;
  label: string;
  icon: any;
  color: string;
  tasks: Task[];
  isExpanded: boolean;
}

export function MyTasks({ searchQuery }: Props) {
  const { tasks } = useTasks();
  const currentUserId = "usr-1";

  const myTasks = tasks.filter(
    (t) => t.assigneeId === currentUserId && !t.isArchived,
  );

  // Basic grouping
  const overdue = myTasks.filter(
    (t) =>
      t.dueDate && new Date(t.dueDate) < new Date() && t.status !== "COMPLETED",
  );
  const today = myTasks.filter(
    (t) => t.status !== "COMPLETED" && !overdue.includes(t),
  ); // Simplification
  const upcoming = myTasks.filter(
    (t) =>
      t.dueDate && new Date(t.dueDate) > new Date() && t.status !== "COMPLETED",
  );
  const completed = myTasks.filter((t) => t.status === "COMPLETED");

  const [groups, setGroups] = useState<TaskGroup[]>([
    {
      id: "overdue",
      label: "Overdue",
      icon: AlertCircle,
      color: "text-red-500",
      tasks: overdue,
      isExpanded: true,
    },
    {
      id: "today",
      label: "Today",
      icon: CheckCircle2,
      color: "text-emerald-500",
      tasks: today,
      isExpanded: true,
    },
    {
      id: "upcoming",
      label: "Upcoming",
      icon: Calendar,
      color: "text-blue-500",
      tasks: upcoming,
      isExpanded: true,
    },
    {
      id: "completed",
      label: "Completed",
      icon: CheckCircle2,
      color: "text-gray-400",
      tasks: completed,
      isExpanded: false,
    },
  ]);

  const toggleGroup = (id: string) => {
    setGroups(
      groups.map((g) =>
        g.id === id ? { ...g, isExpanded: !g.isExpanded } : g,
      ),
    );
  };

  const handleDragEnd = (result: DropResult) => {
    // Basic drag and drop reordering inside the same group
    if (!result.destination) return;

    // In a real app, we would update the backend
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900">My Tasks</h2>
          <p className="text-sm text-gray-500 mt-1">
            Organize and prioritize your personal work.
          </p>
        </div>
      </div>

      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="space-y-6">
          {groups.map((group) => {
            if (group.tasks.length === 0 && group.id !== "today") return null;

            return (
              <div
                key={group.id}
                className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden"
              >
                <div
                  className="px-4 py-3 border-b border-gray-100 flex items-center justify-between bg-gray-50/50 cursor-pointer hover:bg-gray-100/50 transition-colors"
                  onClick={() => toggleGroup(group.id)}
                >
                  <div className="flex items-center gap-2">
                    <button className="text-gray-400 hover:text-gray-600">
                      {group.isExpanded ? (
                        <ChevronDown className="w-4 h-4" />
                      ) : (
                        <ChevronRight className="w-4 h-4" />
                      )}
                    </button>
                    <group.icon className={cn("w-4 h-4", group.color)} />
                    <h3 className="font-semibold text-gray-900">
                      {group.label}
                    </h3>
                    <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-gray-200 text-gray-600">
                      {group.tasks.length}
                    </span>
                  </div>
                </div>

                {group.isExpanded && (
                  <Droppable droppableId={group.id}>
                    {(provided) => (
                      <div
                        {...provided.droppableProps}
                        ref={provided.innerRef}
                        className="divide-y divide-gray-100 min-h-[50px]"
                      >
                        {group.tasks.map((task, index) => {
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
                                    "flex items-center gap-3 p-3 hover:bg-gray-50 transition-colors group/task bg-white",
                                    snapshot.isDragging &&
                                      "shadow-lg ring-1 ring-primary-500 rounded-lg relative z-50",
                                  )}
                                >
                                  <div
                                    {...provided.dragHandleProps}
                                    className="text-gray-300 opacity-0 group-hover/task:opacity-100 cursor-grab active:cursor-grabbing px-1"
                                  >
                                    <GripVertical className="w-4 h-4" />
                                  </div>
                                  <button
                                    className={cn(
                                      "shrink-0 w-5 h-5 rounded-full border flex items-center justify-center transition-colors",
                                      task.status === "COMPLETED"
                                        ? "bg-emerald-500 border-emerald-500 text-white"
                                        : "border-gray-300 text-transparent hover:border-emerald-500 hover:text-emerald-500",
                                    )}
                                  >
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                  </button>
                                  <div className="flex-1 min-w-0">
                                    <p
                                      className={cn(
                                        "text-sm font-medium text-gray-900 truncate",
                                        task.status === "COMPLETED" &&
                                          "line-through text-gray-500",
                                      )}
                                    >
                                      {task.title}
                                    </p>
                                  </div>
                                  <div className="flex items-center gap-4 opacity-0 group-hover/task:opacity-100 transition-opacity">
                                    {task.dueDate && (
                                      <span
                                        className={cn(
                                          "text-xs flex items-center gap-1",
                                          group.id === "overdue"
                                            ? "text-red-600 font-medium"
                                            : "text-gray-500",
                                        )}
                                      >
                                        <Calendar className="w-3.5 h-3.5" />
                                        {new Date(
                                          task.dueDate,
                                        ).toLocaleDateString()}
                                      </span>
                                    )}
                                    <span
                                      className={cn(
                                        "text-[10px] font-semibold tracking-wide uppercase px-2 py-0.5 rounded",
                                        task.priority === "CRITICAL" ||
                                          task.priority === "HIGH"
                                          ? "bg-red-50 text-red-600"
                                          : task.priority === "MEDIUM"
                                            ? "bg-orange-50 text-orange-600"
                                            : "bg-gray-100 text-gray-600",
                                      )}
                                    >
                                      {task.priority}
                                    </span>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-7 w-7"
                                    >
                                      <MoreHorizontal className="w-4 h-4" />
                                    </Button>
                                  </div>
                                </div>
                              )}
                            </DraggableAny>
                          );
                        })}
                        {provided.placeholder}
                        {group.tasks.length === 0 && group.id === "today" && (
                          <div className="p-8 text-center text-gray-500 text-sm bg-gray-50/50">
                            No tasks scheduled for today.
                          </div>
                        )}
                      </div>
                    )}
                  </Droppable>
                )}
              </div>
            );
          })}
        </div>
      </DragDropContext>
    </div>
  );
}
