import React, { useMemo, useState } from "react";
import { useTasks } from "../../contexts/TaskContext";
import { usePreferences } from "../../contexts/PreferenceContext";
import { useProjects } from "../../contexts/ProjectContext";
import { useCollaboration } from "../../contexts/CollaborationContext";
import { useFile } from "../../contexts/FileContext";
import {
  CheckCircle2,
  Clock,
  Calendar,
  AlertCircle,
  TrendingUp,
  FolderKanban,
  FileText,
  Star,
  Activity,
  LayoutTemplate
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { isToday, isBefore, format, parseISO } from "date-fns";
import { CustomizableDashboard } from "../../components/dashboard/CustomizableDashboard";

export function PersonalDashboard() {
  const [isCustomMode, setIsCustomMode] = useState(false);
  const { tasks } = useTasks();
  const { projects } = useProjects();
  const { preferences } = usePreferences();
  const { activities } = useCollaboration();
  const { files } = useFile();
  const navigate = useNavigate();
  const { user } = useAuth();

  const currentUserId = user?.id || "";

  // Compute Task Metrics
  const myTasks = useMemo(() => tasks.filter((t) => t.assigneeId === currentUserId && t.status !== "ARCHIVED" && t.status !== "DELETED"), [tasks, currentUserId]);
  const completedTasks = useMemo(() => myTasks.filter((t) => t.status === "COMPLETED"), [myTasks]);
  const pendingTasks = useMemo(() => myTasks.filter((t) => t.status !== "COMPLETED"), [myTasks]);
  
  const todayTasks = useMemo(() => pendingTasks.filter(
    (t) => t.dueDate && isToday(parseISO(t.dueDate))
  ), [pendingTasks]);
  
  const overdueTasks = useMemo(() => pendingTasks.filter(
    (t) => t.dueDate && isBefore(parseISO(t.dueDate), new Date()) && !isToday(parseISO(t.dueDate))
  ), [pendingTasks]);

  const upcomingTasks = useMemo(() => pendingTasks.filter(
    (t) => t.dueDate && isBefore(new Date(), parseISO(t.dueDate)) && !isToday(parseISO(t.dueDate))
  ).sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime()), [pendingTasks]);

  // Compute Project Metrics
  const activeProjects = useMemo(() => projects.filter(
    p => (p.memberIds?.includes(currentUserId) || p.ownerId === currentUserId) && 
    p.status !== "COMPLETED" && p.status !== "ARCHIVED" && p.status !== "DELETED"
  ), [projects, currentUserId]);

  const favoriteProjects = useMemo(() => projects.filter(
    p => preferences.pinnedProjects.includes(p.id) && p.status !== "ARCHIVED" && p.status !== "DELETED"
  ), [projects]);

  // Compute Recent Files
  const recentFiles = useMemo(() => [...files].sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  ).slice(0, 5), [files]);

  // Compute Recent Activity
  const teamActivity = useMemo(() => [...activities].sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  ).slice(0, 5), [activities]);

  const completionRate = myTasks.length > 0 
    ? Math.round((completedTasks.length / myTasks.length) * 100) 
    : 0;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-gray-50">
            Good Morning, {user?.name?.split(" ")?.[0]}
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Here's what's happening with your work today.
          </p>
        </div>
        <div>
          <Button variant="outline" size="sm" onClick={() => setIsCustomMode(!isCustomMode)}>
            <LayoutTemplate className="w-4 h-4 mr-2" />
            {isCustomMode ? "Standard View" : "Custom View"}
          </Button>
        </div>
      </div>

      {isCustomMode ? (
        <CustomizableDashboard />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-gray-500">
                  Tasks Due Today
                </h3>
                <div className="w-8 h-8 rounded-full bg-primary-50 flex items-center justify-center">
                  <CheckCircle2 className="w-4 h-4 text-primary-600" />
                </div>
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-50">
                {todayTasks.length}
              </p>
              <div className="flex items-center gap-1 text-xs text-gray-500 font-medium mt-1">
                <span>Action required today</span>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-gray-500">Overdue</h3>
                <div className="w-8 h-8 rounded-full bg-red-50 flex items-center justify-center">
                  <AlertCircle className="w-4 h-4 text-red-600" />
                </div>
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-50">
                {overdueTasks.length}
              </p>
              <div className="flex items-center gap-1 text-xs text-red-600 font-medium mt-1">
                <span>Needs attention</span>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-gray-500">Active Projects</h3>
                <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center">
                  <FolderKanban className="w-4 h-4 text-blue-600" />
                </div>
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-50">{activeProjects.length}</p>
              <div className="flex items-center gap-1 text-xs text-gray-500 font-medium mt-1">
                <span>Projects you're in</span>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-gray-500">Completion Rate</h3>
                <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 text-emerald-600" />
                </div>
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-50">{completionRate}%</p>
              <div className="w-full h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full mt-2 overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full"
                  style={{ width: `${completionRate}%` }}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              {/* Today's Tasks */}
              <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50 dark:bg-gray-800/50">
                  <h3 className="font-semibold text-gray-900 dark:text-gray-50 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-gray-400" />
                    Today's Priorities
                  </h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 text-xs text-primary-600 hover:text-primary-700"
                    onClick={() => navigate("/tasks")}
                  >
                    View all
                  </Button>
                </div>
                <div className="divide-y divide-gray-100">
                  {todayTasks.slice(0, 5).map((task) => (
                    <div
                      key={task.id}
                      className="p-4 hover:bg-gray-50 dark:bg-gray-800 transition-colors flex items-start gap-3 group cursor-pointer"
                      onClick={() => navigate(`/tasks/${task.id}`)}
                    >
                      <button className="mt-0.5 shrink-0 w-5 h-5 rounded-full border border-gray-300 dark:border-gray-600 flex items-center justify-center text-transparent hover:border-emerald-500 hover:text-emerald-500 transition-colors">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </button>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-50 truncate group-hover:text-primary-600 transition-colors">
                          {task.title}
                        </p>
                        <div className="flex items-center gap-3 mt-1.5">
                          <span className="text-[10px] font-semibold tracking-wide uppercase px-1.5 py-0.5 rounded bg-red-50 text-red-600">
                            {task.priority}
                          </span>
                          {task.dueDate && (
                            <span className="text-xs text-gray-500 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              Due Today
                            </span>
                          )}
                        </div>
                      </div>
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
              <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50 dark:bg-gray-800/50">
                  <h3 className="font-semibold text-gray-900 dark:text-gray-50 flex items-center gap-2">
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
                  {activeProjects.slice(0, 4).map((project) => (
                    <div
                      key={project.id}
                      onClick={() => navigate(`/projects/${project.id}`)}
                      className="flex items-center gap-3 p-3 rounded-lg border border-gray-100 hover:border-gray-200 dark:border-gray-700 cursor-pointer hover:shadow-sm transition-all group"
                    >
                      <div className="w-10 h-10 rounded bg-primary-50 flex items-center justify-center text-primary-600 font-semibold group-hover:bg-primary-100 transition-colors">
                        {project.name.substring(0, 2).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-medium text-gray-900 dark:text-gray-50 truncate group-hover:text-primary-600 transition-colors">
                          {project.name}
                        </h4>
                        <p className="text-xs text-gray-500 truncate">{project.status}</p>
                      </div>
                    </div>
                  ))}
                  {activeProjects.length === 0 && (
                    <div className="col-span-1 sm:col-span-2 p-4 text-center text-gray-500 text-sm">
                      You are not assigned to any active projects.
                    </div>
                  )}
                </div>
              </div>
              
              {/* Favorite Projects */}
              <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50 dark:bg-gray-800/50">
                  <h3 className="font-semibold text-gray-900 dark:text-gray-50 flex items-center gap-2">
                    <Star className="w-4 h-4 text-gray-400" />
                    Favorite Projects
                  </h3>
                </div>
                <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {favoriteProjects.slice(0, 4).map((project) => (
                    <div
                      key={project.id}
                      onClick={() => navigate(`/projects/${project.id}`)}
                      className="flex items-center gap-3 p-3 rounded-lg border border-gray-100 hover:border-gray-200 dark:border-gray-700 cursor-pointer hover:shadow-sm transition-all group"
                    >
                      <div className="w-10 h-10 rounded bg-amber-50 flex items-center justify-center text-amber-600 font-semibold group-hover:bg-amber-100 transition-colors">
                        <Star className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-medium text-gray-900 dark:text-gray-50 truncate group-hover:text-amber-600 transition-colors">
                          {project.name}
                        </h4>
                      </div>
                    </div>
                  ))}
                  {favoriteProjects.length === 0 && (
                    <div className="col-span-1 sm:col-span-2 p-4 text-center text-gray-500 text-sm">
                      You haven't favorited any projects yet.
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-6">
              {/* Upcoming Deadlines */}
              <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-100 bg-gray-50 dark:bg-gray-800/50">
                  <h3 className="font-semibold text-gray-900 dark:text-gray-50 flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    Upcoming Deadlines
                  </h3>
                </div>
                <div className="p-5 space-y-4">
                  {upcomingTasks.slice(0, 4).map((task) => (
                    <div key={task.id} className="relative pl-4 border-l-2 border-primary-500 cursor-pointer group" onClick={() => navigate(`/tasks/${task.id}`)}>
                      <div className="absolute w-2 h-2 rounded-full bg-primary-500 -left-[5px] top-1" />
                      <p className="text-xs font-semibold text-primary-600 mb-0.5 group-hover:text-primary-700">
                        {task.dueDate ? format(parseISO(task.dueDate), "MMM d, yyyy") : ""}
                      </p>
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-50 truncate">
                        {task.title}
                      </p>
                    </div>
                  ))}
                  {upcomingTasks.length === 0 && (
                    <div className="text-center text-gray-500 text-sm py-4">
                      No upcoming deadlines.
                    </div>
                  )}
                </div>
              </div>

              {/* Recent Files */}
              <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50 dark:bg-gray-800/50">
                  <h3 className="font-semibold text-gray-900 dark:text-gray-50 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-gray-400" />
                    Recent Files
                  </h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 text-xs text-primary-600 hover:text-primary-700"
                    onClick={() => navigate("/files")}
                  >
                    View all
                  </Button>
                </div>
                <div className="divide-y divide-gray-100">
                  {recentFiles.map((file) => (
                    <div
                      key={file.id}
                      className="p-3 hover:bg-gray-50 dark:bg-gray-800 transition-colors flex items-center gap-3 cursor-pointer"
                      onClick={() => navigate(`/files/${file.id}`)}
                    >
                      <div className="w-8 h-8 rounded bg-gray-100 dark:bg-gray-800 flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4 text-gray-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-50 truncate">
                          {file.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {format(new Date(file.createdAt), "MMM d")}
                        </p>
                      </div>
                    </div>
                  ))}
                  {recentFiles.length === 0 && (
                    <div className="p-8 text-center text-gray-500 text-sm">
                      No recent files.
                    </div>
                  )}
                </div>
              </div>
              
              {/* Recent Activity */}
              <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50 dark:bg-gray-800/50">
                  <h3 className="font-semibold text-gray-900 dark:text-gray-50 flex items-center gap-2">
                    <Activity className="w-4 h-4 text-gray-400" />
                    Team Activity
                  </h3>
                </div>
                <div className="divide-y divide-gray-100">
                  {teamActivity.map((activity) => (
                    <div
                      key={activity.id}
                      className="p-3 hover:bg-gray-50 dark:bg-gray-800 transition-colors flex items-center gap-3"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-50 truncate">
                          {activity.type.replace(/_/g, " ")}
                        </p>
                        <p className="text-xs text-gray-500">
                          {format(new Date(activity.createdAt), "MMM d, h:mm a")}
                        </p>
                      </div>
                    </div>
                  ))}
                  {teamActivity.length === 0 && (
                    <div className="p-8 text-center text-gray-500 text-sm">
                      No recent activity.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

