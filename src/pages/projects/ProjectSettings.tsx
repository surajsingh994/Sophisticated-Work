import React, { useState } from "react";
import { useNavigate, Routes, Route, NavLink, Navigate, useLocation } from "react-router-dom";
import type { Project, ProjectStatus, ProjectHealth } from "../../types";
import { useProjects } from "../../contexts/ProjectContext";
import { ProjectMembersPermissions } from "../../components/projects/ProjectMembersPermissions";
import { useAuth } from "../../contexts/AuthContext";
import { useMembers } from "../../contexts/MemberContext";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";


import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "../../components/ui/card";
import { Settings, Trash2, Archive, AlertTriangle, Lock, Users, Layout, Sliders, BarChart, Bell, Zap, Link as LinkIcon, Bot, Cpu, Target, Table, KanbanSquare, CheckSquare } from "lucide-react";
import { ProjectDeleteModal } from "../../components/projects/ProjectDeleteModal";
import { ProjectArchiveModal } from "../../components/projects/ProjectArchiveModal";
import { ProjectTasks } from "./ProjectTasks";
import { ProjectAnalytics } from "./ProjectAnalytics";
import { ProjectCustomViews } from "./ProjectCustomViews";
import { cn } from "../../lib/utils";

interface ProjectSettingsProps {
  project: Project;
}

