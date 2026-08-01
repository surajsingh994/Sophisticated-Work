import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "../ui/dialog";
import { Button } from "../ui/button";
import { RefreshCcw, Loader2 } from "lucide-react";
import { useWorkspace } from "../../contexts/WorkspaceContext";
import { toast } from "sonner";
import { useAuth } from "../../contexts/AuthContext";
import { logActivity } from "../../lib/activity";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export function WorkspaceRestoreModal({ isOpen, onClose }: Props) {
  const { currentWorkspace, updateWorkspace } = useWorkspace();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  if (!currentWorkspace || !user) return null;

  const isOwner = currentWorkspace.ownerId === user.id;

  const handleRestore = async () => {
    if (!isOwner) {
      toast.error("Only the workspace owner can restore this workspace.");
      return;
    }

    try {
      setIsLoading(true);
      await updateWorkspace(currentWorkspace.id, { status: "ACTIVE" });
      await logActivity("WORKSPACE_RESTORED", currentWorkspace.id, {
        userId: user.id,
        workspaceName: currentWorkspace.name,
      });
      toast.success("Workspace restored successfully");
      onClose();
    } catch (err: any) {
      console.error("Restore error:", err);
      toast.error(err.message || "Failed to restore workspace");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-primary-600">
            <RefreshCcw className="w-5 h-5" />
            Restore Workspace
          </DialogTitle>
          <DialogDescription className="pt-3 space-y-3">
            <p>
              Are you sure you want to restore <strong>{currentWorkspace.name}</strong>?
            </p>
            <div className="bg-primary-50 text-primary-800 p-3 rounded-md text-sm">
              <ul className="list-disc list-inside space-y-1">
                <li>Workspace will be visible in the active list.</li>
                <li>Members will regain full edit access.</li>
                <li>Projects and tasks will be un-frozen.</li>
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
            className="bg-primary-600 hover:bg-primary-700 text-white"
            onClick={handleRestore}
            disabled={isLoading || !isOwner}
          >
            {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
            Restore Workspace
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
