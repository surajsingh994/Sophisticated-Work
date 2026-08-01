import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "../ui/dialog";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { AlertTriangle, Archive, Loader2 } from "lucide-react";
import { useWorkspace } from "../../contexts/WorkspaceContext";
import { toast } from "sonner";
import { useAuth } from "../../contexts/AuthContext";
import { logActivity } from "../../lib/activity";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export function WorkspaceArchiveModal({ isOpen, onClose }: Props) {
  const { currentWorkspace, updateWorkspace } = useWorkspace();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  if (!currentWorkspace || !user) return null;

  const isOwner = currentWorkspace.ownerId === user.id || user.isSystemAdmin;

  const handleArchive = async () => {
    if (!isOwner) {
      toast.error("Only the workspace owner can archive this workspace.");
      return;
    }

    try {
      setIsLoading(true);
      await updateWorkspace(currentWorkspace.id, { 
        status: "ARCHIVED",
        isArchived: true,
        archivedAt: new Date().toISOString()
      });
      await logActivity("WORKSPACE_ARCHIVED", currentWorkspace.id, {
        userId: user.id,
        workspaceName: currentWorkspace.name,
      });
      toast.success("Workspace archived successfully");
      onClose();
      // The current workspace will be cleared by the context since it's removed from active list (if we modify context correctly)
    } catch (err: any) {
      console.error("Archive error:", err);
      toast.error(err.message || "Failed to archive workspace");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-amber-600">
            <Archive className="w-5 h-5" />
            Archive Workspace
          </DialogTitle>
          <DialogDescription className="pt-3 space-y-3">
            <p>
              Are you sure you want to archive <strong>{currentWorkspace.name}</strong>?
            </p>
            <div className="bg-amber-50 text-amber-800 p-3 rounded-md text-sm">
              <ul className="list-disc list-inside space-y-1">
                <li>Workspace will be hidden from the active list.</li>
                <li>All projects, tasks, and files will be frozen.</li>
                <li>Members will no longer be able to make changes.</li>
                <li>You can restore it later if needed.</li>
              </ul>
            </div>
            {!isOwner && (
              <p className="text-red-600 font-medium text-sm">
                Only the workspace owner can perform this action.
              </p>
            )}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="mt-4">
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button 
            variant="default" 
            className="bg-amber-600 hover:bg-amber-700 text-white"
            onClick={handleArchive}
            disabled={isLoading || !isOwner}
          >
            {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
            Archive Workspace
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
