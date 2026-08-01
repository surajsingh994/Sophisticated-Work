import React from "react";
import { useOrganization } from "../../contexts/OrganizationContext";
import { useTasks } from "../../contexts/TaskContext";
import { Calendar, BarChart2, AlertCircle } from "lucide-react";

export function TeamWorkload() {
  const { employees } = useOrganization();
  const { tasks } = useTasks();

  const getMemberTaskCount = (memberId: string) => {
    return tasks.filter(t => t.assigneeId === memberId && t.status !== "COMPLETED" && t.status !== "CANCELLED").length;
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
            <BarChart2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Total Capacity</p>
            <p className="text-2xl font-semibold text-gray-900 dark:text-gray-50">{employees.length * 40}h / week</p>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-green-50 text-green-600 rounded-lg">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Active Tasks</p>
            <p className="text-2xl font-semibold text-gray-900 dark:text-gray-50">
              {tasks.filter(t => t.status !== "COMPLETED" && t.status !== "CANCELLED").length}
            </p>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-orange-50 text-orange-600 rounded-lg">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Overloaded Members</p>
            <p className="text-2xl font-semibold text-gray-900 dark:text-gray-50">0</p>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-50">Workload Distribution</h3>
          <p className="text-sm text-gray-500 mt-1">Active tasks assigned to members across all projects.</p>
        </div>
        <div className="p-6">
          <div className="space-y-6">
            {employees.map(employee => {
              const activeTasksCount = getMemberTaskCount(employee.id);
              // Simple mockup percentage
              const loadPercentage = Math.min((activeTasksCount / 10) * 100, 100);
              let statusColor = "bg-green-500";
              if (loadPercentage > 75) statusColor = "bg-orange-500";
              if (loadPercentage > 90) statusColor = "bg-red-500";
              
              return (
                <div key={employee.id} className="flex items-center gap-4">
                  <div className="w-48 shrink-0 flex items-center gap-3">
                    {employee.avatarUrl ? (
                      <img src={employee.avatarUrl || undefined} alt={employee.name} className="w-8 h-8 rounded-full object-cover" />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-semibold text-sm">
                        {employee.name.charAt(0)}
                      </div>
                    )}
                    <span className="text-sm font-medium text-gray-900 dark:text-gray-50 truncate">{employee.name}</span>
                  </div>
                  <div className="flex-1">
                    <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden flex">
                      <div 
                        className={`h-full transition-all duration-500 ${statusColor}`}
                        style={{ width: `${loadPercentage}%` }}
                      />
                    </div>
                  </div>
                  <div className="w-24 text-right text-sm font-medium text-gray-600 dark:text-gray-400">
                    {activeTasksCount} tasks
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
