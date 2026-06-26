import React from "react";
import {
  BarChart,
  CheckCircle2,
  Clock,
  Target,
  TrendingUp,
  AlertCircle,
  Calendar,
} from "lucide-react";
import { useProductivity } from "../../contexts/ProductivityContext";
import { useTasks } from "../../contexts/TaskContext";

export function ProductivityInsights() {
  const { timeEntries } = useProductivity();
  const { tasks } = useTasks();

  const currentUserId = "usr-1";
  const myTasks = tasks.filter((t) => t.assigneeId === currentUserId);
  const completedToday = myTasks.filter((t) => t.status === "COMPLETED").length; // Mock
  const totalTasks = myTasks.length;
  const completionRate =
    totalTasks > 0 ? Math.round((completedToday / totalTasks) * 100) : 0;

  const focusTimeHours = 2.5; // Mock

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            Productivity Insights
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Track your performance and working habits.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-gray-500">
              Completed Today
            </h3>
            <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">{completedToday}</p>
          <p className="text-xs text-gray-500 mt-1">tasks finished</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-gray-500">
              Completion Rate
            </h3>
            <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-blue-600" />
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">{completionRate}%</p>
          <p className="text-xs text-gray-500 mt-1">this week</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-gray-500">Focus Time</h3>
            <div className="w-8 h-8 rounded-full bg-purple-50 flex items-center justify-center">
              <Clock className="w-4 h-4 text-purple-600" />
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">{focusTimeHours}h</p>
          <p className="text-xs text-gray-500 mt-1">logged today</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-gray-500">Weekly Goal</h3>
            <div className="w-8 h-8 rounded-full bg-orange-50 flex items-center justify-center">
              <Target className="w-4 h-4 text-orange-600" />
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">3/5</p>
          <p className="text-xs text-gray-500 mt-1">milestones hit</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 flex flex-col h-[300px]">
          <h3 className="font-semibold text-gray-900 flex items-center gap-2 mb-6">
            <BarChart className="w-4 h-4 text-gray-400" />
            Weekly Activity
          </h3>
          <div className="flex-1 flex items-end justify-between gap-2">
            {/* Mock Chart */}
            {[40, 70, 45, 90, 60, 30, 20].map((h, i) => (
              <div key={i} className="w-full flex flex-col items-center gap-2">
                <div
                  className="w-full bg-primary-100 rounded-t-sm relative group cursor-pointer transition-all hover:bg-primary-200"
                  style={{ height: `${h}%` }}
                >
                  <div
                    className="absolute bottom-0 left-0 w-full bg-primary-500 rounded-t-sm transition-all"
                    style={{ height: `${h * 0.7}%` }}
                  />
                </div>
                <span className="text-xs text-gray-400 font-medium">
                  {["M", "T", "W", "T", "F", "S", "S"][i]}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 flex flex-col h-[300px]">
          <h3 className="font-semibold text-gray-900 flex items-center gap-2 mb-6">
            <Calendar className="w-4 h-4 text-gray-400" />
            Time Distribution
          </h3>
          <div className="flex-1 flex items-center justify-center">
            <div className="w-48 h-48 rounded-full border-[16px] border-primary-500 border-r-blue-500 border-b-emerald-500 border-l-purple-500 relative flex items-center justify-center">
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-900">32h</p>
                <p className="text-xs text-gray-500">Total Tracked</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
