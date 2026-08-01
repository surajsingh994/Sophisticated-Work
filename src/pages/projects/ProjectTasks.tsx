import React, { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import type { Project, Task } from "../../types";
import { useTasks } from "../../contexts/TaskContext";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import {
  Search,
  Plus,
  SlidersHorizontal,
  ListChecks,
  CheckCircle2,
  Circle,
  AlertCircle,
  Bookmark,
  ArrowUpDown,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "../../components/ui/dropdown-menu";
import { TaskList } from "../../components/tasks/TaskList";
import { TaskBoard } from "../../components/tasks/TaskBoard";
import { TaskCalendar } from "../../components/tasks/TaskCalendar";
import { TaskTimeline } from "../../components/tasks/TaskTimeline";
import { TaskTable } from "../../components/tasks/TaskTable";
import { MyTasksView } from "../../components/tasks/MyTasksView";
import { TaskDetailsPanel } from "../../components/tasks/TaskDetailsPanel";
import { CreateTaskModal } from "../../components/tasks/CreateTaskModal";

interface ProjectTasksProps {
  project: Project;
  view: "list" | "board" | "calendar" | "timeline" | "table" | "my-tasks";
}

export function ProjectTasks({ project, view }: ProjectTasksProps) {
  const { getProjectTasks, getProjectSections } = useTasks();
  const tasks = getProjectTasks(project.id);
  const sections = getProjectSections(project.id);

  const [searchParams, setSearchParams] = useSearchParams();
  
  const searchQuery = searchParams.get("q") || "";
  const sortBy = (searchParams.get("sort") || "default") as "default" | "dueDate" | "priority" | "title";
  const sortOrder = (searchParams.get("order") || "asc") as "asc" | "desc";
  const filterStatus = searchParams.get("status") || "ALL";

  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [defaultSectionId, setDefaultSectionId] = useState<string | undefined>(undefined);
  
  const updateParams = (key: string, value: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (value && value !== "default" && value !== "ALL") {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    setSearchParams(newParams);
  };

  const filteredTasks = useMemo(() => {
    let result = tasks.filter(
      (t) =>
        t.status !== "DELETED" &&
        (t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          t.taskNumber.toString().includes(searchQuery)),
    );
    
    if (filterStatus === "ARCHIVED") {
      result = result.filter(t => t.isArchived);
    } else {
      result = result.filter(t => !t.isArchived);
      if (filterStatus !== "ALL") {
        result = result.filter(t => t.status === filterStatus);
      }
    }
    
    if (sortBy === "dueDate") {
      result.sort((a, b) => {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return sortOrder === "asc" ? new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime() : new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime();
      });
    } else if (sortBy === "title") {
      result.sort((a, b) => sortOrder === "asc" ? a.title.localeCompare(b.title) : b.title.localeCompare(a.title));
    } else if (sortBy === "priority") {
      const pmap = { "CRITICAL": 5, "HIGH": 4, "MEDIUM": 3, "LOW": 2, "NONE": 1 };
      result.sort((a, b) => {
        const valA = pmap[a.priority as keyof typeof pmap] || 0;
        const valB = pmap[b.priority as keyof typeof pmap] || 0;
        return sortOrder === "asc" ? valA - valB : valB - valA;
      });
    }
    
    return result;
  }, [tasks, searchQuery, filterStatus, sortBy, sortOrder]);

  const selectedTask = tasks.find((t) => t.id === selectedTaskId) || null;

  return (
    <div className="flex h-full animate-in fade-in duration-300">
      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${selectedTaskId ? "mr-[400px] xl:mr-[480px]" : ""}`}
      >
        {/* Toolbar */}
        <div className="flex-none p-6 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary-50 rounded-lg text-primary-600">
                <ListChecks className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-50 leading-tight">
                  Tasks
                </h2>
                <p className="text-xs text-gray-500 font-medium">
                  {tasks.filter((t) => t.status === "COMPLETED").length}{" "}
                  completed ·{" "}
                  {tasks.filter((t) => t.status !== "COMPLETED").length} open
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search tasks..."
                  className="pl-9 h-9 bg-gray-50 dark:bg-gray-800/50 border-gray-200 dark:border-gray-700 focus:bg-white dark:bg-gray-900 text-sm"
                  value={searchQuery}
                  onChange={(e) => updateParams("q", e.target.value)}
                />
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    className="h-9 gap-2 shrink-0 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 font-medium hidden lg:flex"
                  >
                    <ArrowUpDown className="w-4 h-4" />
                    Sort
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuLabel>Sort By</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => updateParams("sort", "default")}>Default order</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => updateParams("sort", "dueDate")}>Due Date</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => updateParams("sort", "priority")}>Priority</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => updateParams("sort", "title")}>Title</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuLabel>Order</DropdownMenuLabel>
                  <DropdownMenuItem onClick={() => updateParams("order", "asc")}>
                    {sortOrder === "asc" && <CheckCircle2 className="w-4 h-4 mr-2" />}
                    Ascending
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => updateParams("order", "desc")}>
                    {sortOrder === "desc" && <CheckCircle2 className="w-4 h-4 mr-2" />}
                    Descending
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    className="h-9 gap-2 shrink-0 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 font-medium"
                  >
                    <SlidersHorizontal className="w-4 h-4" />
                    Filter
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuLabel>Filter by Status</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => updateParams("status", "ALL")}>All Statuses</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => updateParams("status", "TODO")}>To Do</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => updateParams("status", "IN_PROGRESS")}>In Progress</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => updateParams("status", "IN_REVIEW")}>In Review</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => updateParams("status", "COMPLETED")}>Completed</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => updateParams("status", "ARCHIVED")}>Archived Tasks</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <div className="w-px h-6 bg-gray-200 mx-1 hidden sm:block"></div>
              <Button
                className="h-9 gap-2 shrink-0 font-medium"
                onClick={() => { setDefaultSectionId(undefined); setIsCreateModalOpen(true); }}
              >
                <Plus className="w-4 h-4" />
                Add Task
              </Button>
            </div>
          </div>
        </div>

        {/* Task List Area */}
        <div className="bg-gray-50 dark:bg-gray-800 p-6">
          {filteredTasks.length === 0 ? (
            <div className="py-24 flex flex-col items-center justify-center text-center max-w-sm mx-auto">
              <div className="w-16 h-16 bg-white dark:bg-gray-900 rounded-2xl flex items-center justify-center mb-6 shadow-sm border border-gray-100">
                <CheckCircle2 className="w-8 h-8 text-gray-300" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-50 mb-2">
                No tasks found
              </h3>
              <p className="text-gray-500 mb-6 text-sm">
                {searchQuery
                  ? "We couldn't find any tasks matching your search."
                  : "Get started by creating your first task in this project."}
              </p>
              {!searchQuery && (
                <Button
                  onClick={() => { setDefaultSectionId(undefined); setIsCreateModalOpen(true); }}
                  className="gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Create Task
                </Button>
              )}
            </div>
          ) : (
            <div className="max-w-5xl mx-auto space-y-8 pb-12 h-full">
              {view === "list" && (
                <TaskList
                  onCreateTaskInSection={(sectionId) => { setDefaultSectionId(sectionId); setIsCreateModalOpen(true); }}
                  tasks={filteredTasks}
                  sections={sections}
                  project={project}
                  onSelectTask={setSelectedTaskId}
                  selectedTaskId={selectedTaskId}
                />
              )}
              {view === "board" && (
                <TaskBoard
                  tasks={filteredTasks}
                  sections={sections}
                  project={project}
                  onSelectTask={setSelectedTaskId}
                />
              )}
              {view === "calendar" && (
                <TaskCalendar
                  tasks={filteredTasks}
                  project={project}
                  onSelectTask={setSelectedTaskId}
                />
              )}
              {view === "timeline" && (
                <TaskTimeline
                  tasks={filteredTasks}
                  project={project}
                  onSelectTask={setSelectedTaskId}
                />
              )}
              {view === "table" && (
                <TaskTable
                  tasks={filteredTasks}
                  project={project}
                  onSelectTask={setSelectedTaskId}
                />
              )}
              {view === "my-tasks" && (
                <MyTasksView
                  tasks={filteredTasks}
                  project={project}
                  onSelectTask={setSelectedTaskId}
                />
              )}
            </div>
          )}
        </div>
      </div>

      {/* Slide-over Details Panel */}
      {selectedTaskId && (
        <TaskDetailsPanel
          task={selectedTask}
          project={project}
          onClose={() => setSelectedTaskId(null)}
        />
      )}

      {/* Modals */}
      <CreateTaskModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        project={project}
        defaultSectionId={defaultSectionId}
      />
    </div>
  );
}
