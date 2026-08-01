import React, { useMemo } from "react";
import type { Project, Task, TaskSection } from "../../types";
import {
  DragDropContext,
  Droppable,
  Draggable,
} from "@hello-pangea/dnd";
import { TaskCard } from "./TaskCard";
import { useTasks } from "../../contexts/TaskContext";
import { Plus, GripHorizontal } from "lucide-react";
import { Button } from "../ui/button";
import { cn } from "../../lib/utils";
import { useTaskDragAndDrop } from "../../hooks/useTaskDragAndDrop";

const DraggableAny = Draggable as any;

interface TaskBoardProps {
  tasks: Task[];
  sections: TaskSection[];
  project: Project;
  onSelectTask: (id: string) => void;
}

export function TaskBoard({
  tasks,
  sections,
  project,
  onSelectTask,
}: TaskBoardProps) {
  const { updateTask, updateSection } = useTasks();

  const tasksBySectionRaw = new Map<string, Task[]>();
  sections.forEach((section) => {
    tasksBySectionRaw.set(section.id, []);
  });
  tasksBySectionRaw.set("unassigned", []);

  tasks.forEach((task) => {
    if (task.sectionId && tasksBySectionRaw.has(task.sectionId)) {
      tasksBySectionRaw.get(task.sectionId)!.push(task);
    } else {
      tasksBySectionRaw.get("unassigned")!.push(task);
    }
  });

  const tasksBySectionRecord: Record<string, Task[]> = {};
  for (const [key, val] of tasksBySectionRaw.entries()) {
    tasksBySectionRecord[key] = val.sort((a, b) => (a.position || 0) - (b.position || 0));
  }

  const { handleDragEnd } = useTaskDragAndDrop({
    tasksBySection: tasksBySectionRecord,
    allSections: sections,
    updateTask,
    updateSectionOrder: async (id, order) => { await updateSection(id, { order }); },
    sectionIdKey: "sectionId"
  });

  const renderColumn = (id: string, title: string, index: number, isDraggable: boolean) => {
    const columnTasks = tasksBySectionRecord[id] || [];
    
    if (id === "unassigned" && columnTasks.length === 0 && sections.length > 0) {
      return null;
    }

    const colContent = (
      <div className="w-80 flex flex-col max-h-full bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between p-3 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/80 rounded-t-xl group">
          <div className="flex items-center gap-2">
            {isDraggable && (
              <div className="opacity-0 group-hover:opacity-100 cursor-grab active:cursor-grabbing text-gray-400 hover:text-gray-600 drag-handle">
                <GripHorizontal className="w-4 h-4" />
              </div>
            )}
            <h3 className="font-bold text-sm text-gray-900 dark:text-gray-50">
              {title}
            </h3>
            <span className="px-2 py-0.5 rounded-full bg-gray-200 text-gray-600 dark:text-gray-400 text-[10px] font-bold">
              {columnTasks.length}
            </span>
          </div>
          <Button variant="ghost" size="icon" className="h-6 w-6 text-gray-400 hover:text-gray-900 dark:text-gray-50">
            <Plus className="w-4 h-4" />
          </Button>
        </div>
        
        <Droppable droppableId={id} type="task">
          {(provided, snapshot) => (
            <div
              ref={provided.innerRef}
              {...provided.droppableProps}
              className={cn(
                "flex-1 overflow-y-auto p-3 space-y-3 min-h-[150px] transition-colors",
                snapshot.isDraggingOver ? "bg-gray-100 dark:bg-gray-800/80" : ""
              )}
            >
              {columnTasks.map((task, tIndex) => (
                <DraggableAny key={task.id} draggableId={task.id} index={tIndex}>
                  {(dragProvided: any, dragSnapshot: any) => (
                    <div
                      ref={dragProvided.innerRef}
                      {...dragProvided.draggableProps}
                      {...dragProvided.dragHandleProps}
                      className={cn(
                        dragSnapshot.isDragging && "scale-[1.05] shadow-xl z-50 rounded-lg ring-1 ring-primary-500 opacity-90",
                      )}
                      style={{ ...dragProvided.draggableProps.style }}
                    >
                      <TaskCard
                        task={task}
                        project={project}
                        onClick={() => onSelectTask(task.id)}
                      />
                    </div>
                  )}
                </DraggableAny>
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </div>
    );

    if (isDraggable) {
      return (
        <DraggableAny key={id} draggableId={id} index={index}>
          {(provided: any, snapshot: any) => (
            <div
              ref={provided.innerRef}
              {...provided.draggableProps}
              className={cn(
                "h-full",
                snapshot.isDragging && "scale-[1.02] shadow-2xl z-50 opacity-95 ring-1 ring-[#067400] rounded-xl"
              )}
              style={{ ...provided.draggableProps.style }}
            >
              <div className="relative h-full">
                <div {...provided.dragHandleProps} className="absolute left-0 top-0 w-8 h-12 z-10 cursor-grab active:cursor-grabbing" />
                {colContent}
              </div>
            </div>
          )}
        </DraggableAny>
      );
    }
    
    return <React.Fragment key={id}>{colContent}</React.Fragment>;
  };

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="flex-1 overflow-x-auto overflow-y-hidden pb-4 scrollbar-hide">
          <Droppable droppableId="board" type="section" direction="horizontal">
             {(provided) => (
               <div 
                 className="flex gap-6 h-full min-w-max px-2"
                 {...provided.droppableProps} 
                 ref={provided.innerRef}
               >
                 {renderColumn("unassigned", "Unassigned", -1, false)}
                 {sections.map((section, index) => renderColumn(section.id, section.name, index, true))}
                 {provided.placeholder}

               </div>
             )}
          </Droppable>
        </div>
      </DragDropContext>
    </div>
  );
}
