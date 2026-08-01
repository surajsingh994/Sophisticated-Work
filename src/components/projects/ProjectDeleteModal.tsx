import React from "react";
import type { Project } from "../../types";
import { useProjects } from "../../contexts/ProjectContext";
import { useTasks } from "../../contexts/TaskContext";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "../ui/dialog";
import { Button } from "../ui/button";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { AlertTriangle } from "lucide-react";

interface ProjectDeleteModalProps {
  project: Project;
  isOpen: boolean;
  onClose: () => void;
}

export function ProjectDeleteModal({ project, isOpen, onClose }: ProjectDeleteModalProps) {
  const { deleteProject } = useProjects();
  const { getProjectTasks } = useTasks();
  const navigate = useNavigate();

  const taskCount = getProjectTasks(project.id).length;
  const memberCount = project.memberIds.length;

  const [isLoading, setIsLoading] = React.useState(false);

  const handleDelete = async () => {
    setIsLoading(true);
    try {
      await deleteProject(project.id);
      toast.success("Project deleted successfully.");
      onClose();
      navigate("/projects", { replace: true });
    } catch (error) {
      toast.error("Failed to delete project. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-red-600">
            <AlertTriangle className="w-5 h-5" />
            Delete Project
          </DialogTitle>
          <DialogDescription>
            Are you sure you want to delete <strong>{project.name}</strong>? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4 space-y-4">
          <div className="bg-red-50 p-4 rounded-lg border border-red-100">
            <p className="text-sm text-red-800 font-medium mb-2">
              Warning: You are about to permanently delete this project.
            </p>
            <ul className="list-disc pl-5 text-sm text-red-700 space-y-1">
              <li>{taskCount} task{taskCount !== 1 ? 's' : ''} will be permanently removed.</li>
              <li>{memberCount} team member{memberCount !== 1 ? 's' : ''} will lose access.</li>
              <li>All project files, activity history, and settings will be lost.</li>
            </ul>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button 
            className="bg-red-600 text-white hover:bg-red-700" 
            onClick={handleDelete}
            disabled={isLoading}
          >
            {isLoading ? "Deleting..." : "Delete Project"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
