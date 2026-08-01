import { formatAppDate } from "../../lib/dateUtils";
import React from "react";
import type { Project } from "../../types";
import { useMembers } from "../../contexts/MemberContext";
import { useAuth } from "../../contexts/AuthContext";
import { useTasks } from "../../contexts/TaskContext";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import {
  Users,
  Clock,
  Calendar,
  CheckCircle2,
  FileText,
  AlertCircle,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "../../components/ui/avatar";
import { useNavigate } from "react-router-dom";
import { AIProjectHealth } from "../../components/projects/AIProjectHealth";
import { ExecutiveDashboard } from "../../components/projects/ExecutiveDashboard";

interface ProjectOverviewProps {
  project: Project;
}

export function ProjectOverview({ project }: ProjectOverviewProps) {
  const { members: employees } = useMembers();
  const { user } = useAuth();
  const { getProjectTasks } = useTasks();
  const navigate = useNavigate();

  const getMemberDetails = (memberId: string) => {
    if (memberId === user?.id) {
      return { displayName: user.displayName || user.name, name: user.name, email: user.email, role: "Member", firstName: user.firstName, photoURL: user.photoURL } as any;
    }
    return employees.find(e => e.id === memberId || e.userId === memberId) || null;
  };

  const getRole = (memberId: string) => {
    if (project.ownerId === memberId) return "Owner";
    if ((project.managerIds || []).includes(memberId)) return "Manager";
    if (((project as any).viewerIds || []).includes(memberId)) return "Viewer";
    return "Member";
  };
  
  const allAssignedIds = Array.from(new Set([
    project.ownerId, 
    ...(project.managerIds || []), 
    ...(project.memberIds || []),
    ...((project as any).viewerIds || [])
  ])).filter(Boolean);
  
  const assignedMembers = allAssignedIds.map(id => ({ id, ...getMemberDetails(id) })).filter(m => m && m.email);
  const tasks = getProjectTasks(project.id);
  const upcomingTasks = tasks.filter(t => t.status !== "COMPLETED" && t.dueDate).sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime()).slice(0, 3);
  
  const completedTasks = tasks.filter((t) => t.status === "COMPLETED").length;
  const totalTasks = tasks.length;
  const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500 pb-20">
      <ExecutiveDashboard project={project} />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <FileText className="w-5 h-5 text-gray-400" />
                Project Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="prose prose-sm max-w-none text-gray-600 dark:text-gray-400 mb-6">
                <p>
                  {project.description || "No detailed description available."}
                </p>
              </div>

              <div className="mb-8">
                 <div className="flex justify-between text-sm mb-1">
                   <span className="font-medium text-gray-700 dark:text-gray-300">Overall Progress</span>
                   <span className="text-gray-500">{progress}% ({completedTasks}/{totalTasks} tasks)</span>
                 </div>
                 <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2">
                   <div className="bg-primary-500 h-2 rounded-full transition-all" style={{ width: `${progress}%` }}></div>
                 </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                <div>
                  <p className="text-xs font-medium text-gray-500 mb-1 uppercase tracking-wider">
                    Status
                  </p>
                  <Badge variant="outline" className="bg-gray-50 dark:bg-gray-800">
                    {project.status.replace("_", " ")}
                  </Badge>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 mb-1 uppercase tracking-wider">
                    Health
                  </p>
                  <Badge variant="outline" className="bg-gray-50 dark:bg-gray-800">
                    {project.health.replace("_", " ")}
                  </Badge>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 mb-1 uppercase tracking-wider">
                    Department
                  </p>
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-50">
                    {project.department || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 mb-1 uppercase tracking-wider">
                    Visibility
                  </p>
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-50 capitalize">
                    {project.visibility.toLowerCase()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-gray-400" />
                Upcoming Deadlines
              </CardTitle>
            </CardHeader>
            <CardContent>
              {upcomingTasks.length === 0 ? (
                 <p className="text-sm text-gray-500">No upcoming deadlines.</p>
              ) : (
                <div className="space-y-4">
                  {upcomingTasks.map(task => (
                     <div key={task.id} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-100 cursor-pointer hover:border-gray-300 dark:border-gray-600 transition-colors" onClick={() => navigate(`list?q=${task.title}`)}>
                       <div className="flex items-center gap-3">
                         <div className="w-2 h-2 rounded-full" style={{ backgroundColor: task.priority === "CRITICAL" ? "#ef4444" : task.priority === "HIGH" ? "#f59e0b" : "#3b82f6" }}></div>
                         <p className="text-sm font-medium text-gray-900 dark:text-gray-50">{task.title}</p>
                       </div>
                       <div className="flex items-center gap-2 text-sm text-gray-500">
                         <Clock className="w-4 h-4" />
                         <span>{formatAppDate(task.dueDate!, user)}</span>
                       </div>
                     </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <AIProjectHealth project={project} />
        </div>

        {/* Right Column - Meta */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Users className="w-5 h-5 text-gray-400" />
                Team Members
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {assignedMembers.map((member) => {
                  const role = getRole(member.id);
                  return (
                    <div key={member.id} className="flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-800/50 p-2 -mx-2 rounded-lg transition-colors">
                      <div className="flex items-center gap-3">
                        <Avatar className="w-8 h-8">
                          <AvatarImage src={member.photoURL || undefined} />
                          <AvatarFallback className="bg-primary-50 text-primary-700 font-medium text-xs">
                            {(member.displayName || member.displayName || "U").substring(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-gray-50">
                            {member.displayName || member.displayName}
                          </p>
                          <p className="text-xs text-gray-500">{member.email}</p>
                        </div>
                      </div>
                      <Badge variant={role === "Owner" ? "default" : "outline"} className="text-[10px] whitespace-nowrap">
                        {role}
                      </Badge>
                    </div>
                  );
                })}

                <button 
                  onClick={() => navigate("members")}
                  className="w-full mt-4 py-2 text-sm font-medium text-primary-600 bg-primary-50 rounded-md hover:bg-primary-100 transition-colors"
                >
                  Manage Team
                </button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Calendar className="w-5 h-5 text-gray-400" />
                Timeline
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full bg-gray-50 dark:bg-gray-800 flex items-center justify-center shrink-0 border border-gray-100">
                    <CheckCircle2 className="w-4 h-4 text-primary-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-50">Created</p>
                    <p className="text-sm text-gray-500">
                      {formatAppDate(project.createdAt, user)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full bg-gray-50 dark:bg-gray-800 flex items-center justify-center shrink-0 border border-gray-100">
                    <Calendar className="w-4 h-4 text-blue-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-50">
                      Start Date
                    </p>
                    <p className="text-sm text-gray-500">
                      {project.startDate
                        ? formatAppDate(project.startDate, user)
                        : "Not set"}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full bg-gray-50 dark:bg-gray-800 flex items-center justify-center shrink-0 border border-gray-100">
                    <Clock className="w-4 h-4 text-amber-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-50">
                      Target Date
                    </p>
                    <p className="text-sm text-gray-500">
                      {project.targetDate
                        ? formatAppDate(project.targetDate, user)
                        : "Not set"}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
