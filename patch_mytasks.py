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
import { Plus, ChevronDown, ChevronRight, FolderDot, User, GripVertical, CheckCircle2 } from "lucide-react";
import { CreateTaskModal } from "../../components/tasks/CreateTaskModal";
import { cn } from "../../lib/utils";

const DraggableAny = Draggable as any;

export function MyTasks() {
  const { tasks, updateTask } = useTasks();
  const { projects } = useProjects();
  const { user } = useAuth();
  const { currentWorkspace } = useWorkspace();
  const { preferences, updatePreferences } = usePreferences();
  
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);
  const [view, setView] = useState<"actionable" | "delegated">("actionable");

  const collapsedKey = `myTasksCollapsed_${view}`;
  const [collapsedProjects, setCollapsedProjects] = useState<Set<string>>(
    new Set(preferences?.layout?.[collapsedKey] || [])
  );

  const toggleProject = (id: string) => {
    const next = new Set(collapsedProjects);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setCollapsedProjects(next);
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

  const delegatedTasks = useMemo(() => {
    if (!user || !currentWorkspace) return [];
    
    return tasks.filter(t => {
      if (t.workspaceId !== currentWorkspace.id) return false;
      if (t.status === "DELETED" || t.isArchived || (t as any).archived) return false;
      
      const isAssignedElsewhere = !!(t.assigneeId && t.assigneeId !== user.id) || 
                                  ((t as any).assigneeIds && (t as any).assigneeIds.length > 0 && !(t as any).assigneeIds.includes(user.id));
                                  
      if (t.createdBy === user.id && isAssignedElsewhere) return true;
      
      return false;
    });
  }, [tasks, user, currentWorkspace]);

  const displayTasks = view === "actionable" ? myTasks : delegatedTasks;

  const { tasksByProject, projectGroups } = useMemo(() => {
    const byProject = new Map<string, Task[]>();
    displayTasks.forEach(t => {
      const pId = t.projectId || "personal";
      if (!byProject.has(pId)) byProject.set(pId, []);
      byProject.get(pId)!.push(t);
    });

    const groups = Array.from(byProject.keys()).map(pId => {
      if (pId === "personal") return { id: "personal", name: "Personal", order: "zzzz", icon: User };
      const proj = projects.find(p => p.id === pId);
      return { 
        id: pId, 
        name: proj?.name || "Unknown Project", 
        order: (proj?.name || "Unknown Project").toLowerCase(), 
        icon: FolderDot 
      };
    }).sort((a, b) => a.order.localeCompare(b.order));

    groups.forEach(group => {
       byProject.get(group.id)!.sort((a, b) => (a.position || 0) - (b.position || 0));
    });

    return { tasksByProject: byProject, projectGroups: groups };
  }, [displayTasks, projects]);

  const handleDragEnd = async (result: DropResult) => {
    const { source, destination, draggableId } = result;
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const sourceTasks = Array.from(tasksByProject.get(source.droppableId) || []);
    const destTasks = source.droppableId === destination.droppableId 
      ? sourceTasks 
      : Array.from(tasksByProject.get(destination.droppableId) || []);

    const [movedTask] = sourceTasks.splice(source.index, 1);
    
    let updates: Partial<Task> = {};
    if (source.droppableId !== destination.droppableId) {
      const newProjectId = destination.droppableId === "personal" ? "" : destination.droppableId;
      updates.projectId = newProjectId;
      movedTask.projectId = newProjectId;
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

  const selectedTask = displayTasks.find(t => t.id === selectedTaskId);

  if (!user || !currentWorkspace) return null;

  return (
    <div className="h-full flex flex-col bg-gray-50 dark:bg-gray-900 overflow-hidden">
      <div className="p-6 shrink-0 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Tasks</h1>
          <p className="text-sm text-gray-500">Your personal execution dashboard</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
            <button
              onClick={() => setView("actionable")}
              className={cn(
                "px-3 py-1.5 text-sm font-medium rounded-md transition-colors",
                view === "actionable" ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm" : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
              )}
            >
              Actionable
            </button>
            <button
              onClick={() => setView("delegated")}
              className={cn(
                "px-3 py-1.5 text-sm font-medium rounded-md transition-colors",
                view === "delegated" ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm" : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
              )}
            >
              Delegated by Me
            </button>
          </div>
          <Button onClick={() => setIsCreateTaskOpen(true)}>
            <Plus className="w-4 h-4 mr-2" /> New Task
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6 scrollbar-hide">
        <div className="max-w-5xl mx-auto space-y-8 pb-32">
          
          {displayTasks.length > 0 && (
            <div className="flex items-center text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-4">
              <div className="flex-1">Task Name</div>
              <div className="w-32 hidden md:block">Project</div>
              <div className="w-32 hidden md:block">Assignee</div>
              <div className="w-32 hidden lg:block">Due Date</div>
              <div className="w-28 hidden lg:block">Priority</div>
              <div className="w-32 hidden lg:block">Status</div>
            </div>
          )}

          {displayTasks.length === 0 && (
            <div className="flex flex-col items-center justify-center h-64 border border-dashed border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800">
               <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 text-primary-600 rounded-full flex items-center justify-center mb-4">
                  <CheckCircle2 className="w-6 h-6" />
               </div>
               <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                 {view === "actionable" ? "You're all caught up." : "No delegated tasks."}
               </h3>
               <p className="text-gray-500 mb-6 max-w-sm text-center">
                 {view === "actionable" 
                   ? "No actionable tasks right now. Enjoy your free time or create a new task."
                   : "You haven't assigned any of your tasks to other members."}
               </p>
               <div className="flex gap-3">
                 <Button onClick={() => setIsCreateTaskOpen(true)}>Create Task</Button>
                 {view === "actionable" && (
                   <Button variant="outline" onClick={() => setView("delegated")}>View Delegated Tasks</Button>
                 )}
               </div>
            </div>
          )}

          <DragDropContext onDragEnd={handleDragEnd}>
            {projectGroups.map(group => {
              const isCollapsed = collapsedProjects.has(group.id);
              const groupTasks = tasksByProject.get(group.id) || [];
              const Icon = group.icon;

              return (
                <div key={group.id} className="mb-6 last:mb-0">
                  <div className="flex items-center group mb-3 px-2">
                    <button
                      onClick={() => toggleProject(group.id)}
                      className="flex items-center gap-2 text-sm font-bold text-gray-900 dark:text-gray-50 hover:text-primary-600 transition-colors"
                    >
                      {isCollapsed ? (
                        <ChevronRight className="w-4 h-4 text-gray-400" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-gray-400" />
                      )}
                      <Icon className="w-4 h-4 text-gray-400" />
                      {group.name}
                      <span className="text-gray-400 font-medium ml-1 text-xs">
                        {groupTasks.length}
                      </span>
                    </button>
                    <div className="ml-4 flex-1 h-px bg-gray-200 dark:bg-gray-700"></div>
                  </div>

                  {!isCollapsed && (
                    <Droppable droppableId={group.id}>
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.droppableProps}
                          className={cn(
                            "min-h-[40px] rounded-lg transition-colors border border-transparent",
                            snapshot.isDraggingOver && "bg-gray-50 dark:bg-gray-800/50 border-gray-200 dark:border-gray-700 border-dashed"
                          )}
                        >
                          {groupTasks.map((task, index) => (
                            <DraggableAny key={task.id} draggableId={task.id} index={index}>
                              {(provided: any, snapshot: any) => (
                                <div
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  {...provided.dragHandleProps}
                                  style={{...provided.draggableProps.style}}
                                  className={cn(
                                    "mb-1",
                                    snapshot.isDragging && "z-50 shadow-xl opacity-90"
                                  )}
                                >
                                  <TaskRow
                                    task={task}
                                    isSelected={selectedTaskId === task.id}
                                    onClick={() => setSelectedTaskId(task.id)}
                                  />
                                </div>
                              )}
                            </DraggableAny>
                          ))}
                          {provided.placeholder}
                        </div>
                      )}
                    </Droppable>
                  )}
                </div>
              );
            })}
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
    </div>
  );
}
"""

with open('src/pages/productivity/MyTasks.tsx', 'w') as f:
    f.write(content)
