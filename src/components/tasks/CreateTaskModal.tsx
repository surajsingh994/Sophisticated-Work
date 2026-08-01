import React, { useState, useEffect } from "react";
import { useTasks } from "../../contexts/TaskContext";
import { useProjects } from "../../contexts/ProjectContext";
import { useWorkspace } from "../../contexts/WorkspaceContext";
import { useAuth } from "../../contexts/AuthContext";
import { useMembers } from "../../contexts/MemberContext";
import type { Project, TaskPriority, TaskStatus } from "../../types";
import { AssigneeSelect, AssigneeData } from "./AssigneeSelect";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "../ui/dialog";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Plus, Trash2, GripVertical } from "lucide-react";

interface CreateTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  project?: Project;
  defaultSectionId?: string;
}

export function CreateTaskModal({
  isOpen,
  onClose,
  project,
  defaultSectionId,
}: CreateTaskModalProps) {
  const { addTask, getProjectSections } = useTasks();
  const { projects } = useProjects();
  const { currentWorkspace } = useWorkspace();
  const { user } = useAuth();
  
  const { getProjectTasks } = useTasks();
  const { members: employees } = useMembers();
  const activeEmployees = employees.filter(e => e.status === "ACTIVE");
  const [projectId, setProjectId] = useState<string>(project?.id || "");
  const sections = projectId ? getProjectSections(projectId) : [];
  const projectTasks = projectId ? getProjectTasks(projectId) : [];

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [sectionId, setSectionId] = useState<string>(defaultSectionId || "");
  useEffect(() => { if (isOpen && defaultSectionId) setSectionId(defaultSectionId); }, [isOpen, defaultSectionId]);
  const [priority, setPriority] = useState<TaskPriority>("MEDIUM");
  const [status, setStatus] = useState<TaskStatus>("TODO");
  const [assigneeData, setAssigneeData] = useState<AssigneeData | null>(null);
  const [assigneeId, setAssigneeId] = useState<string>("");
  const [startDate, setStartDate] = useState<string>("");
  const [dueDate, setDueDate] = useState<string>("");
  const [estimatedMinutes, setEstimatedMinutes] = useState<string>("");
  const [parentId, setParentId] = useState<string>("");
  const [tags, setTags] = useState<string>("");
  const [subtasks, setSubtasks] = useState<{ id: string; title: string }[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (project?.id) {
      setProjectId(project.id);
    }
  }, [project?.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !currentWorkspace || !user) return;

    setIsLoading(true);
    try {
      const createdTaskId = await addTask({
        workspaceId: currentWorkspace.id,
        projectId: projectId || undefined,
        title,
        description,
        sectionId: sectionId || undefined,
        parentId: parentId || undefined,
        priority,
        status,
        followerIds: [],
        assigneeId: assigneeData?.uid || assigneeId || undefined,
        assigneeUid: assigneeData?.uid || undefined,
        assigneeName: assigneeData?.name || undefined,
        assigneeEmail: assigneeData?.email || undefined,
        assignedBy: assigneeData?.uid ? user?.id : undefined,
        assignedAt: assigneeData?.uid ? new Date().toISOString() : undefined,
        reporterId: user.id,
        tags: tags.split(",").map(t => t.trim()).filter(Boolean),
        startDate: startDate ? new Date(startDate).toISOString() : undefined,
        dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
        estimatedMinutes: estimatedMinutes ? parseInt(estimatedMinutes, 10) : undefined,
        isFavorite: false,
        isArchived: false,
      });

      if (createdTaskId) {
        const validSubtasks = subtasks.filter(s => s.title.trim());
        if (validSubtasks.length > 0) {
          await Promise.all(validSubtasks.map(s => addTask({
            workspaceId: currentWorkspace.id,
            projectId: projectId || undefined,
            title: s.title.trim(),
            description: "",
            sectionId: sectionId || undefined,
            parentId: createdTaskId,
            priority: "MEDIUM",
            status: "TODO",
            followerIds: [],
            assigneeId: assigneeData?.uid || assigneeId || undefined,
            assigneeUid: assigneeData?.uid || undefined,
            assigneeName: assigneeData?.name || undefined,
            assigneeEmail: assigneeData?.email || undefined,
            assignedBy: assigneeData?.uid ? user?.id : undefined,
            assignedAt: assigneeData?.uid ? new Date().toISOString() : undefined,
            reporterId: user.id,
            tags: [],
            isFavorite: false,
            isArchived: false,
          })));
        }
      }

      // Reset and close
      setTitle("");
      setDescription("");
      setSectionId("");
      setParentId("");
      setPriority("MEDIUM");
      setStatus("TODO");
      setAssigneeId(user.id);
      setStartDate("");
      setDueDate("");
      setEstimatedMinutes("");
      setTags("");
      setSubtasks([]);
      onClose();
      import("sonner").then(({ toast }) => toast.success("Task created successfully"));
    } catch (e) {
      console.error(e);
      import("sonner").then(({ toast }) => toast.error("Failed to create task"));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[1000px] w-full h-[100dvh] sm:h-auto sm:max-h-[90vh] flex flex-col gap-0 p-0 overflow-hidden rounded-none sm:rounded-2xl border-0 sm:border">
        <DialogHeader className="px-6 py-4 border-b border-gray-100 shrink-0 bg-white dark:bg-gray-900">
          <DialogTitle className="text-xl">Create New Task</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden min-h-0">
          <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 min-h-0">
            {!project && (
              <div className="space-y-2">
                <Label htmlFor="project">Project (Optional)</Label>
                <select
                  id="project"
                  className="flex h-10 w-full rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                >
                  <option value="">No Project (Workspace Task)</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="title">
                Task Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="title"
                placeholder="e.g. Design new landing page"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                autoFocus
                className="text-lg py-6"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <textarea
                id="description"
                className="flex min-h-[120px] w-full rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-3 text-sm placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-y"
                placeholder="Add details, links, or instructions..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="assignee">Assignee</Label>
                <AssigneeSelect
                  value={assigneeData?.uid || assigneeId}
                  onChange={(data) => {
                    setAssigneeData(data);
                    setAssigneeId(data?.uid || "");
                  }}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <select
                  id="status"
                  className="flex h-10 w-full rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as TaskStatus)}
                >
                  <option value="TODO">To Do</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="IN_REVIEW">In Review</option>
                  <option value="WAITING">Waiting</option>
                  <option value="BLOCKED">Blocked</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="section">Section</Label>
                <select
                  id="section"
                  className="flex h-10 w-full rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                  value={sectionId}
                  onChange={(e) => setSectionId(e.target.value)}
                >
                  <option value="">No Section</option>
                  {sections.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="priority">Priority</Label>
                <select
                  id="priority"
                  className="flex h-10 w-full rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TaskPriority)}
                >
                  <option value="CRITICAL">Critical</option>
                  <option value="HIGH">High</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="LOW">Low</option>
                  <option value="NONE">None</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label htmlFor="startDate">Start Date</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dueDate">Due Date</Label>
                <Input
                  id="dueDate"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="estimatedMinutes">Est. Time (min)</Label>
                <Input
                  id="estimatedMinutes"
                  type="number"
                  min="0"
                  value={estimatedMinutes}
                  onChange={(e) => setEstimatedMinutes(e.target.value)}
                  placeholder="e.g. 60"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="parentId">Parent Task (Optional)</Label>
                <select
                  id="parentId"
                  className="flex h-10 w-full rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                  value={parentId}
                  onChange={(e) => setParentId(e.target.value)}
                >
                  <option value="">None</option>
                  {projectTasks.filter(t => t.status !== "DELETED").map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="tags">Tags (comma separated)</Label>
                <Input
                  id="tags"
                  placeholder="frontend, urgent..."
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-3 pt-6 border-t border-gray-100">
              <Label className="text-base font-medium">Subtasks</Label>
              <div className="space-y-3">
                {subtasks.map((subtask, index) => (
                  <div key={subtask.id} className="flex items-center gap-2 group">
                    <div className="text-gray-300 cursor-grab hover:text-gray-500 p-1">
                      <GripVertical className="w-4 h-4" />
                    </div>
                    <div className="w-4 h-4 rounded border border-gray-300 dark:border-gray-600 shrink-0 bg-white dark:bg-gray-900" />
                    <Input
                      placeholder="Subtask name"
                      value={subtask.title}
                      onChange={(e) => {
                        const newSubtasks = [...subtasks];
                        newSubtasks[index].title = e.target.value;
                        setSubtasks(newSubtasks);
                      }}
                      className="flex-1 h-10"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="opacity-0 group-hover:opacity-100 h-9 w-9 p-0 text-gray-400 hover:text-red-600 hover:bg-red-50"
                      onClick={() => {
                        setSubtasks(subtasks.filter((s) => s.id !== subtask.id));
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:text-gray-50 mt-2"
                onClick={() => {
                  setSubtasks([...subtasks, { id: Date.now().toString(), title: "" }]);
                }}
              >
                <Plus className="w-4 h-4 mr-2" /> Add Subtask
              </Button>
            </div>
          </div>

          <DialogFooter className="px-6 py-4 border-t border-gray-100 shrink-0 bg-gray-50 dark:bg-gray-800/80 backdrop-blur-sm sm:rounded-b-2xl">
            <Button type="button" variant="outline" onClick={onClose} disabled={isLoading} className="w-full sm:w-auto h-10">
              Cancel
            </Button>
            <Button type="submit" disabled={!title || isLoading} className="w-full sm:w-auto h-10">
              {isLoading ? "Creating..." : "Create Task"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
