import React, { useMemo } from "react";
import { useTasks } from "../../../contexts/TaskContext";
import { useProjects } from "../../../contexts/ProjectContext";
import { useCollaboration } from "../../../contexts/CollaborationContext";
import { useFile } from "../../../contexts/FileContext";
import { useOrganization } from "../../../contexts/OrganizationContext";
import { isToday, isTomorrow, isThisWeek, isBefore, format, parseISO, isAfter, startOfDay, addDays } from "date-fns";
import { CheckCircle2, AlertCircle, FolderKanban, Activity, FileText, Star, Clock, TrendingUp, Calendar, Bell, MessageSquare, Users, CheckSquare } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../contexts/AuthContext";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend, LineChart, Line } from "recharts";

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];
const PRIORITY_COLORS: Record<string, string> = {
  LOW: '#00C49F',
  MEDIUM: '#FFBB28',
  HIGH: '#FF8042',
  URGENT: '#ef4444'
};

export function MyTasksWidget() {
  const { tasks } = useTasks();
  const { user } = useAuth();
  const navigate = useNavigate();

  const myTasks = useMemo(() => tasks.filter(t => t.assigneeId === user?.id && t.status !== "COMPLETED" && t.status !== "ARCHIVED" && t.status !== "DELETED"), [tasks, user?.id]);

  return (
    <div className="space-y-3">
      {myTasks.slice(0, 8).map(task => (
        <div key={task.id} className="flex items-start gap-3 p-2 hover:bg-white dark:bg-gray-900 rounded-md cursor-pointer transition-colors" onClick={() => navigate(`/tasks/${task.id}`)}>
          <CheckCircle2 className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 dark:text-gray-50 truncate">{task.title}</p>
            {task.dueDate && <p className="text-xs text-red-500">{format(parseISO(task.dueDate), "MMM d, yyyy")}</p>}
          </div>
        </div>
      ))}
      {myTasks.length === 0 && <div className="text-center text-sm text-gray-500 p-4">No pending tasks!</div>}
    </div>
  );
}

export function ActiveProjectsWidget() {
  const { projects } = useProjects();
  const { user } = useAuth();
  const navigate = useNavigate();

  const activeProjects = useMemo(() => projects.filter(p => (p.memberIds?.includes(user?.id || "") || p.ownerId === user?.id) && p.status !== "COMPLETED" && p.status !== "ARCHIVED" && p.status !== "DELETED"), [projects, user?.id]);

  return (
    <div className="space-y-3">
      {activeProjects.slice(0, 6).map(project => (
        <div key={project.id} className="flex items-center gap-3 p-2 hover:bg-white dark:bg-gray-900 rounded-md cursor-pointer transition-colors" onClick={() => navigate(`/projects/${project.id}`)}>
          <div className="w-8 h-8 rounded bg-blue-50 flex items-center justify-center shrink-0">
            <span className="text-blue-600 font-semibold text-xs">{project.name.substring(0, 2).toUpperCase()}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 dark:text-gray-50 truncate">{project.name}</p>
            <p className="text-xs text-gray-500">{project.status}</p>
          </div>
        </div>
      ))}
      {activeProjects.length === 0 && <div className="text-center text-sm text-gray-500 p-4">No active projects</div>}
    </div>
  );
}

export function RecentActivityWidget() {
  const { activities } = useCollaboration();
  const recent = useMemo(() => [...activities].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 6), [activities]);

  return (
    <div className="space-y-3">
      {recent.map(activity => (
        <div key={activity.id} className="flex items-start gap-3 p-2 hover:bg-white dark:bg-gray-900 rounded-md transition-colors">
          <Activity className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-sm text-gray-900 dark:text-gray-50 truncate">{activity.type.replace(/_/g, " ")}</p>
            <p className="text-xs text-gray-500">{format(new Date(activity.createdAt), "MMM d, h:mm a")}</p>
          </div>
        </div>
      ))}
      {recent.length === 0 && <div className="text-center text-sm text-gray-500 p-4">No activity yet.</div>}
    </div>
  );
}

