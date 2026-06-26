import React from "react";
import { useProductivity } from "../../contexts/ProductivityContext";
import { useTasks } from "../../contexts/TaskContext";
import {
  CheckCircle2,
  Clock,
  Calendar,
  Play,
  AlertCircle,
  TrendingUp,
  Target,
  Plus,
  FolderKanban,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { cn } from "../../lib/utils";
import { useNavigate } from "react-router-dom";

export function PersonalDashboard() {
  const { startTimer, activeTimer, goals } = useProductivity();
  const { tasks } = useTasks();
  const navigate = useNavigate();

  // Mock current user
  const currentUserId = "usr-1";

  // Filter tasks
  const myTasks = tasks.filter((t) => t.assigneeId === currentUserId);
  const todayTasks = myTasks.filter(
    (t) => !t.isArchived && t.status !== "COMPLETED",
  ); // mock "today"
  const completedTasks = myTasks.filter((t) => t.status === "COMPLETED");
  const overdueTasks = myTasks.filter(
    (t) =>
      t.dueDate && new Date(t.dueDate) < new Date() && t.status !== "COMPLETED",
  );

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            Good Morning, Alex
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Here's what's happening with your work today.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {activeTimer ? (
            <Button
              variant="outline"
              className="text-orange-600 border-orange-200 bg-orange-50 hover:bg-orange-100 hover:text-orange-700 font-medium"
            >
              <Clock className="w-4 h-4 mr-2 animate-pulse" />
              00:15:32
            </Button>
          ) : (
            <Button
              variant="outline"
              className="text-gray-600 font-medium"
              onClick={() => startTimer()}
            >
              <Play className="w-4 h-4 mr-2" />
              Start Timer
            </Button>
          )}
          <Button className="bg-primary-600 hover:bg-primary-700 text-white shadow-sm">
            <Plus className="w-4 h-4 mr-2" /> Add Widget
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric Cards */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-gray-500">
              Tasks Due Today
            </h3>
            <div className="w-8 h-8 rounded-full bg-primary-50 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4 text-primary-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {todayTasks.length}
          </p>
          <div className="flex items-center gap-1 text-xs text-emerald-600 font-medium mt-1">
            <TrendingUp className="w-3 h-3" />
            <span>2 completed</span>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-gray-500">Overdue</h3>
            <div className="w-8 h-8 rounded-full bg-red-50 flex items-center justify-center">
              <AlertCircle className="w-4 h-4 text-red-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {overdueTasks.length}
          </p>
          <div className="flex items-center gap-1 text-xs text-red-600 font-medium mt-1">
            <span>Needs attention</span>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-gray-500">Focus Time</h3>
            <div className="w-8 h-8 rounded-full bg-purple-50 flex items-center justify-center">
              <Clock className="w-4 h-4 text-purple-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900">2.5h</p>
          <div className="flex items-center gap-1 text-xs text-gray-500 font-medium mt-1">
            <span>Today's logged time</span>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-gray-500">Weekly Goal</h3>
            <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center">
              <Target className="w-4 h-4 text-blue-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900">85%</p>
          <div className="w-full h-1.5 bg-gray-100 rounded-full mt-2 overflow-hidden">
            <div
              className="h-full bg-blue-500 rounded-full"
              style={{ width: "85%" }}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Today's Tasks */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-gray-400" />
                Today's Priorities
              </h3>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs text-primary-600 hover:text-primary-700"
              >
                View all
              </Button>
            </div>
            <div className="divide-y divide-gray-100">
              {todayTasks.slice(0, 5).map((task) => (
                <div
                  key={task.id}
                  className="p-4 hover:bg-gray-50 transition-colors flex items-start gap-3 group cursor-pointer"
                >
                  <button className="mt-0.5 shrink-0 w-5 h-5 rounded-full border border-gray-300 flex items-center justify-center text-transparent hover:border-emerald-500 hover:text-emerald-500 transition-colors">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate group-hover:text-primary-600 transition-colors">
                      {task.title}
                    </p>
                    <div className="flex items-center gap-3 mt-1.5">
                      <span className="text-[10px] font-semibold tracking-wide uppercase px-1.5 py-0.5 rounded bg-red-50 text-red-600">
                        {task.priority}
                      </span>
                      {task.dueDate && (
                        <span className="text-xs text-gray-500 flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          Today, 5:00 PM
                        </span>
                      )}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                  >
                    <Play className="w-4 h-4 text-gray-400 hover:text-primary-600" />
                  </Button>
                </div>
              ))}
              {todayTasks.length === 0 && (
                <div className="p-8 text-center text-gray-500 text-sm">
                  No tasks due today. Enjoy your day!
                </div>
              )}
            </div>
          </div>

          {/* Active Projects */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <FolderKanban className="w-4 h-4 text-gray-400" />
                Active Projects
              </h3>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs text-primary-600 hover:text-primary-700"
                onClick={() => navigate("/projects")}
              >
                View all
              </Button>
            </div>
            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 p-3 rounded-lg border border-gray-100 hover:border-gray-200 cursor-pointer hover:shadow-sm transition-all group"
                >
                  <div className="w-10 h-10 rounded bg-primary-50 flex items-center justify-center text-primary-600 font-semibold group-hover:bg-primary-100 transition-colors">
                    P{i}
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-900 group-hover:text-primary-600 transition-colors">
                      Q3 Product Campaign
                    </h4>
                    <p className="text-xs text-gray-500">3 tasks pending</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* Up Next / Calendar Preview */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 bg-gray-50/50">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-gray-400" />
                Up Next
              </h3>
            </div>
            <div className="p-5 space-y-4">
              <div className="relative pl-4 border-l-2 border-primary-500">
                <div className="absolute w-2 h-2 rounded-full bg-primary-500 -left-[5px] top-1" />
                <p className="text-xs font-semibold text-primary-600 mb-0.5">
                  10:00 AM - 11:00 AM
                </p>
                <p className="text-sm font-medium text-gray-900">Weekly Sync</p>
                <p className="text-xs text-gray-500">Google Meet</p>
              </div>
              <div className="relative pl-4 border-l-2 border-gray-200">
                <div className="absolute w-2 h-2 rounded-full bg-gray-300 -left-[5px] top-1" />
                <p className="text-xs font-semibold text-gray-500 mb-0.5">
                  1:00 PM - 2:30 PM
                </p>
                <p className="text-sm font-medium text-gray-900">
                  Focus Block: Design Review
                </p>
              </div>
              <div className="relative pl-4 border-l-2 border-gray-200">
                <div className="absolute w-2 h-2 rounded-full bg-gray-300 -left-[5px] top-1" />
                <p className="text-xs font-semibold text-gray-500 mb-0.5">
                  3:00 PM - 3:30 PM
                </p>
                <p className="text-sm font-medium text-gray-900">
                  1:1 with Sarah
                </p>
              </div>
            </div>
          </div>

          {/* Quick Notes */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col h-[280px]">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
              <h3 className="font-semibold text-gray-900">Quick Note</h3>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 w-7 p-0 text-gray-400 hover:text-gray-600"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <div className="p-5 flex-1 flex flex-col">
              <textarea
                className="w-full flex-1 resize-none bg-yellow-50/50 border border-yellow-200/50 rounded-lg p-3 text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-400/50"
                placeholder="Jot down a quick thought..."
                defaultValue="Remember to ask about the enterprise tier changes during the sync."
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
