import React, { useState, useMemo } from "react";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import type { Task, TaskSection, Project } from "../../types";
import { TaskRow } from "./TaskRow";
import { ChevronDown, ChevronRight, Plus, MoreHorizontal, GripVertical } from "lucide-react";
import { Button } from "../ui/button";
import { SectionModal } from "./SectionModal";
import { useTasks } from "../../contexts/TaskContext";
import { usePreferences } from "../../contexts/PreferenceContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { cn } from "../../lib/utils";
import { AnimatePresence } from "motion/react";

const DraggableAny = Draggable as any;

interface TaskListProps {
  tasks: Task[];
  onCreateTaskInSection?: (sectionId: string) => void;
  sections: TaskSection[];
  project: Project;
  onSelectTask: (id: string) => void;
  selectedTaskId: string | null;
}

export function TaskList({
  tasks,
  sections,
  project,
  onSelectTask,
  selectedTaskId,
  onCreateTaskInSection,
}: TaskListProps) {
  const { addSection, deleteSection, updateSection, updateTask } = useTasks();
  const { preferences, updatePreferences } = usePreferences();
  
  const [sectionModalState, setSectionModalState] = useState<{isOpen: boolean; mode: "create"|"edit"; initialData?: any; sectionId?: string}>({ isOpen: false, mode: "create" });
  
  const collapsedKey = `project_${project.id}_collapsedSections`;
  const [collapsedSections, setCollapsedSections] = useState<Set<string>>(
    new Set(preferences?.layout?.[collapsedKey] || ["completed"])
  );

  const toggleSection = (id: string) => {
    const next = new Set(collapsedSections);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setCollapsedSections(next);
    if (updatePreferences) {
      updatePreferences({ layout: { ...preferences?.layout, [collapsedKey]: Array.from(next) } });
    }
  };

  const handleCreateSection = () => setSectionModalState({ isOpen: true, mode: "create" });
  
  const customSections = useMemo(() => sections.filter(s => s.projectId === project.id && !s.isSystem && s.id !== "todo" && s.id !== "in_progress" && s.id !== "completed"), [sections, project.id]);

  const allSectionsRaw = useMemo(() => [
    { id: "todo", name: "To Do", isSystem: true, projectId: project.id, order: 0 },
    { id: "in_progress", name: "In Progress", isSystem: true, projectId: project.id, order: 1 },
    ...customSections.map((s, i) => ({ id: s.id, name: s.name, isSystem: false, projectId: project.id, order: 2 + i })),
    { id: "completed", name: "Completed", isSystem: true, projectId: project.id, order: 998 },
  ], [customSections, project.id]);

  const savedOrder = preferences?.layout?.[`project_${project.id}_sectionOrder`] || [];
  
  const orderedSections = useMemo(() => {
    const ordered = savedOrder.map((id: string) => allSectionsRaw.find((s: any) => s.id === id)).filter(Boolean) as typeof allSectionsRaw;
    const remaining = allSectionsRaw.filter(s => !savedOrder.includes(s.id));
    return [...ordered, ...remaining];
  }, [allSectionsRaw, savedOrder]);

  const getTaskSectionId = (task: Task) => {
    if (task.status === "COMPLETED") return "completed";
    if (task.status === "IN_PROGRESS" && (!task.sectionId || !allSectionsRaw.find(c => c.id === task.sectionId) || task.sectionId === "todo" || task.sectionId === "completed")) return "in_progress";
    
    if (task.sectionId && allSectionsRaw.find(c => c.id === task.sectionId)) { 
       return task.sectionId;
    }
    
    if (task.status === "TODO") return "todo";
    
    return "todo"; // default placement
  };

  const tasksBySection = useMemo(() => {
    const map = new Map<string, Task[]>();
    orderedSections.forEach(s => map.set(s.id, []));
    
    tasks.forEach(t => {
      const sId = getTaskSectionId(t);
      if (!map.has(sId)) map.set("todo", []);
      map.get(map.has(sId) ? sId : "todo")!.push(t);
    });
    
    orderedSections.forEach(s => {
      map.get(s.id)!.sort((a, b) => (a.position || 0) - (b.position || 0));
    });
    
    return map;
  }, [tasks, orderedSections]);

  const handleDragEnd = async (result: DropResult) => {
    const { source, destination, type } = result;
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    if (type === "section") {
      const newSections = Array.from(orderedSections);
      const [removed] = newSections.splice(source.index, 1);
      newSections.splice(destination.index, 0, removed);
      
      await updatePreferences({ 
        layout: { 
          ...(preferences?.layout || {}), 
          [`project_${project.id}_sectionOrder`]: newSections.map(s => s.id) 
        } 
      });
      return;
    }

    const sourceTasks = Array.from(tasksBySection.get(source.droppableId) || []);
    const destTasks = source.droppableId === destination.droppableId 
      ? sourceTasks 
      : Array.from(tasksBySection.get(destination.droppableId) || []);

    const [movedTask] = sourceTasks.splice(source.index, 1);
    
    let updates: Partial<Task> = {};
    if (source.droppableId !== destination.droppableId) {
      if (destination.droppableId === "completed") {
        updates.status = "COMPLETED";
      } else if (destination.droppableId === "todo") {
        updates.status = "TODO";
        updates.sectionId = "";
      } else if (destination.droppableId === "in_progress") {
        updates.status = "IN_PROGRESS";
        updates.sectionId = "";
      } else {
        if (movedTask.status === "COMPLETED") updates.status = "TODO";
        updates.sectionId = destination.droppableId;
      }
      
      if (updates.status) movedTask.status = updates.status as any;
      if (updates.sectionId !== undefined) movedTask.sectionId = updates.sectionId;
    }

    destTasks.splice(destination.index, 0, movedTask);

    destTasks.forEach((task, index) => {
      task.position = index * 1024;
      if (task.id === movedTask.id) {
         updates.position = task.position;
      } else if (source.droppableId === destination.droppableId || task.id !== movedTask.id) {
         updateTask(task.id, { position: task.position });
      }
    });

    await updateTask(movedTask.id, updates);
  };

  return (
    <div className="w-full">
      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="board" type="section" direction="vertical">
          {(boardProvided) => (
            <div {...boardProvided.droppableProps} ref={boardProvided.innerRef}>
              {orderedSections.map((section, index) => {
                const isCollapsed = collapsedSections.has(section.id);
                const sectionTasks = tasksBySection.get(section.id) || [];
                const isDraggable = !section.isSystem && section.id !== "todo" && section.id !== "completed";
                
                return (
                  <DraggableAny key={section.id} draggableId={section.id} index={index} isDragDisabled={!isDraggable}>
                    {(sectionProvided: any, sectionSnapshot: any) => (
                      <div 
                        ref={sectionProvided.innerRef}
                        {...sectionProvided.draggableProps}
                        className={cn(
                          "mb-8 last:mb-0 transition-all duration-300 rounded-xl",
                          sectionSnapshot.isDragging && "scale-[1.02] shadow-2xl opacity-95 ring-1 ring-primary-500 z-50 bg-white dark:bg-gray-900"
                        )}
                        style={{...sectionProvided.draggableProps.style}}
                      >
                        <div className="flex items-center group mb-3 px-2">
                          <div {...(isDraggable ? sectionProvided.dragHandleProps : {})} className={cn("mr-2 text-gray-400 hover:text-gray-600", isDraggable ? "opacity-0 group-hover:opacity-100 cursor-grab active:cursor-grabbing" : "opacity-0 pointer-events-none")}>
                            <GripVertical className="w-4 h-4" />
                          </div>
                          <button
                            onClick={() => toggleSection(section.id)}
                            className="flex items-center gap-2 text-sm font-bold text-gray-900 dark:text-gray-50 hover:text-primary-600 transition-colors"
                          >
                            {isCollapsed ? (
                              <ChevronRight className="w-4 h-4 text-gray-400" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-gray-400" />
                            )}
                            {section.name}
                            <span className="text-gray-400 font-medium ml-1 text-xs">
                              {sectionTasks.length}
                            </span>
                          </button>
                          <div className="ml-4 flex-1 h-px bg-gray-200 dark:bg-gray-700"></div>
                          
                          <div className="flex items-center gap-1 ml-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            {!section.isSystem && (
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" className="h-6 w-6 p-0 text-gray-400 hover:text-gray-900 dark:text-gray-50">
                                    <MoreHorizontal className="w-3.5 h-3.5" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem onClick={() => setSectionModalState({ isOpen: true, mode: "edit", sectionId: section.id, initialData: { name: section.name }})}>
                                    Rename Section
                                  </DropdownMenuItem>
                                  <DropdownMenuItem className="text-red-600" onClick={() => deleteSection(section.id)}>
                                    Delete Section
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            )}
                          </div>
                        </div>

                        {!isCollapsed && (
                          <Droppable droppableId={section.id}>
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.droppableProps}
                                className={cn(
                                  "min-h-[40px] rounded-lg transition-colors border border-transparent",
                                  snapshot.isDraggingOver && "bg-gray-50 dark:bg-gray-800/50 border-gray-200 dark:border-gray-700 border-dashed"
                                )}
                              >
                                {sectionTasks.map((task, idx) => (
                                  <DraggableAny key={task.id} draggableId={task.id} index={idx}>
                                    {(taskProvided: any, taskSnapshot: any) => (
                                      <div
                                        ref={taskProvided.innerRef}
                                        {...taskProvided.draggableProps}
                                        {...taskProvided.dragHandleProps}
                                        style={{...taskProvided.draggableProps.style}}
                                        className={cn(
                                          "mb-1",
                                          taskSnapshot.isDragging && "z-50 shadow-xl opacity-90"
                                        )}
                                      >
                                        <TaskRow context="project"
                                          task={task}
                                          project={project}
                                          isSelected={selectedTaskId === task.id}
                                          onClick={() => onSelectTask(task.id)}
                                        />
                                      </div>
                                    )}
                                  </DraggableAny>
                                ))}
                                {provided.placeholder}
                                {sectionTasks.length === 0 && !snapshot.isDraggingOver && (
                                  <div className="py-4 text-center text-sm text-gray-400 border border-dashed border-gray-200 dark:border-gray-700 rounded-lg flex flex-col items-center justify-center gap-2">
                                    <span>No tasks in this section.</span>
                                    {onCreateTaskInSection && section.id !== 'completed' && (
                                      <Button variant="ghost" size="sm" onClick={() => onCreateTaskInSection(section.id)} className="h-7 text-xs text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300">
                                        <Plus className="w-3 h-3 mr-1" /> Add Task
                                      </Button>
                                    )}
                                  </div>
                                )}
                              </div>
                            )}
                          </Droppable>
                        )}
                      </div>
                    )}
                  </DraggableAny>
                );
              })}
              {boardProvided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>

      <div className="mt-8 flex justify-center">
        <Button variant="outline" onClick={handleCreateSection} className="border-dashed">
          <Plus className="w-4 h-4 mr-2" />
          Add Section
        </Button>
      </div>

      <SectionModal
        isOpen={sectionModalState.isOpen}
        onClose={() => setSectionModalState({ isOpen: false, mode: "create" })}
        title={sectionModalState.mode === "create" ? "Create Section" : "Edit Section"}
        initialData={sectionModalState.initialData}
        onSave={(data) => {
          if (sectionModalState.mode === "create") {
            addSection({ ...data, projectId: project.id, order: 0 });
          } else if (sectionModalState.sectionId) {
            updateSection(sectionModalState.sectionId, data);
          }
          setSectionModalState({ isOpen: false, mode: "create" });
        }}
      />
    </div>
  );
}
