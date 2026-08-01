import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useOrganization } from "../../contexts/OrganizationContext";
import { useProjects } from "../../contexts/ProjectContext";
import { useTasks } from "../../contexts/TaskContext";
import { Avatar, AvatarFallback, AvatarImage } from "../../components/ui/avatar";
import { Button } from "../../components/ui/button";
import { ArrowLeft, Settings, Users, Folder, Activity, Trash2, Archive, CheckSquare } from "lucide-react";
import { cn } from "../../lib/utils";
import { AddMemberModal } from "./AddMemberModal";
import { ProjectCard } from "../../components/projects/ProjectCard";
import { TaskRow } from "../../components/tasks/TaskRow";

export function TeamDashboard() {
  const { teamId } = useParams<{ teamId: string }>();
  const navigate = useNavigate();
  const { getTeam, getTeamMembers, deleteTeam, archiveTeam, getEmployee, teamMembers, removeTeamMember, updateTeam, updateTeamMemberRole, invitations, cancelInvitation } = useOrganization();
  const { projects } = useProjects();
  const { tasks, updateTask } = useTasks();
  
  const [activeTab, setActiveTab] = useState<"overview" | "members" | "projects" | "settings">("overview");
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);

  if (!teamId) return null;
  const team = getTeam(teamId);
  if (!team) {
    return (
      <div className="p-8 flex flex-col items-center justify-center text-center">
        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-50 mb-2">Team Not Found</h2>
        <Button onClick={() => navigate("/teams")}>Back to Teams</Button>
      </div>
    );
  }

  const members = getTeamMembers(team.id);
  const memberIds = members.map(m => m.userId);
  const lead = team.leadId ? getEmployee(team.leadId) : undefined;

  const teamProjects = projects.filter(p => p.memberIds.some(id => memberIds.includes(id)));
  const teamTasks = tasks.filter(t => t.assigneeId && memberIds.includes(t.assigneeId) && t.status !== "DELETED");

  const completedTasks = teamTasks.filter(t => t.status === "COMPLETED");
  const activeTasks = teamTasks.filter(t => t.status !== "COMPLETED");
  
  const handleDelete = async () => {
    if (confirm("Are you sure you want to delete this team?")) {
      await deleteTeam(team.id);
      navigate("/teams");
    }
  };

  const handleArchive = async () => {
    if (confirm("Are you sure you want to archive this team?")) {
      await archiveTeam(team.id);
      navigate("/teams");
    }
  };

  const handleRemoveMember = async (userId: string) => {
    const memberDoc = teamMembers.find(m => m.teamId === team.id && m.userId === userId);
    if (memberDoc && confirm("Remove this member from the team?")) {
      await removeTeamMember(memberDoc.id);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-900 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex-none px-6 py-6 border-b border-gray-200 dark:border-gray-700">
        <button
          onClick={() => navigate("/teams")}
          className="flex items-center text-sm text-gray-500 hover:text-gray-900 dark:text-gray-50 mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Directory
        </button>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <Avatar className="w-16 h-16 border-2 border-white shadow-sm rounded-xl">
              <AvatarFallback className="bg-primary-50 text-primary-700 font-bold rounded-xl text-xl">
                {team.name.substring(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-50">{team.name}</h1>
              <p className="text-gray-500 mt-1">{team.description || "No description provided."}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" className="gap-2" onClick={handleArchive}>
              <Archive className="w-4 h-4" /> Archive
            </Button>
            <Button variant="outline" className="gap-2 text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200" onClick={handleDelete}>
              <Trash2 className="w-4 h-4" /> Delete
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-6 mt-8">
          {[
            { id: "overview", label: "Overview", icon: Activity },
            { id: "members", label: "Members", icon: Users },
            { id: "projects", label: "Projects", icon: Folder },
            { id: "settings", label: "Settings", icon: Settings },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={cn(
                  "pb-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2",
                  activeTab === tab.id
                    ? "border-primary-500 text-primary-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-300",
                )}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-800/50 p-6">
        {activeTab === "overview" && (
          <div className="max-w-4xl space-y-6">
            <div className="grid grid-cols-4 gap-4">
              <div className="bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                <p className="text-sm text-gray-500 mb-1">Total Members</p>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-50">{members.length}</h3>
              </div>
              <div className="bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                <p className="text-sm text-gray-500 mb-1">Active Projects</p>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-50">{teamProjects.length}</h3>
              </div>
              <div className="bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                <p className="text-sm text-gray-500 mb-1">Active Tasks</p>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-50">{activeTasks.length}</h3>
              </div>
              <div className="bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                <p className="text-sm text-gray-500 mb-1">Team Lead</p>
                {lead ? (
                  <div className="flex items-center gap-2 mt-1">
                    <Avatar className="w-6 h-6">
                      <AvatarImage src={lead.avatarUrl || undefined} />
                      <AvatarFallback>{lead.name.substring(0, 2)}</AvatarFallback>
                    </Avatar>
                    <span className="font-medium text-gray-900 dark:text-gray-50 truncate">{lead.name}</span>
                  </div>
                ) : (
                  <span className="text-gray-400 italic">Unassigned</span>
                )}
              </div>
            </div>
            
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-800">
                <h3 className="font-medium text-gray-900 dark:text-gray-50">Recent Tasks</h3>
              </div>
              <div className="divide-y divide-gray-100">
                {activeTasks.slice(0, 5).map(task => {
                  const project = projects.find(p => p.id === task.projectId);
                  if (!project) return null;
                  return (
                    <TaskRow
                      key={task.id}
                      task={task}
                      project={project}
                      isSelected={false}
                      onClick={() => navigate(`/projects/${project.id}/tasks/${task.id}`)}
                    />
                  );
                })}
                {activeTasks.length === 0 && (
                  <div className="p-8 text-center text-gray-500">No active tasks assigned to team members.</div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === "projects" && (
          <div className="space-y-6">
            <h3 className="font-medium text-gray-900 dark:text-gray-50">Projects involving team members</h3>
            {teamProjects.length === 0 ? (
               <div className="p-8 text-center text-gray-500 bg-white dark:bg-gray-900 border border-dashed border-gray-300 dark:border-gray-600 rounded-xl">
                 No projects found for this team's members.
               </div>
            ) : (
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                 {teamProjects.map(project => (
                   <ProjectCard key={project.id} project={project} viewMode="compact" />
                 ))}
               </div>
            )}
          </div>
        )}

        {activeTab === "members" && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-800">
                <h3 className="font-medium text-gray-900 dark:text-gray-50">Team Members</h3>
                <Button size="sm" onClick={() => setIsAddMemberOpen(true)} className="bg-primary-600 text-white hover:bg-primary-700">Add Member</Button>
              </div>
              <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                {members.length === 0 ? (
                  <li className="px-4 py-8 text-center text-gray-500 text-sm">No members in this team yet.</li>
                ) : (
                  members.map(member => {
                    const memberDoc = teamMembers.find(m => m.teamId === team.id && m.userId === member.id);
                    return (
                      <li key={member.id} className="px-4 py-3 flex items-center justify-between hover:bg-gray-50 dark:bg-gray-800 transition-colors">
                        <div className="flex items-center gap-3">
                          <Avatar className="w-8 h-8">
                            <AvatarImage src={member.avatarUrl || undefined} />
                            <AvatarFallback>{member.name.substring(0, 2)}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-sm font-medium text-gray-900 dark:text-gray-50">{member.name}</p>
                            <p className="text-xs text-gray-500">{member.email}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <select
                            value={memberDoc?.role || "MEMBER"}
                            onChange={(e) => {
                              if (memberDoc) {
                                updateTeamMemberRole(memberDoc.id, e.target.value as any);
                              }
                            }}
                            className="text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 px-2 py-1 rounded-md border-0 cursor-pointer hover:bg-gray-200"
                          >
                            <option value="OWNER">Owner</option>
                            <option value="ADMIN">Admin</option>
                            <option value="MANAGER">Manager</option>
                            <option value="MEMBER">Member</option>
                            <option value="GUEST">Guest</option>
                          </select>
                          <Button variant="ghost" size="sm" onClick={() => handleRemoveMember(member.id)} className="text-red-600 hover:text-red-700 hover:bg-red-50">Remove</Button>
                        </div>
                      </li>
                    )
                  })
                )}
              </ul>
            </div>

            {invitations.filter(i => i.teamId === team.id && i.status === "PENDING").length > 0 && (
              <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
                <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-800">
                  <h3 className="font-medium text-gray-900 dark:text-gray-50">Pending Invitations</h3>
                </div>
                <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                  {invitations.filter(i => i.teamId === team.id && i.status === "PENDING").map(inv => (
                    <li key={inv.id} className="px-4 py-3 flex items-center justify-between hover:bg-gray-50 dark:bg-gray-800 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-400">
                          <Users className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-gray-50">{inv.email}</p>
                          <p className="text-xs text-gray-500">Invited to join as {inv.role.toLowerCase()}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm" onClick={() => cancelInvitation(inv.id)} className="text-red-600 hover:text-red-700 hover:bg-red-50">Cancel</Button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
        {activeTab === "settings" && (
          <div className="max-w-2xl bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm p-6 space-y-6">
            <h3 className="font-medium text-gray-900 dark:text-gray-50 border-b border-gray-200 dark:border-gray-700 pb-4 mb-4">Team Settings</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Team Name</label>
              <input
                type="text"
                value={team.name}
                onChange={(e) => updateTeam(team.id, { name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
              <textarea
                value={team.description || ""}
                onChange={(e) => updateTeam(team.id, { description: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Visibility</label>
                <select
                  value={team.visibility}
                  onChange={(e) => updateTeam(team.id, { visibility: e.target.value as "PUBLIC" | "PRIVATE" })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="PUBLIC">Public</option>
                  <option value="PRIVATE">Private</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Status</label>
                <select
                  value={team.status}
                  onChange={(e) => updateTeam(team.id, { status: e.target.value as "ACTIVE" | "INACTIVE" })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                </select>
              </div>
            </div>
            
            <p className="text-xs text-gray-500 pt-4">Changes save automatically.</p>
          </div>
        )}
      </div>

      <AddMemberModal
        isOpen={isAddMemberOpen}
        onClose={() => setIsAddMemberOpen(false)}
        teamId={team.id}
      />
    </div>
  );
}
