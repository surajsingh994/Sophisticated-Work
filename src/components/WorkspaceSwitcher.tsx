import React, { useState } from "react";
import { useWorkspace } from "../contexts/WorkspaceContext";
import { useAuth } from "../contexts/AuthContext";
import { useAdmin } from "../contexts/AdminContext";
import { Check, ChevronsUpDown, Plus, Settings, LogOut, Loader2, Building } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Button } from "./ui/button";
import { useNavigate } from "react-router-dom";
import { cn } from "../lib/utils";
import { Input } from "./ui/input";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";

export function WorkspaceSwitcher() {
  const { workspaces, currentWorkspace, setCurrentWorkspace, createWorkspace, isLoading } = useWorkspace();
  const { user } = useAuth();
  const { hasPermission } = useAdmin();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [showNewWorkspaceDialog, setShowNewWorkspaceDialog] = useState(false);
  
  const [newWorkspaceName, setNewWorkspaceName] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const handleCreateWorkspace = async () => {
    if (!newWorkspaceName.trim()) return;
    setIsCreating(true);
    try {
      await createWorkspace({ name: newWorkspaceName });
      toast.success("Workspace created successfully");
      setShowNewWorkspaceDialog(false);
      setNewWorkspaceName("");
      setOpen(false);
      navigate("/");
    } catch (error) {
      console.error(error);
      toast.error("Failed to create workspace");
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <>
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            role="combobox"
            aria-expanded={open}
            aria-label="Select a workspace"
            className={cn(
              "w-[200px] justify-between p-2 h-auto text-left flex items-center gap-2 hover:bg-gray-100 dark:bg-gray-800",
            )}
          >
            <div className="flex items-center gap-2 overflow-hidden">
              <div className="w-6 h-6 rounded bg-primary-100 flex items-center justify-center shrink-0">
                <Building className="w-3.5 h-3.5 text-primary-700" />
              </div>
              <div className="flex flex-col truncate">
                <span className="text-sm font-semibold text-gray-900 dark:text-gray-50 truncate">
                  {currentWorkspace?.name || "Select Workspace"}
                </span>
                <span className="text-xs text-gray-500 capitalize">
                  {currentWorkspace?.plan?.toLowerCase() || "Plan"}
                </span>
              </div>
            </div>
            <ChevronsUpDown className="ml-auto h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-[240px] p-0" align="start">
          <DropdownMenuLabel className="text-xs font-normal text-gray-500 uppercase px-3 py-2">
            Workspaces
          </DropdownMenuLabel>
          
          <div className="max-h-[300px] overflow-y-auto py-1">
            {isLoading ? (
              <div className="flex justify-center p-4">
                <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
              </div>
            ) : workspaces.length === 0 ? (
              <div className="px-3 py-2 text-sm text-gray-500 text-center">
                No workspaces found
              </div>
            ) : (
              <>
                {workspaces.filter(w => w.status !== "ARCHIVED").map((workspace) => (
                  <DropdownMenuItem
                    key={workspace.id}
                    onSelect={() => {
                      setCurrentWorkspace(workspace);
                      setOpen(false);
                    }}
                    className="px-3 py-2 cursor-pointer focus:bg-gray-100 dark:bg-gray-800 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2 truncate">
                      <div className="w-6 h-6 rounded bg-gray-100 dark:bg-gray-800 flex items-center justify-center shrink-0">
                        {workspace.name.substring(0, 1).toUpperCase()}
                      </div>
                      <span className="truncate">{workspace.name}</span>
                    </div>
                    {currentWorkspace?.id === workspace.id && (
                      <Check className="w-4 h-4 text-primary-600" />
                    )}
                  </DropdownMenuItem>
                ))}
                
                {workspaces.filter(w => w.status === "ARCHIVED").length > 0 && (
                  <>
                    <DropdownMenuLabel className="text-xs font-normal text-gray-500 uppercase px-3 py-2 mt-2 border-t">
                      Archived Workspaces
                    </DropdownMenuLabel>
                    {workspaces.filter(w => w.status === "ARCHIVED").map((workspace) => (
                      <DropdownMenuItem
                        key={workspace.id}
                        onSelect={() => {
                          setCurrentWorkspace(workspace);
                          setOpen(false);
                        }}
                        className="px-3 py-2 cursor-pointer focus:bg-gray-100 dark:bg-gray-800 flex items-center justify-between opacity-70"
                      >
                        <div className="flex items-center gap-2 truncate">
                          <div className="w-6 h-6 rounded bg-gray-100 dark:bg-gray-800 flex items-center justify-center shrink-0">
                            {workspace.name.substring(0, 1).toUpperCase()}
                          </div>
                          <span className="truncate">{workspace.name} (Archived)</span>
                        </div>
                        {currentWorkspace?.id === workspace.id && (
                          <Check className="w-4 h-4 text-primary-600" />
                        )}
                      </DropdownMenuItem>
                    ))}
                  </>
                )}
              </>
            )}
          </div>

          <DropdownMenuSeparator className="m-0" />
          
          <DropdownMenuGroup className="p-1">
            {hasPermission("workspaces", "create") && (
              <DropdownMenuItem
                onSelect={() => {
                  setOpen(false);
                  setShowNewWorkspaceDialog(true);
                }}
                className="cursor-pointer px-2"
              >
                <Plus className="mr-2 h-4 w-4" />
                Create Workspace
              </DropdownMenuItem>
            )}
            
            <DropdownMenuItem
              onSelect={() => {
                setOpen(false);
                navigate("/settings");
              }}
              className="cursor-pointer px-2"
            >
              <Settings className="mr-2 h-4 w-4" />
              Workspace Settings
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={showNewWorkspaceDialog} onOpenChange={setShowNewWorkspaceDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Workspace</DialogTitle>
            <DialogDescription>
              A workspace contains all your projects, tasks, and team members.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Workspace Name</label>
              <Input
                placeholder="e.g. Acme Corp"
                value={newWorkspaceName}
                onChange={(e) => setNewWorkspaceName(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowNewWorkspaceDialog(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreateWorkspace}
              disabled={isCreating || !newWorkspaceName.trim()}
            >
              {isCreating ? "Creating..." : "Create Workspace"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
