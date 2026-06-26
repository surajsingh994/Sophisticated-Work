import React from "react";
import { Project, Task, TaskStatus } from "../../types";
import { TaskList } from "./TaskList";
import { useTasks } from "../../contexts/TaskContext";

interface MyTasksViewProps {
  tasks: Task[];
  project: Project;
  onSelectTask: (id: string) => void;
}

export function MyTasksView({
  tasks,
  project,
  onSelectTask,
}: MyTasksViewProps) {
  const { getProjectSections } = useTasks();
  const sections = getProjectSections(project.id);

  // Pretend "currentUser" logic is here, but right now we just show all tasks
  // or only tasks assigned to current user. We'll show all tasks for demonstration since mock auth might not match.
  // We can group them by Due Date (Overdue, Today, Upcoming, No Date).

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const overdue = tasks.filter(
    (t) => t.dueDate && new Date(t.dueDate) < today && t.status !== "COMPLETED",
  );
  const upcoming = tasks.filter(
    (t) =>
      t.dueDate && new Date(t.dueDate) >= today && t.status !== "COMPLETED",
  );
  const completed = tasks.filter((t) => t.status === "COMPLETED");

  return (
    <div className="h-full flex flex-col space-y-8 bg-white border border-gray-200 rounded-xl p-8 overflow-y-auto shadow-sm">
      <div className="mb-4">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          My Tasks in {project.name}
        </h2>
        <p className="text-sm text-gray-500">
          Here's what you need to focus on right now.
        </p>
      </div>

      {overdue.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-red-600 uppercase tracking-wider flex items-center gap-2">
            Overdue{" "}
            <span className="bg-red-100 text-red-700 px-2 py-0.5 rounded-full text-xs">
              {overdue.length}
            </span>
          </h3>
          <div className="bg-white border border-red-200 rounded-xl shadow-sm overflow-hidden">
            <TaskList
              tasks={overdue}
              sections={sections}
              project={project}
              onSelectTask={onSelectTask}
              selectedTaskId={null}
            />
          </div>
        </div>
      )}

      <div className="space-y-4">
        <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider flex items-center gap-2">
          Upcoming{" "}
          <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full text-xs">
            {upcoming.length}
          </span>
        </h3>
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          <TaskList
            tasks={upcoming}
            sections={sections}
            project={project}
            onSelectTask={onSelectTask}
            selectedTaskId={null}
          />
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
          Recently Completed
        </h3>
        <div className="opacity-75">
          <TaskList
            tasks={completed.slice(0, 5)}
            sections={sections}
            project={project}
            onSelectTask={onSelectTask}
            selectedTaskId={null}
          />
        </div>
      </div>
    </div>
  );
}
