import React from "react";
import { useOrganization } from "../../contexts/OrganizationContext";
import { useTasks } from "../../contexts/TaskContext";
import { useProjects } from "../../contexts/ProjectContext";
import { Users, LayoutGrid, CheckCircle2, Clock } from "lucide-react";

export function TeamOverview() {
  const { teams, employees } = useOrganization();
  const { tasks } = useTasks();
  const { projects } = useProjects();

  const activeMembers = employees.length;
  const completedTasks = tasks.filter((t) => t.status === "COMPLETED").length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-primary-50 text-primary-600 rounded-lg">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Total Teams</p>
            <p className="text-2xl font-semibold text-gray-900 dark:text-gray-50">{teams.length}</p>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Active Members</p>
            <p className="text-2xl font-semibold text-gray-900 dark:text-gray-50">{activeMembers}</p>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-purple-50 text-purple-600 rounded-lg">
            <LayoutGrid className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Active Projects</p>
            <p className="text-2xl font-semibold text-gray-900 dark:text-gray-50">{projects.length}</p>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-green-50 text-green-600 rounded-lg">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Tasks Completed</p>
            <p className="text-2xl font-semibold text-gray-900 dark:text-gray-50">{completedTasks}</p>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm p-6">
        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-50 mb-4 flex items-center gap-2">
          <Clock className="w-5 h-5 text-gray-400" /> Recent Activity
        </h3>
        <div className="text-sm text-gray-500 text-center py-8">
          No recent activity to display.
        </div>
      </div>
    </div>
  );
}
