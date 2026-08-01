import React from "react";
import { LayoutGroup } from "motion/react";
import type { Project, Task, TaskStatus } from "../../types";
import { TaskList } from "./TaskList";
import { useTasks } from "../../contexts/TaskContext";
import { useAuth } from "../../contexts/AuthContext";
import { AIWorkloadInsights } from "./AIWorkloadInsights";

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
  const { user } = useAuth();
  const sections = getProjectSections(project.id);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const myTasks = user ? tasks.filter(t => t.assigneeId === user.id) : tasks;

  const overdue = myTasks.filter(
    (t) => t.dueDate && new Date(t.dueDate) < today && t.status !== "COMPLETED",
  );
  const upcoming = myTasks.filter(
    (t) =>
      t.dueDate && new Date(t.dueDate) >= today && t.status !== "COMPLETED",
  );
  const completed = myTasks.filter((t) => t.status === "COMPLETED");

  return (
    <LayoutGroup>
    <div className="h-full flex flex-col space-y-8 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-8 overflow-y-auto shadow-sm">
      <div className="mb-4">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-50 mb-2">
          My Tasks in {project.name}
        </h2>
        <p className="text-sm text-gray-500">
          Here's what you need to focus on right now.
        </p>
      </div>

      <AIWorkloadInsights tasks={myTasks} />

      {overdue.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-red-600 uppercase tracking-wider flex items-center gap-2">
            Overdue{" "}
            <span className="bg-red-100 text-red-700 px-2 py-0.5 rounded-full text-xs">
              {overdue.length}
            </span>
          </h3>
          <div className="bg-white dark:bg-gray-900 border border-red-200 rounded-xl shadow-sm overflow-hidden">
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
        <h3 className="text-sm font-bold text-gray-900 dark:text-gray-50 uppercase tracking-wider flex items-center gap-2">
          Upcoming{" "}
          <span className="bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 px-2 py-0.5 rounded-full text-xs">
            {upcoming.length}
          </span>
        </h3>
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm overflow-hidden">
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
    </LayoutGroup>
  );
}
