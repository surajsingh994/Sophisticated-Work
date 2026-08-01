import React from "react";
import type { Project } from "../../types";
import { Card, CardHeader, CardTitle, CardContent } from "../../components/ui/card";
import { BarChart, TrendingUp, AlertCircle, Clock, CheckCircle2 } from "lucide-react";
import { useTasks } from "../../contexts/TaskContext";

interface ProjectAnalyticsProps {
  project: Project;
}

export function ProjectAnalytics({ project }: ProjectAnalyticsProps) {
  const { getProjectTasks } = useTasks();
  const tasks = getProjectTasks(project.id);
  
  const completedTasks = tasks.filter((t) => t.status === "COMPLETED").length;
  const totalTasks = tasks.length;
  const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  
  const overdueTasks = tasks.filter((t) => {
    if (t.status === "COMPLETED") return false;
    if (!t.dueDate) return false;
    return new Date(t.dueDate) < new Date();
  }).length;

  const inProgressTasks = tasks.filter((t) => t.status === "IN_PROGRESS").length;
  const todoTasks = tasks.filter((t) => t.status === "TODO").length;

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500 pb-20">
      <div className="flex items-center gap-2 mb-6">
        <BarChart className="w-5 h-5 text-gray-400" />
        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-50">Project Analytics</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500 flex justify-between items-center">
              Completion Rate
              <TrendingUp className="w-4 h-4 text-blue-500" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900 dark:text-gray-50">{progress}%</div>
            <p className="text-xs text-gray-500 mt-1">Based on {totalTasks} tasks</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500 flex justify-between items-center">
              Completed Tasks
              <CheckCircle2 className="w-4 h-4 text-green-500" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900 dark:text-gray-50">{completedTasks}</div>
            <p className="text-xs text-gray-500 mt-1">Total completed</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500 flex justify-between items-center">
              In Progress
              <Clock className="w-4 h-4 text-amber-500" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900 dark:text-gray-50">{inProgressTasks}</div>
            <p className="text-xs text-gray-500 mt-1">Currently being worked on</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500 flex justify-between items-center">
              Overdue
              <AlertCircle className="w-4 h-4 text-red-500" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900 dark:text-gray-50">{overdueTasks}</div>
            <p className="text-xs text-gray-500 mt-1">Past due date</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Task Status Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
             <div className="space-y-4">
               <div>
                 <div className="flex justify-between text-sm mb-1">
                   <span>To Do</span>
                   <span>{todoTasks}</span>
                 </div>
                 <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2">
                   <div className="bg-gray-400 h-2 rounded-full" style={{ width: `${totalTasks ? (todoTasks/totalTasks)*100 : 0}%` }}></div>
                 </div>
               </div>
               <div>
                 <div className="flex justify-between text-sm mb-1">
                   <span>In Progress</span>
                   <span>{inProgressTasks}</span>
                 </div>
                 <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2">
                   <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${totalTasks ? (inProgressTasks/totalTasks)*100 : 0}%` }}></div>
                 </div>
               </div>
               <div>
                 <div className="flex justify-between text-sm mb-1">
                   <span>Completed</span>
                   <span>{completedTasks}</span>
                 </div>
                 <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2">
                   <div className="bg-green-500 h-2 rounded-full" style={{ width: `${totalTasks ? (completedTasks/totalTasks)*100 : 0}%` }}></div>
                 </div>
               </div>
             </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Project Health Summary</CardTitle>
          </CardHeader>
          <CardContent>
             <div className="text-sm text-gray-600 dark:text-gray-400 space-y-4">
               <p>
                 Overall project status is <strong>{project.status.replace("_", " ")}</strong> with health indicator showing <strong>{project.health.replace("_", " ")}</strong>.
               </p>
               <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border border-gray-100 text-sm">
                 <h4 className="font-semibold text-gray-900 dark:text-gray-50 mb-2">AI Insights</h4>
                 {overdueTasks > 0 ? (
                   <p className="text-red-600 mb-2">• There are {overdueTasks} overdue tasks that need immediate attention.</p>
                 ) : (
                   <p className="text-green-600 mb-2">• No overdue tasks. Project is tracking well on deadlines.</p>
                 )}
                 {progress < 20 && totalTasks > 0 && (
                   <p className="text-amber-600">• Project is in early stages. Consider breaking down tasks further to build momentum.</p>
                 )}
                 {progress > 80 && progress < 100 && (
                   <p className="text-green-600">• Nearing completion. Focus on the remaining {totalTasks - completedTasks} tasks.</p>
                 )}
               </div>
             </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
