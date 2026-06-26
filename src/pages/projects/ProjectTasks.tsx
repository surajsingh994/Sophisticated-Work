import React, { useState } from "react";
import { Project, Task } from "../../types";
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

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const filteredTasks = tasks.filter(
    (t) =>
      !t.isArchived &&
      (t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.taskNumber.toString().includes(searchQuery)),
  );

  const selectedTask = tasks.find((t) => t.id === selectedTaskId) || null;

  return (
    <div className="flex h-full animate-in fade-in duration-300">
      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${selectedTaskId ? "mr-[400px] xl:mr-[480px]" : ""}`}
      >
        {/* Toolbar */}
        <div className="flex-none p-6 border-b border-gray-200 bg-white">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary-50 rounded-lg text-primary-600">
                <ListChecks className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900 leading-tight">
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
                  className="pl-9 h-9 bg-gray-50/50 border-gray-200 focus:bg-white text-sm"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Button
                variant="outline"
                className="h-9 gap-2 shrink-0 border-gray-200 text-gray-600 font-medium hidden lg:flex"
              >
                <ArrowUpDown className="w-4 h-4" />
                Sort
              </Button>
              <Button
                variant="outline"
                className="h-9 gap-2 shrink-0 border-gray-200 text-gray-600 font-medium"
              >
                <SlidersHorizontal className="w-4 h-4" />
                Filter
              </Button>
              <Button
                variant="outline"
                className="h-9 gap-2 shrink-0 border-gray-200 text-gray-600 font-medium hidden md:flex"
              >
                <Bookmark className="w-4 h-4" />
                Saved Views
              </Button>
              <div className="w-px h-6 bg-gray-200 mx-1 hidden sm:block"></div>
              <Button
                className="h-9 gap-2 shrink-0 font-medium"
                onClick={() => setIsCreateModalOpen(true)}
              >
                <Plus className="w-4 h-4" />
                Add Task
              </Button>
            </div>
          </div>
        </div>

        {/* Task List Area */}
        <div className="flex-1 overflow-auto bg-gray-50 p-6">
          {filteredTasks.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-sm mx-auto">
              <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mb-6 shadow-sm border border-gray-100">
                <CheckCircle2 className="w-8 h-8 text-gray-300" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                No tasks found
              </h3>
              <p className="text-gray-500 mb-6 text-sm">
                {searchQuery
                  ? "We couldn't find any tasks matching your search."
                  : "Get started by creating your first task in this project."}
              </p>
              {!searchQuery && (
                <Button
                  onClick={() => setIsCreateModalOpen(true)}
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
      />
    </div>
  );
}
