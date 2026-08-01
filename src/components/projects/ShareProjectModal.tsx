import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "../ui/dialog";
import { Button } from "../ui/button";
import type { Project } from "../../types";
import { ProjectAssignment } from "../shared/ProjectAssignment";
import { Copy, Globe, Lock } from "lucide-react";
import { toast } from "sonner";
import { useProjects } from "../../contexts/ProjectContext";

interface ShareProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: Project;
}

export function ShareProjectModal({ isOpen, onClose, project }: ShareProjectModalProps) {
  const { updateProject } = useProjects();
  const [isCopied, setIsCopied] = useState(false);

  const toggleVisibility = async () => {
    try {
      await updateProject(project.id, { 
        visibility: project.visibility === "PUBLIC" ? "PRIVATE" : "PUBLIC" 
      });
      toast.success("Project visibility updated");
    } catch (e) {
      toast.error("Failed to update visibility");
    }
  };

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setIsCopied(true);
    toast.success("Link copied to clipboard");
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Share Project</DialogTitle>
          <DialogDescription>
            Manage who has access to {project.name}.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <div className="flex items-center justify-between p-3 border rounded-lg bg-gray-50 dark:bg-gray-800">
            <div className="flex items-center gap-3">
              {project.visibility === "PUBLIC" ? (
                <Globe className="w-5 h-5 text-green-600" />
              ) : (
                <Lock className="w-5 h-5 text-gray-500" />
              )}
              <div>
                <p className="font-medium text-sm">
                  {project.visibility === "PUBLIC" ? "Workspace Access" : "Private Access"}
                </p>
                <p className="text-xs text-gray-500">
                  {project.visibility === "PUBLIC" 
                    ? "Anyone in the workspace can view this project." 
                    : "Only assigned members can access this project."}
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={toggleVisibility}>
              Change
            </Button>
          </div>

          <div className="space-y-2">
            <h4 className="text-sm font-medium">Assign Members</h4>
            <ProjectAssignment mode="project" targetId={project.id} autoSync={true} />
          </div>

          <div className="pt-4 border-t flex justify-between items-center">
            <Button variant="outline" className="gap-2" onClick={copyLink}>
              <Copy className="w-4 h-4" />
              {isCopied ? "Copied!" : "Copy Link"}
            </Button>
            <Button onClick={onClose}>Done</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