export function ProjectSettings({ project }: ProjectSettingsProps) {
  const { updateProject, duplicateProject } = useProjects();
  const { user } = useAuth();
  const { members: employees } = useMembers();
  const navigate = useNavigate();
  const location = useLocation();

  const isOwner = user?.id === project.ownerId;
  const isManager = project.managerIds?.includes(user?.id || "");
  const canEdit = isOwner || isManager || user?.isSystemAdmin;
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: project.name || "",
    shortCode: project.shortCode || "",
    description: project.description || "",
    client: (project as any).client || "",
    department: project.department || "",
    brandColor: project.brandColor || "#3B82F6",
    icon: project.icon || "",
    coverImage: project.coverImage || "",
    status: project.status || "PLANNING",
    visibility: project.visibility || "PRIVATE",
    startDate: project.startDate ? new Date(project.startDate).toISOString().split('T')[0] : "",
    targetDate: project.targetDate ? new Date(project.targetDate).toISOString().split('T')[0] : "",
    budget: (project as any).budget || "",
    priority: project.priority || "MEDIUM",
    tags: project.tags?.join(", ") || "",
    timeZone: (project as any).timeZone || "UTC",
  });

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isArchiveModalOpen, setIsArchiveModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData({ ...formData, [name]: value });
  };

  const handleSaveGeneral = async () => {
    setIsSaving(true);
    try {
      await updateProject(project.id, {
        name: formData.name,
        shortCode: formData.shortCode,
        description: formData.description,
        client: formData.client,
        department: formData.department,
        brandColor: formData.brandColor,
        icon: formData.icon,
        coverImage: formData.coverImage,
        status: formData.status as ProjectStatus,
        visibility: formData.visibility as any,
      } as any);
      import("sonner").then(({ toast }) => toast.success("General settings saved"));
    } catch (error) {
      import("sonner").then(({ toast }) => toast.error("Failed to save settings"));
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveDetails = async () => {
    setIsSaving(true);
    try {
      await updateProject(project.id, {
        startDate: formData.startDate ? new Date(formData.startDate).toISOString() : undefined,
        targetDate: formData.targetDate ? new Date(formData.targetDate).toISOString() : undefined,
        budget: formData.budget,
        priority: formData.priority as any,
        tags: formData.tags.split(",").map(t => t.trim()).filter(Boolean),
        timeZone: formData.timeZone,
      } as any);
      import("sonner").then(({ toast }) => toast.success("Project details saved"));
    } catch (error) {
      import("sonner").then(({ toast }) => toast.error("Failed to save details"));
    } finally {
      setIsSaving(false);
    }
  };

  const handleInvite = async () => {
    if (!inviteEmail) return;
    try {
      const emp = employees.find(e => e.email.toLowerCase() === inviteEmail.toLowerCase());
      if (!emp) {
        import("sonner").then(({ toast }) => toast.error("User not found"));
        return;
      }
      if (project.memberIds.includes(emp.id)) {
        import("sonner").then(({ toast }) => toast.info("User is already a member"));
        return;
      }
      await updateProject(project.id, {
        memberIds: [...project.memberIds, emp.id]
      });
      import("sonner").then(({ toast }) => toast.success("Member added"));
      setInviteEmail("");
    } catch (e) {
      import("sonner").then(({ toast }) => toast.error("Failed to invite member"));
    }
  };

  const getMemberDetails = (memberId: string) => {
    if (memberId === user?.id) {
      return { name: user.name, email: user.email } as any;
    }
    const emp = employees.find(e => e.id === memberId || e.userId === memberId);
    if (emp) return { name: (emp.displayName || emp.firstName), email: emp.email };
    return { name: "Unknown User", email: "Unknown" };
  };

  const menuItems = [
    { id: "general", label: "General", icon: Settings, path: "" },
    { id: "details", label: "Project Details", icon: Layout, path: "details" },
    { id: "members", label: "Members & Permissions", icon: Users, path: "members" },
    { id: "views", label: "Views & Layout", icon: Sliders, path: "views" },
    { id: "tasks", label: "Task Settings", icon: CheckSquare, path: "tasks" },
    { id: "notifications", label: "Notifications", icon: Bell, path: "notifications" },
    { id: "automation", label: "Automation", icon: Zap, path: "automation" },
    { id: "ai", label: "AI Settings", icon: Bot, path: "ai" },
    { id: "integrations", label: "Integrations", icon: LinkIcon, path: "integrations" },
    { id: "analytics", label: "Analytics", icon: BarChart, path: "analytics" },
    { id: "advanced", label: "Advanced", icon: Cpu, path: "advanced" },
    { id: "danger", label: "Danger Zone", icon: AlertTriangle, path: "danger" },
  ];

  return (
    <div className="flex h-full w-full bg-gray-50 dark:bg-gray-900">
      <div className="w-64 border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 h-full flex-shrink-0 flex flex-col">
        <div className="p-4 border-b border-gray-200 dark:border-gray-800">
          <h2 className="font-semibold text-gray-900 dark:text-gray-50">Project Settings</h2>
          <p className="text-xs text-gray-500 mt-1">{project.name}</p>
        </div>
        <div className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
          {menuItems.map(item => (
            <NavLink
              key={item.id}
              to={item.path}
              end={item.path === ""}
              className={({ isActive }) => cn(
                "flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors",
                isActive 
                  ? "bg-primary-50 dark:bg-primary-900/10 text-primary-600" 
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-50"
              )}
            >
              <item.icon className={cn("w-4 h-4", item.id === "danger" && "text-red-500")} />
              <span className={item.id === "danger" ? "text-red-500" : ""}>{item.label}</span>
            </NavLink>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-8 relative">
        <Routes>
          <Route path="" element={
            <div className="max-w-2xl space-y-6 pb-24">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-50">General Settings</h2>
                <p className="text-sm text-gray-500 mt-1">Manage the fundamental details of your project.</p>
              </div>
              <Card>
                <CardContent className="p-6 space-y-4">
                  <div className="space-y-2">
                    <Label>Project Name</Label>
                    <Input name="name" value={formData.name} onChange={handleInputChange} />
                  </div>
                  <div className="space-y-2">
                    <Label>Project Code</Label>
                    <Input name="shortCode" value={formData.shortCode} onChange={handleInputChange} />
                  </div>
                  <div className="space-y-2">
                    <Label>Description</Label>
                    <textarea className="flex w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-800 dark:bg-gray-950 dark:ring-offset-gray-950 dark:placeholder:text-gray-400 dark:focus-visible:ring-gray-300" name="description" value={formData.description} onChange={handleInputChange} rows={3} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Client</Label>
                      <Input name="client" value={formData.client} onChange={handleInputChange} />
                    </div>
                    <div className="space-y-2">
                      <Label>Department</Label>
                      <Input name="department" value={formData.department} onChange={handleInputChange} />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Color (Hex)</Label>
                      <Input name="brandColor" value={formData.brandColor} onChange={handleInputChange} />
                    </div>
                    <div className="space-y-2">
                      <Label>Icon/Emoji</Label>
                      <Input name="icon" value={formData.icon} onChange={handleInputChange} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Cover Image URL</Label>
                    <Input name="coverImage" value={formData.coverImage} onChange={handleInputChange} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Status</Label>
                      <select value={formData.status} name="status" onChange={(e) => handleSelectChange("status", e.target.value)} className="flex h-10 w-full items-center justify-between rounded-md border border-gray-200 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-950 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-800 dark:bg-gray-950 dark:ring-offset-gray-950 dark:placeholder:text-gray-400 dark:focus:ring-gray-300">
                        
                          <option value="PLANNING">Planning</option>
                          <option value="ACTIVE">Active</option>
                          <option value="ON_HOLD">On Hold</option>
                          <option value="COMPLETED">Completed</option>
                          <option value="ARCHIVED">Archived</option>
                        </select>
                    </div>
                    <div className="space-y-2">
                      <Label>Visibility</Label>
                      <select value={formData.visibility} name="visibility" onChange={(e) => handleSelectChange("visibility", e.target.value)} className="flex h-10 w-full items-center justify-between rounded-md border border-gray-200 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-950 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-800 dark:bg-gray-950 dark:ring-offset-gray-950 dark:placeholder:text-gray-400 dark:focus:ring-gray-300">
                        
                          <option value="PRIVATE">Private</option>
                          <option value="PUBLIC">Public</option>
                        </select>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="bg-gray-50 dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 px-6 py-4 flex justify-end">
                  <Button onClick={handleSaveGeneral} disabled={isSaving || !canEdit}>Save Changes</Button>
                </CardFooter>
              </Card>
            </div>
          } />

          <Route path="details" element={
            <div className="max-w-2xl space-y-6 pb-24">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-50">Project Details</h2>
                <p className="text-sm text-gray-500 mt-1">Configure dates, budgets, and categorization.</p>
              </div>
              <Card>
                <CardContent className="p-6 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Start Date</Label>
                      <Input type="date" name="startDate" value={formData.startDate} onChange={handleInputChange} />
                    </div>
                    <div className="space-y-2">
                      <Label>Due Date</Label>
                      <Input type="date" name="targetDate" value={formData.targetDate} onChange={handleInputChange} />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Budget</Label>
                      <Input type="text" name="budget" placeholder="$0.00" value={formData.budget} onChange={handleInputChange} />
                    </div>
                    <div className="space-y-2">
                      <Label>Priority</Label>
                      <select value={formData.priority} name="priority" onChange={(e) => handleSelectChange("priority", e.target.value)} className="flex h-10 w-full items-center justify-between rounded-md border border-gray-200 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-950 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-800 dark:bg-gray-950 dark:ring-offset-gray-950 dark:placeholder:text-gray-400 dark:focus:ring-gray-300">
                        
                          <option value="LOW">Low</option>
                          <option value="MEDIUM">Medium</option>
                          <option value="HIGH">High</option>
                          <option value="CRITICAL">Critical</option>
                        </select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Tags (Comma separated)</Label>
                    <Input name="tags" placeholder="marketing, q3, launch" value={formData.tags} onChange={handleInputChange} />
                  </div>
                  <div className="space-y-2">
                    <Label>Time Zone</Label>
                    <Input name="timeZone" value={formData.timeZone} onChange={handleInputChange} />
                  </div>
                </CardContent>
                <CardFooter className="bg-gray-50 dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 px-6 py-4 flex justify-end">
                  <Button onClick={handleSaveDetails} disabled={isSaving || !canEdit}>Save Changes</Button>
                </CardFooter>
              </Card>
            </div>
          } />

          <Route path="members" element={<ProjectMembersPermissions project={project} />} />

          <Route path="tasks" element={
            <div className="max-w-2xl space-y-6 pb-24">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-50">Task Settings</h2>
                <p className="text-sm text-gray-500 mt-1">Configure default behaviors for tasks in this project.</p>
              </div>
              <Card>
                <CardContent className="p-6 flex items-center justify-center h-40 text-gray-500 text-sm">
                  Task defaults configuration module coming soon.
                </CardContent>
              </Card>
            </div>
          } />

          <Route path="views" element={
            <div className="space-y-8">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-50">Views & Layout</h2>
                <p className="text-sm text-gray-500 mt-1">Configure project views, board layouts, and data presentation.</p>
              </div>
              <ProjectCustomViews project={project} />
              <div className="h-[800px] overflow-hidden border border-gray-200 dark:border-gray-800 rounded-xl bg-white dark:bg-gray-950">
                <div className="p-4 border-b border-gray-200 dark:border-gray-800">
                  <h3 className="font-semibold text-gray-900 dark:text-white">Table Settings</h3>
                  <p className="text-sm text-gray-500">Configure table views and data presentation.</p>
                </div>
                <div className="p-4 h-full">
                  <ProjectTasks project={project} view="table" />
                </div>
              </div>
            </div>
          } />
          
          <Route path="analytics" element={<ProjectAnalytics project={project} />} />

          <Route path="notifications" element={
            <div className="max-w-2xl space-y-6 pb-24">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-50">Notifications</h2>
                <p className="text-sm text-gray-500 mt-1">Project notification preferences.</p>
              </div>
              <Card>
                <CardContent className="p-6 flex items-center justify-center h-40 text-gray-500 text-sm">
                  Notification settings module coming soon.
                </CardContent>
              </Card>
            </div>
          } />

          <Route path="automation" element={
            <div className="max-w-2xl space-y-6 pb-24">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-50">Automations</h2>
                <p className="text-sm text-gray-500 mt-1">Project automation rules.</p>
              </div>
              <Card>
                <CardContent className="p-6 flex items-center justify-center h-40 text-gray-500 text-sm">
                  Automation engine configuration coming soon.
                </CardContent>
              </Card>
            </div>
          } />

          <Route path="integrations" element={
            <div className="max-w-2xl space-y-6 pb-24">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-50">Integrations</h2>
                <p className="text-sm text-gray-500 mt-1">Connect third-party apps and services.</p>
              </div>
              <Card>
                <CardContent className="p-6 flex items-center justify-center h-40 text-gray-500 text-sm">
                  Integrations module coming soon.
                </CardContent>
              </Card>
            </div>
          } />

          <Route path="ai" element={
            <div className="max-w-2xl space-y-6 pb-24">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-50">AI Settings</h2>
                <p className="text-sm text-gray-500 mt-1">Configure AI features and recommendations.</p>
              </div>
                            <Card>
                <CardContent className="p-6 flex items-center justify-center h-40 text-gray-500 text-sm">
                  AI Project Health, AI Recommendations, and AI Summaries module coming soon.
                </CardContent>
              </Card>
            </div>
          } />

          <Route path="advanced" element={
            <div className="max-w-2xl space-y-6 pb-24">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-50">Advanced Settings</h2>
                <p className="text-sm text-gray-500 mt-1">Advanced project management actions.</p>
              </div>
              <Card>
                <CardContent className="p-6 space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-gray-50">Duplicate Project</h4>
                      <p className="text-sm text-gray-500 mt-1">Create a copy of this project, including its configuration.</p>
                    </div>
                    <Button variant="outline" onClick={async () => {
                      try {
                        await duplicateProject(project.id);
                        import("sonner").then(({ toast }) => toast.success("Project duplicated"));
                      } catch (e) {
                        import("sonner").then(({ toast }) => toast.error("Failed to duplicate"));
                      }
                    }}>Duplicate</Button>
                  </div>
                  <div className="border-t border-gray-100 dark:border-gray-800" />
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-gray-50">Transfer Ownership</h4>
                      <p className="text-sm text-gray-500 mt-1">Transfer this project to another user.</p>
                    </div>
                    <Button variant="outline" disabled>Transfer</Button>
                  </div>
                  <div className="border-t border-gray-100 dark:border-gray-800" />
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-gray-50">Export Project</h4>
                      <p className="text-sm text-gray-500 mt-1">Export project data as CSV or JSON.</p>
                    </div>
                    <Button variant="outline" disabled>Export</Button>
                  </div>
                  <div className="border-t border-gray-100 dark:border-gray-800" />
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-gray-50">Project ID</h4>

                      <p className="text-sm text-gray-500 mt-1">Use this ID for API integrations.</p>
                    </div>
                    <code className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded text-xs">{project.id}</code>
                  </div>
                </CardContent>
              </Card>
            </div>
          } />

          <Route path="danger" element={
            <div className="max-w-2xl space-y-6 pb-24">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-50">Danger Zone</h2>
                <p className="text-sm text-gray-500 mt-1">Irreversible and destructive actions.</p>
              </div>
              <Card className="border-red-200">
                <CardHeader className="bg-red-50 dark:bg-red-900/10 rounded-t-xl border-b border-red-100 dark:border-red-900/20">
                  <CardTitle className="text-red-700 dark:text-red-400 flex items-center gap-2 text-base">
                    <AlertTriangle className="w-5 h-5" />
                    Danger Zone
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-gray-50 flex items-center gap-2">
                        Archive Project
                        {!isOwner && <Lock className="w-3.5 h-3.5 text-gray-400" />}
                      </h4>
                      <p className="text-sm text-gray-500 mt-1">
                        Mark this project as archived. It will be hidden from default views but can be restored later.
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => setIsArchiveModalOpen(true)}
                      disabled={!isOwner}
                      className="shrink-0 gap-2 border-gray-200 dark:border-gray-700 hover:bg-gray-50 text-gray-700"
                    >
                      <Archive className="w-4 h-4" />
                      Archive Project
                    </Button>
                  </div>
                  <div className="border-t border-gray-100 dark:border-gray-800" />
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-gray-50 flex items-center gap-2">
                        Delete Project
                        {!isOwner && <Lock className="w-3.5 h-3.5 text-gray-400" />}
                      </h4>
                      <p className="text-sm text-gray-500 mt-1">
                        Permanently remove this project and all its data. This action cannot be undone.
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => setIsDeleteModalOpen(true)}
                      disabled={!isOwner}
                      className="shrink-0 gap-2 border-red-200 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete Project
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          } />
          
          <Route path="*" element={<Navigate to="" replace />} />
        </Routes>
      </div>
      
      <ProjectDeleteModal 
        project={project}
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
      />
      
      <ProjectArchiveModal 
        project={project}
        isOpen={isArchiveModalOpen}
        onClose={() => setIsArchiveModalOpen(false)}
      />
    </div>
  );
}
