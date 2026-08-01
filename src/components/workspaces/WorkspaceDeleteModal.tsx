import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "../ui/dialog";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { AlertTriangle, Loader2 } from "lucide-react";
import { useWorkspace } from "../../contexts/WorkspaceContext";
import { toast } from "sonner";
import { useAuth } from "../../contexts/AuthContext";
import { logActivity } from "../../lib/activity";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export function WorkspaceDeleteModal({ isOpen, onClose }: Props) {
  const { currentWorkspace, updateWorkspace } = useWorkspace();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [confirmationText, setConfirmationText] = useState("");

  if (!currentWorkspace || !user) return null;

  const isOwner = currentWorkspace.ownerId === user.id || user.isSystemAdmin;

  const handleDelete = async () => {
    if (!isOwner) {
      toast.error("Only the workspace owner can delete this workspace.");
      return;
    }
    
    if (confirmationText !== currentWorkspace.name) {
      toast.error("Workspace name does not match.");
      return;
    }

    try {
      setIsLoading(true);
      await updateWorkspace(currentWorkspace.id, { 
        status: "DELETED",
        isDeleted: true,
        deletedAt: new Date().toISOString(),
        deletedBy: user.id
      });
      await logActivity("WORKSPACE_DELETED", currentWorkspace.id, {
        userId: user.id,
        workspaceName: currentWorkspace.name,
      });
      toast.success("Workspace deleted successfully");
      onClose();
    } catch (err: any) {
      console.error("Delete error:", err);
      toast.error(err.message || "Failed to delete workspace");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-red-600">
            <AlertTriangle className="w-5 h-5" />
            Delete Workspace
          </DialogTitle>
          <DialogDescription className="pt-3 space-y-3">
            <p className="text-gray-900 dark:text-gray-50">
              You are about to delete <strong>{currentWorkspace.name}</strong>.
            </p>
            <div className="bg-red-50 text-red-800 p-3 rounded-md text-sm border border-red-100">
              <p className="font-semibold mb-2">Warning: This action will soft-delete the workspace.</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Workspace will be hidden from all active users.</li>
                <li>All related projects, tasks, and files will become inaccessible.</li>
                <li>Active members will lose access immediately.</li>
              </ul>
            </div>
            {!isOwner && (
              <p className="text-red-600 font-medium text-sm">
                Only the workspace owner can perform this action.
              </p>
            )}
            {isOwner && (
              <div className="space-y-2 mt-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Type <strong>{currentWorkspace.name}</strong> to confirm:
                </label>
                <Input 
                  value={confirmationText}
                  onChange={(e) => setConfirmationText(e.target.value)}
                  placeholder={currentWorkspace.name}
                  className="w-full"
                  disabled={isLoading}
                />
              </div>
            )}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="mt-4">
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button 
            variant="danger" 
            onClick={handleDelete}
            disabled={isLoading || !isOwner || confirmationText !== currentWorkspace.name}
          >
            {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
            Delete Workspace
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
