import React from "react";
import type { Project } from "../../types";
import { useProjects } from "../../contexts/ProjectContext";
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
import { Archive } from "lucide-react";

interface ProjectArchiveModalProps {
  project: Project;
  isOpen: boolean;
  onClose: () => void;
}

export function ProjectArchiveModal({ project, isOpen, onClose }: ProjectArchiveModalProps) {
  const { updateProject } = useProjects();
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = React.useState(false);

  const handleArchive = async () => {
    setIsLoading(true);
    try {
      await updateProject(project.id, { status: "ARCHIVED", isArchived: true });
      toast.success("Project archived successfully.");
      onClose();
      navigate("/projects");
    } catch (error) {
      toast.error("Failed to archive project. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Archive className="w-5 h-5 text-gray-500" />
            Archive Project
          </DialogTitle>
          <DialogDescription>
            Are you sure you want to archive <strong>{project.name}</strong>?
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
            Archiving a project will:
          </p>
          <ul className="list-disc pl-5 text-sm text-gray-600 dark:text-gray-400 space-y-1">
            <li>Move it out of your active projects list.</li>
            <li>Keep all tasks, files, and comments intact.</li>
            <li>Retain all team members' access.</li>
          </ul>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-4">
            You can restore archived projects at any time.
          </p>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button 
            className="bg-gray-900 text-white hover:bg-gray-800" 
            onClick={handleArchive}
            disabled={isLoading}
          >
            {isLoading ? "Archiving..." : "Archive Project"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
