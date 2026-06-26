import React, { useState } from "react";
import { Task, TaskSection, Project } from "../../types";
import { TaskRow } from "./TaskRow";
import { ChevronDown, ChevronRight, Plus, MoreHorizontal } from "lucide-react";
import { Button } from "../ui/button";
import { useTasks } from "../../contexts/TaskContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";

interface TaskListProps {
  tasks: Task[];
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
}: TaskListProps) {
  const { addSection, deleteSection, updateSection } = useTasks();
  const [collapsedSections, setCollapsedSections] = useState<Set<string>>(
    new Set(),
  );
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
  const [newSectionName, setNewSectionName] = useState("");

  const toggleSection = (sectionId: string) => {
    const newCollapsed = new Set(collapsedSections);
    if (newCollapsed.has(sectionId)) {
      newCollapsed.delete(sectionId);
    } else {
      newCollapsed.add(sectionId);
    }
    setCollapsedSections(newCollapsed);
  };

  const handleCreateSection = () => {
    const name = prompt("Enter section name:");
    if (name && name.trim()) {
      addSection({
        projectId: project.id,
        name: name.trim(),
        order: sections.length,
      });
    }
  };

  const handleRenameSection = (sectionId: string, currentName: string) => {
    const newName = prompt("Enter new section name:", currentName);
    if (newName && newName.trim() && newName !== currentName) {
      updateSection(sectionId, { name: newName.trim() });
    }
  };

  // Group tasks by section
  const tasksBySection = new Map<string | undefined, Task[]>();

  // Initialize map with sections
  sections.forEach((section) => {
    tasksBySection.set(section.id, []);
  });
  tasksBySection.set(undefined, []); // No section

  tasks.forEach((task) => {
    if (task.sectionId && tasksBySection.has(task.sectionId)) {
      tasksBySection.get(task.sectionId)!.push(task);
    } else {
      tasksBySection.get(undefined)!.push(task);
    }
  });

  const renderSection = (sectionId: string | undefined, title: string) => {
    const sectionTasks = tasksBySection.get(sectionId) || [];
    if (
      sectionId === undefined &&
      sectionTasks.length === 0 &&
      sections.length > 0
    ) {
      return null; // Don't show "No Section" if empty and other sections exist
    }

    const isCollapsed = collapsedSections.has(sectionId || "unassigned");

    return (
      <div key={sectionId || "unassigned"} className="mb-8 last:mb-0">
        <div className="flex items-center group mb-3">
          <button
            onClick={() => toggleSection(sectionId || "unassigned")}
            className="flex items-center gap-2 text-sm font-bold text-gray-900 hover:text-primary-600 transition-colors"
          >
            {isCollapsed ? (
              <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-primary-500" />
            ) : (
              <ChevronDown className="w-4 h-4 text-gray-400 group-hover:text-primary-500" />
            )}
            {title}
            <span className="text-gray-400 font-medium ml-1 text-xs">
              {sectionTasks.length}
            </span>
          </button>

          <div className="ml-4 flex-1 h-px bg-gray-200"></div>

          <div className="flex items-center gap-1 ml-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              variant="ghost"
              className="h-6 px-2 text-gray-400 hover:text-gray-900"
            >
              <Plus className="w-3.5 h-3.5 mr-1" />
              <span className="text-xs">Add Task</span>
            </Button>

            {sectionId && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="h-6 w-6 p-0 text-gray-400 hover:text-gray-900"
                  >
                    <MoreHorizontal className="w-3.5 h-3.5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    onClick={() => handleRenameSection(sectionId, title)}
                  >
                    Rename Section
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="text-red-600"
                    onClick={() => deleteSection(sectionId)}
                  >
                    Delete Section
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>

        {!isCollapsed &&
          (sectionTasks.length > 0 ? (
            <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden flex flex-col divide-y divide-gray-100">
              {sectionTasks.map((task) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  project={project}
                  isSelected={selectedTaskId === task.id}
                  onClick={() => onSelectTask(task.id)}
                />
              ))}
            </div>
          ) : (
            <div className="border border-dashed border-gray-200 rounded-xl p-4 flex items-center justify-center text-sm text-gray-400 bg-gray-50/50">
              No tasks in this section
            </div>
          ))}
      </div>
    );
  };

  return (
    <div>
      {/* Header row for columns */}
      <div className="flex items-center px-4 py-2 text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">
        <div className="flex-1 pl-8">Task Name</div>
        <div className="w-32 hidden sm:block">Assignee</div>
        <div className="w-28 hidden md:block">Due Date</div>
        <div className="w-28 hidden lg:block">Priority</div>
        <div className="w-32 hidden lg:block">Status</div>
      </div>

      {sections.map((section) => renderSection(section.id, section.name))}
      {renderSection(undefined, "Unassigned")}

      <div className="mt-8 border-t border-dashed border-gray-200 pt-6 flex justify-center">
        <Button
          variant="outline"
          className="text-gray-500 gap-2 border-gray-200 bg-white hover:bg-gray-50"
          onClick={handleCreateSection}
        >
          <Plus className="w-4 h-4" />
          Add Section
        </Button>
      </div>
    </div>
  );
}
