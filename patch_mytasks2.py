import re

content = """import React, { useState, useMemo } from "react";
import { useTasks } from "../../contexts/TaskContext";
import { useProjects } from "../../contexts/ProjectContext";
import { useAuth } from "../../contexts/AuthContext";
import { useWorkspace } from "../../contexts/WorkspaceContext";
import { usePreferences } from "../../contexts/PreferenceContext";
import type { Task } from "../../types";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import { TaskRow } from "../../components/tasks/TaskRow";
import { TaskDetailsPanel } from "../../components/tasks/TaskDetailsPanel";
import { Button } from "../../components/ui/button";
import { Plus, ChevronDown, ChevronRight, MoreHorizontal, GripVertical, CheckCircle2 } from "lucide-react";
import { CreateTaskModal } from "../../components/tasks/CreateTaskModal";
import { SectionModal } from "../../components/tasks/SectionModal";
import { cn } from "../../lib/utils";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "../../components/ui/dropdown-menu";

const DraggableAny = Draggable as any;

export function MyTasks() {
  const { tasks, sections, updateTask, addSection, updateSection, deleteSection } = useTasks();
  const { projects } = useProjects();
  const { user } = useAuth();
  const { currentWorkspace } = useWorkspace();
  const { preferences, updatePreferences } = usePreferences();
  
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);
  
  const [sectionModalState, setSectionModalState] = useState<{ isOpen: boolean; mode: "create" | "edit"; sectionId?: string; initialData?: any }>({ isOpen: false, mode: "create" });

  const collapsedKey = "myTasksCollapsedSections";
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

  const myTasks = useMemo(() => {
    if (!user || !currentWorkspace) return [];
    
    return tasks.filter(t => {
      if (t.workspaceId !== currentWorkspace.id) return false;
      if (t.status === "DELETED" || t.isArchived || (t as any).archived) return false;
      
      const isAssignedToMe = t.assigneeId === user.id || ((t as any).assigneeIds && (t as any).assigneeIds.includes(user.id));
      if (isAssignedToMe) return true;
      
      const isUnassigned = !t.assigneeId && (!(t as any).assigneeIds || (t as any).assigneeIds.length === 0);
      if (isUnassigned && t.createdBy === user.id) return true;
      
      return false;
    });
  }, [tasks, user, currentWorkspace]);

  const customSections = useMemo(() => sections.filter(s => s.projectId === "personal"), [sections]);

  const allSectionsRaw = useMemo(() => [
    { id: "todo", name: "To Do", isSystem: true, projectId: "", order: 0 },
    { id: "in_progress", name: "In Progress", isSystem: true, projectId: "", order: 1 },
    ...customSections.map((s, i) => ({ id: s.id, name: s.name, isSystem: false, projectId: "", order: 2 + i })),
    { id: "completed", name: "Completed", isSystem: true, projectId: "", order: 998 },
  ], [customSections]);

  const savedOrder = preferences?.layout?.myTasks?.sectionOrder || [];
  
  const orderedSections = useMemo(() => {
    const ordered = savedOrder.map((id: string) => allSectionsRaw.find((s: any) => s.id === id)).filter(Boolean) as typeof allSectionsRaw;
    const remaining = allSectionsRaw.filter(s => !savedOrder.includes(s.id));
    return [...ordered, ...remaining];
  }, [allSectionsRaw, savedOrder]);

  const getTaskSectionId = (task: Task) => {
    if (task.status === "COMPLETED" || (task as any).completed) return "completed";
    if (task.status === "IN_PROGRESS" && (!task.personalSectionId || !allSectionsRaw.find(c => c.id === task.personalSectionId))) return "in_progress";
    
    if (task.personalSectionId && allSectionsRaw.find(c => c.id === task.personalSectionId)) { 
       return task.personalSectionId;
    }
    
    if (task.status === "TODO") return "todo";
    
    return "todo"; // default placement
  };

  const tasksBySection = useMemo(() => {
    const map = new Map<string, Task[]>();
    orderedSections.forEach(s => map.set(s.id, []));
    
    myTasks.forEach(t => {
      const sId = getTaskSectionId(t);
      if (!map.has(sId)) map.set("todo", []);
      map.get(map.has(sId) ? sId : "todo")!.push(t);
    });
    
    orderedSections.forEach(s => {
      map.get(s.id)!.sort((a, b) => (a.position || 0) - (b.position || 0));
    });
    
    return map;
  }, [myTasks, orderedSections]);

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
          ...preferences?.layout, 
          myTasks: { ...preferences?.layout?.myTasks, sectionOrder: newSections.map(s => s.id) } 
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
        updates.personalSectionId = "";
      } else if (destination.droppableId === "in_progress") {
        updates.status = "IN_PROGRESS";
        updates.personalSectionId = "";
      } else {
        if (movedTask.status === "COMPLETED") updates.status = "TODO";
        updates.personalSectionId = destination.droppableId;
      }
      
      if (updates.status) movedTask.status = updates.status as any;
      if (updates.personalSectionId !== undefined) movedTask.personalSectionId = updates.personalSectionId;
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

  const selectedTask = myTasks.find(t => t.id === selectedTaskId);

  if (!user || !currentWorkspace) return null;

  return (
    <div className="h-full flex flex-col bg-gray-50 dark:bg-gray-900 overflow-hidden">
      <div className="p-6 shrink-0 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Tasks</h1>
          <p className="text-sm text-gray-500">Your personal execution dashboard</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={() => setSectionModalState({ isOpen: true, mode: "create" })}>
            <Plus className="w-4 h-4 mr-2" /> Add Section
          </Button>
          <Button onClick={() => setIsCreateTaskOpen(true)}>
            <Plus className="w-4 h-4 mr-2" /> New Task
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6 scrollbar-hide">
        <div className="max-w-5xl mx-auto space-y-8 pb-32">
          
          {myTasks.length > 0 && (
            <div className="flex items-center text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-4 pl-8">
              <div className="flex-1">Task</div>
              <div className="w-32 hidden sm:block">Assignee</div>
              <div className="w-28 hidden md:block">Due Date</div>
              <div className="w-28 hidden lg:block">Priority</div>
              <div className="w-32 hidden lg:block">Status</div>
            </div>
          )}

          {myTasks.length === 0 && (
            <div className="flex flex-col items-center justify-center h-64 border border-dashed border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800">
               <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 text-primary-600 rounded-full flex items-center justify-center mb-4">
                  <CheckCircle2 className="w-6 h-6" />
               </div>
               <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                 You're all caught up.
               </h3>
               <p className="text-gray-500 mb-6 max-w-sm text-center">
                 No actionable tasks right now. Enjoy your free time or create a new task.
               </p>
               <Button onClick={() => setIsCreateTaskOpen(true)}>Create Task</Button>
            </div>
          )}

          <DragDropContext onDragEnd={handleDragEnd}>
            <Droppable droppableId="board" type="section" direction="vertical">
              {(boardProvided) => (
                <div {...boardProvided.droppableProps} ref={boardProvided.innerRef}>
                  {orderedSections.map((section, index) => {
                    const isCollapsed = collapsedSections.has(section.id);
                    const sectionTasks = tasksBySection.get(section.id) || [];
                    
                    if (sectionTasks.length === 0 && section.id === "completed") {
                      return null; // hide if empty
                    }

                    return (
                      <DraggableAny key={section.id} draggableId={section.id} index={index}>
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
                              <div {...sectionProvided.dragHandleProps} className="opacity-0 group-hover:opacity-100 mr-2 text-gray-400 hover:text-gray-600 cursor-grab active:cursor-grabbing">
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
                                    {sectionTasks.map((task, idx) => {
                                      const taskProject = task.projectId && task.projectId !== "personal" 
                                        ? projects.find(p => p.id === task.projectId) 
                                        : undefined;

                                      return (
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
                                            <TaskRow
                                              task={task}
                                              project={taskProject}
                                              isSelected={selectedTaskId === task.id}
                                              onClick={() => setSelectedTaskId(task.id)}
                                            />
                                          </div>
                                        )}
                                      </DraggableAny>
                                    )})}
                                    {provided.placeholder}
                                    {sectionTasks.length === 0 && !snapshot.isDraggingOver && (
                                      <div className="py-6 text-center text-sm text-gray-400 border border-dashed border-gray-200 dark:border-gray-700 rounded-lg">
                                        No tasks in this section.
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
        </div>
      </div>

      {selectedTask && (
        <TaskDetailsPanel task={selectedTask} onClose={() => setSelectedTaskId(null)} />
      )}

      <CreateTaskModal
        isOpen={isCreateTaskOpen}
        onClose={() => setIsCreateTaskOpen(false)}
      />

      <SectionModal
        isOpen={sectionModalState.isOpen}
        onClose={() => setSectionModalState({ isOpen: false, mode: "create" })}
        title={sectionModalState.mode === "create" ? "Create Section" : "Edit Section"}
        initialData={sectionModalState.initialData}
        onSave={(data) => {
          if (sectionModalState.mode === "create") {
            addSection({ ...data, projectId: "personal", order: 0 });
          } else if (sectionModalState.sectionId) {
            updateSection(sectionModalState.sectionId, data);
          }
          setSectionModalState({ isOpen: false, mode: "create" });
        }}
      />
    </div>
  );
}
"""

with open('src/pages/productivity/MyTasks.tsx', 'w') as f:
    f.write(content)