export function TasksByStatusChartWidget() {
  const { tasks } = useTasks();
  
  const data = useMemo(() => {
    const counts = tasks.reduce((acc, t) => {
      if (t.status !== "ARCHIVED" && t.status !== "DELETED") {
        acc[t.status] = (acc[t.status] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [tasks]);

  return (
    <div className="h-full w-full min-h-[200px]">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} cx="50%" cy="50%" innerRadius={40} outerRadius={80} paddingAngle={2} dataKey="value">
            {data.map((_, i) => <Cell key={`cell-${i}`} fill={COLORS[i % COLORS.length]} />)}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function PriorityDistributionWidget() {
  const { tasks } = useTasks();
  
  const data = useMemo(() => {
    const counts = tasks.reduce((acc, t) => {
      if (t.status !== "COMPLETED" && t.status !== "ARCHIVED" && t.status !== "DELETED") {
        acc[t.priority] = (acc[t.priority] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [tasks]);

  return (
    <div className="h-full w-full min-h-[200px]">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} cx="50%" cy="50%" innerRadius={40} outerRadius={80} paddingAngle={2} dataKey="value">
            {data.map((entry, i) => <Cell key={`cell-${i}`} fill={PRIORITY_COLORS[entry.name] || COLORS[i % COLORS.length]} />)}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function UpcomingDeadlinesWidget() {
  const { tasks } = useTasks();
  const { user } = useAuth();
  const navigate = useNavigate();

  const upcoming = useMemo(() => tasks.filter(t => t.assigneeId === user?.id && t.dueDate && t.status !== "COMPLETED" && t.status !== "ARCHIVED").sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime()).slice(0, 6), [tasks, user?.id]);

  return (
    <div className="space-y-3">
      {upcoming.map(task => (
        <div key={task.id} className="flex items-center gap-3 p-2 hover:bg-white dark:bg-gray-900 rounded-md cursor-pointer transition-colors" onClick={() => navigate(`/tasks/${task.id}`)}>
          <Clock className="w-4 h-4 text-orange-500 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 dark:text-gray-50 truncate">{task.title}</p>
          </div>
          <span className="text-xs font-semibold text-orange-600">{format(parseISO(task.dueDate!), "MMM d")}</span>
        </div>
      ))}
      {upcoming.length === 0 && <div className="text-center text-sm text-gray-500 p-4">No upcoming deadlines</div>}
    </div>
  );
}

export function ProjectProgressWidget() {
  const { projects } = useProjects();
  const { tasks } = useTasks();
  const { user } = useAuth();

  const data = useMemo(() => {
    const active = projects.filter(p => p.status === "ACTIVE" || p.status === "PLANNING").slice(0, 5);
    return active.map(p => {
      const pTasks = tasks.filter(t => t.projectId === p.id && t.status !== "ARCHIVED" && t.status !== "DELETED");
      const completed = pTasks.filter(t => t.status === "COMPLETED").length;
      const total = pTasks.length;
      return {
        name: p.name.length > 15 ? p.name.substring(0, 15) + "..." : p.name,
        progress: total === 0 ? 0 : Math.round((completed / total) * 100)
      };
    });
  }, [projects, tasks]);

  return (
    <div className="h-full w-full min-h-[200px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="name" tick={{ fontSize: 10 }} />
          <YAxis tick={{ fontSize: 10 }} />
          <Tooltip />
          <Bar dataKey="progress" fill="#0088FE" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function RecentFilesWidget() {
  const { files } = useFile();
  const navigate = useNavigate();

  const recentFiles = useMemo(() => [...files].filter(f => !f.inTrash).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 6), [files]);

  return (
    <div className="space-y-3">
      {recentFiles.map(file => (
        <div key={file.id} className="flex items-center gap-3 p-2 hover:bg-white dark:bg-gray-900 rounded-md cursor-pointer transition-colors" onClick={() => navigate(`/files/${file.id}`)}>
          <FileText className="w-4 h-4 text-emerald-500 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 dark:text-gray-50 truncate">{file.name}</p>
            <p className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
          </div>
        </div>
      ))}
      {recentFiles.length === 0 && <div className="text-center text-sm text-gray-500 p-4">No recent files</div>}
    </div>
  );
}

export function NotificationsWidget() {
  const { notifications } = useCollaboration();
  const { user } = useAuth();
  
  const recentNotifications = useMemo(() => notifications.filter(n => n.recipientId === user?.id).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 6), [notifications, user?.id]);

  return (
    <div className="space-y-3">
      {recentNotifications.map(notification => (
        <div key={notification.id} className="flex items-start gap-3 p-2 hover:bg-white dark:bg-gray-900 rounded-md transition-colors">
          <Bell className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 dark:text-gray-50 truncate">{notification.title}</p>
            <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-1">{notification.body}</p>
          </div>
        </div>
      ))}
      {recentNotifications.length === 0 && <div className="text-center text-sm text-gray-500 p-4">You're all caught up!</div>}
    </div>
  );
}

export function TeamWorkloadWidget() {
  const { employees } = useOrganization();
  const { tasks } = useTasks();

  const data = useMemo(() => {
    return employees.slice(0, 5).map(emp => {
      const activeTasks = tasks.filter(t => t.assigneeId === emp.userId && t.status !== "COMPLETED" && t.status !== "ARCHIVED" && t.status !== "DELETED").length;
      return {
        name: emp.name?.split(" ")?.[0] || emp.name,
        tasks: activeTasks
      };
    });
  }, [employees, tasks]);

  return (
    <div className="h-full w-full min-h-[200px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal={false} />
          <XAxis type="number" tick={{ fontSize: 10 }} />
          <YAxis dataKey="name" type="category" tick={{ fontSize: 10 }} width={60} />
          <Tooltip />
          <Bar dataKey="tasks" fill="#8884d8" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CalendarAgendaWidget() {
  const { tasks } = useTasks();
  const { user } = useAuth();

  const agenda = useMemo(() => {
    const today = new Date();
    return tasks
      .filter(t => t.assigneeId === user?.id && t.dueDate && t.status !== "COMPLETED" && t.status !== "ARCHIVED" && t.status !== "DELETED")
      .filter(t => {
        const d = parseISO(t.dueDate!);
        return isBefore(d, new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000));
      })
      .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime())
      .slice(0, 5);
  }, [tasks, user?.id]);

  return (
    <div className="space-y-3">
      {agenda.map(task => (
        <div key={task.id} className="flex items-center gap-3 p-2 hover:bg-white dark:bg-gray-900 rounded-md transition-colors">
          <Calendar className="w-4 h-4 text-blue-500 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 dark:text-gray-50 truncate">{task.title}</p>
            <p className="text-xs text-gray-500">{format(parseISO(task.dueDate!), "EEEE, MMM d")}</p>
          </div>
        </div>
      ))}
      {agenda.length === 0 && <div className="text-center text-sm text-gray-500 p-4">No events this week</div>}
    </div>
  );
}

export function TodayAgendaWidget() {
  const { tasks } = useTasks();
  const { user } = useAuth();
  const navigate = useNavigate();

  const agenda = useMemo(() => {
    return tasks
      .filter(t => t.assigneeId === user?.id && t.dueDate && t.status !== "COMPLETED" && t.status !== "ARCHIVED" && t.status !== "DELETED")
      .filter(t => isToday(parseISO(t.dueDate!)))
      .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime())
      .slice(0, 5);
  }, [tasks, user?.id]);

  return (
    <div className="space-y-3">
      {agenda.map(task => (
        <div key={task.id} className="flex items-center gap-3 p-2 hover:bg-white dark:bg-gray-900 rounded-md transition-colors cursor-pointer" onClick={() => navigate(`/tasks/${task.id}`)}>
          <CheckSquare className="w-4 h-4 text-emerald-500 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 dark:text-gray-50 truncate">{task.title}</p>
          </div>
        </div>
      ))}
      {agenda.length === 0 && <div className="text-center text-sm text-gray-500 p-4">Nothing scheduled for today</div>}
    </div>
  );
}

export function TomorrowAgendaWidget() {
  const { tasks } = useTasks();
  const { user } = useAuth();
  const navigate = useNavigate();

  const agenda = useMemo(() => {
    return tasks
      .filter(t => t.assigneeId === user?.id && t.dueDate && t.status !== "COMPLETED" && t.status !== "ARCHIVED" && t.status !== "DELETED")
      .filter(t => isTomorrow(parseISO(t.dueDate!)))
      .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime())
      .slice(0, 5);
  }, [tasks, user?.id]);

  return (
    <div className="space-y-3">
      {agenda.map(task => (
        <div key={task.id} className="flex items-center gap-3 p-2 hover:bg-white dark:bg-gray-900 rounded-md transition-colors cursor-pointer" onClick={() => navigate(`/tasks/${task.id}`)}>
          <CheckSquare className="w-4 h-4 text-blue-500 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 dark:text-gray-50 truncate">{task.title}</p>
          </div>
        </div>
      ))}
      {agenda.length === 0 && <div className="text-center text-sm text-gray-500 p-4">Nothing scheduled for tomorrow</div>}
    </div>
  );
}

export function ThisWeekAgendaWidget() {
  const { tasks } = useTasks();
  const { user } = useAuth();
  const navigate = useNavigate();

  const agenda = useMemo(() => {
    return tasks
      .filter(t => t.assigneeId === user?.id && t.dueDate && t.status !== "COMPLETED" && t.status !== "ARCHIVED" && t.status !== "DELETED")
      .filter(t => isThisWeek(parseISO(t.dueDate!)) && !isToday(parseISO(t.dueDate!)) && !isTomorrow(parseISO(t.dueDate!)))
      .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime())
      .slice(0, 5);
  }, [tasks, user?.id]);

  return (
    <div className="space-y-3">
      {agenda.map(task => (
        <div key={task.id} className="flex items-center gap-3 p-2 hover:bg-white dark:bg-gray-900 rounded-md transition-colors cursor-pointer" onClick={() => navigate(`/tasks/${task.id}`)}>
          <Calendar className="w-4 h-4 text-purple-500 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 dark:text-gray-50 truncate">{task.title}</p>
            <p className="text-xs text-gray-500">{format(parseISO(task.dueDate!), "EEEE")}</p>
          </div>
        </div>
      ))}
      {agenda.length === 0 && <div className="text-center text-sm text-gray-500 p-4">Nothing else this week</div>}
    </div>
  );
}

export function OverdueAgendaWidget() {
  const { tasks } = useTasks();
  const { user } = useAuth();
  const navigate = useNavigate();

  const agenda = useMemo(() => {
    const today = startOfDay(new Date());
    return tasks
      .filter(t => t.assigneeId === user?.id && t.dueDate && t.status !== "COMPLETED" && t.status !== "ARCHIVED" && t.status !== "DELETED")
      .filter(t => isBefore(parseISO(t.dueDate!), today))
      .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime())
      .slice(0, 5);
  }, [tasks, user?.id]);

  return (
    <div className="space-y-3">
      {agenda.map(task => (
        <div key={task.id} className="flex items-center gap-3 p-2 hover:bg-white dark:bg-gray-900 rounded-md transition-colors cursor-pointer" onClick={() => navigate(`/tasks/${task.id}`)}>
          <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 dark:text-gray-50 truncate">{task.title}</p>
            <p className="text-xs text-red-500">{format(parseISO(task.dueDate!), "MMM d, yyyy")}</p>
          </div>
        </div>
      ))}
      {agenda.length === 0 && <div className="text-center text-sm text-gray-500 p-4">No overdue tasks!</div>}
    </div>
  );
}

export function CompletedTodayWidget() {
  const { tasks } = useTasks();
  const { user } = useAuth();
  const navigate = useNavigate();

  const completed = useMemo(() => {
    return tasks
      .filter(t => t.assigneeId === user?.id && t.status === "COMPLETED" && t.completedAt)
      .filter(t => isToday(parseISO(t.completedAt!)))
      .sort((a, b) => new Date(b.completedAt!).getTime() - new Date(a.completedAt!).getTime())
      .slice(0, 5);
  }, [tasks, user?.id]);

  return (
    <div className="space-y-3">
      {completed.map(task => (
        <div key={task.id} className="flex items-center gap-3 p-2 hover:bg-white dark:bg-gray-900 rounded-md transition-colors cursor-pointer" onClick={() => navigate(`/tasks/${task.id}`)}>
          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 dark:text-gray-50 truncate line-through">{task.title}</p>
          </div>
        </div>
      ))}
      {completed.length === 0 && <div className="text-center text-sm text-gray-500 p-4">No tasks completed today</div>}
    </div>
  );
}

