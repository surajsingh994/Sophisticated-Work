import React, { useState, useMemo, useEffect } from "react";
import { Project, WorkspaceMember } from "../../types";
import { useProjects } from "../../contexts/ProjectContext";
import { useMembers } from "../../contexts/MemberContext";
import { useAuth } from "../../contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../ui/card";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Badge } from "../ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "../ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "../ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { 
  Shield, 
  MoreVertical, 
  Check, 
  Search, 
  UserPlus,
  Trash2,
  Globe,
  Lock,
  Building,
  User,
  Clock,
  UserMinus
} from "lucide-react";
import { db } from "../../lib/firebase";
import { collection, query, where, orderBy, onSnapshot, limit, addDoc, serverTimestamp } from "firebase/firestore";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "../../lib/utils";

interface ProjectMembersPermissionsProps {
  project: Project;
}

export function ProjectMembersPermissions({ project }: ProjectMembersPermissionsProps) {
  const { updateProject } = useProjects();
  const { members: workspaceMembers } = useMembers();
  const { user } = useAuth();

  const [searchQuery, setSearchQuery] = useState("");
  const [isAddMemberModalOpen, setIsAddMemberModalOpen] = useState(false);
  const [selectedForAdd, setSelectedForAdd] = useState<Set<string>>(new Set());
  const [memberToRemove, setMemberToRemove] = useState<string | null>(null);
  const [ownershipTransferTarget, setOwnershipTransferTarget] = useState<string | null>(null);

  const [activities, setActivities] = useState<any[]>([]);

  useEffect(() => {
    const q = query(
      collection(db, "activities"),
      where("projectId", "==", project.id),
      orderBy("createdAt", "desc"),
      limit(20)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setActivities(docs);
    });
    return () => unsubscribe();
  }, [project.id]);

  const projectMembers = useMemo(() => {
    const allIds = new Set([
      project.ownerId,
      ...(project.managerIds || []),
      ...(project.memberIds || []),
      ...(project.viewerIds || [])
    ]);
    
    return Array.from(allIds).map(id => {
      const wsMember = workspaceMembers.find(m => m.userId === id || m.id === id);
      let role = "MEMBER";
      if (id === project.ownerId) role = "OWNER";
      else if (project.managerIds?.includes(id)) role = "MANAGER";
      else if (project.viewerIds?.includes(id)) role = "VIEWER";
      
      return {
        id,
        wsMember,
        role,
      };
    }).filter(m => m.wsMember); // Only show those who have a resolved workspace member
  }, [project, workspaceMembers]);

  const activeWorkspaceMembers = useMemo(() => {
    return workspaceMembers.filter(m => 
      m.status === 'ACTIVE' && 
      !projectMembers.some(pm => pm.id === (m.userId || m.id))
    );
  }, [workspaceMembers, projectMembers]);

  const filteredWorkspaceMembers = useMemo(() => {
    if (!searchQuery) return activeWorkspaceMembers;
    return activeWorkspaceMembers.filter(m => 
      m.displayName?.toLowerCase().includes(searchQuery.toLowerCase()) || 
      m.email?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [activeWorkspaceMembers, searchQuery]);

  const handleAddMembers = async () => {
    if (selectedForAdd.size === 0) return;
    
    const newMemberIds = Array.from(selectedForAdd);
    const currentMemberIds = project.memberIds || [];
    
    await updateProject(project.id, {
      memberIds: [...currentMemberIds, ...newMemberIds]
    });
    
    // Log activity
    if (user) {
      newMemberIds.forEach(id => {
        const addedMember = workspaceMembers.find(m => (m.userId || m.id) === id);
        addDoc(collection(db, "activities"), {
          projectId: project.id,
          action: "added",
          userId: user.id,
          userName: user.name,
          details: { targetName: addedMember?.displayName || 'User' },
          createdAt: serverTimestamp(),
        });
      });
    }
    
    setSelectedForAdd(new Set());
    setIsAddMemberModalOpen(false);
  };

  const handleRemoveMember = async () => {
    if (!memberToRemove) return;
    
    const id = memberToRemove;
    const removedMember = workspaceMembers.find(m => (m.userId || m.id) === id);
    
    await updateProject(project.id, {
      managerIds: (project.managerIds || []).filter(mId => mId !== id),
      memberIds: (project.memberIds || []).filter(mId => mId !== id),
      viewerIds: (project.viewerIds || []).filter(mId => mId !== id),
    });
    
    if (user) {
      await addDoc(collection(db, "activities"), {
        projectId: project.id,
        action: "removed",
        userId: user.id,
        userName: user.name,
        details: { targetName: removedMember?.displayName || 'User' },
        createdAt: serverTimestamp(),
      });
    }
    
    setMemberToRemove(null);
  };

  const handleRoleChange = async (memberId: string, newRole: "MANAGER" | "MEMBER" | "VIEWER") => {
    // Remove from all first
    const managerIds = (project.managerIds || []).filter(id => id !== memberId);
    const memberIds = (project.memberIds || []).filter(id => id !== memberId);
    const viewerIds = (project.viewerIds || []).filter(id => id !== memberId);
    
    if (newRole === "MANAGER") managerIds.push(memberId);
    else if (newRole === "MEMBER") memberIds.push(memberId);
    else if (newRole === "VIEWER") viewerIds.push(memberId);
    
    await updateProject(project.id, {
      managerIds,
      memberIds,
      viewerIds
    });
    
    if (user) {
      const targetMember = workspaceMembers.find(m => (m.userId || m.id) === memberId);
      await addDoc(collection(db, "activities"), {
        projectId: project.id,
        action: `changed role to ${newRole} for`,
        userId: user.id,
        userName: user.name,
        details: { targetName: targetMember?.displayName || 'User' },
        createdAt: serverTimestamp(),
      });
    }
  };

  const handleTransferOwnership = async () => {
    if (!ownershipTransferTarget) return;
    
    // The current owner becomes a MANAGER, the new person becomes OWNER
    const newOwnerId = ownershipTransferTarget;
    const oldOwnerId = project.ownerId;
    
    const managerIds = (project.managerIds || []).filter(id => id !== newOwnerId);
    if (!managerIds.includes(oldOwnerId)) {
      managerIds.push(oldOwnerId);
    }
    
    const memberIds = (project.memberIds || []).filter(id => id !== newOwnerId);
    const viewerIds = (project.viewerIds || []).filter(id => id !== newOwnerId);
    
    await updateProject(project.id, {
      ownerId: newOwnerId,
      managerIds,
      memberIds,
      viewerIds
    });
    
    if (user) {
      const targetMember = workspaceMembers.find(m => (m.userId || m.id) === newOwnerId);
      await addDoc(collection(db, "activities"), {
        projectId: project.id,
        action: "transferred ownership to",
        userId: user.id,
        userName: user.name,
        details: { targetName: targetMember?.displayName || 'User' },
        createdAt: serverTimestamp(),
      });
    }
    
    setOwnershipTransferTarget(null);
  };

  const handleVisibilityChange = async (visibility: "PUBLIC" | "PRIVATE" | "WORKSPACE") => {
    await updateProject(project.id, { visibility });
  };

  const owner = projectMembers.find(m => m.role === "OWNER");
  
  const stats = {
    owner: 1,
    manager: project.managerIds?.length || 0,
    member: project.memberIds?.length || 0,
    viewer: project.viewerIds?.length || 0,
    total: projectMembers.length
  };
  
  const isUserOwnerOrManager = user?.id === project.ownerId || project.managerIds?.includes(user?.id || "");

  const getInitials = (name: string) => name ? name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : "U";

  return (
    <div className="max-w-5xl space-y-8 pb-24 animate-in fade-in duration-500">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-50">Members & Permissions</h2>
        <p className="text-sm text-gray-500 mt-1">Manage project access, member roles, and visibility settings.</p>
      </div>

      {/* SECTION 1: PROJECT OWNER */}
      <Card className="border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
        <CardHeader className="bg-gray-50/50 dark:bg-gray-900/20 pb-4 border-b border-gray-100 dark:border-gray-800">
          <CardTitle className="text-base flex items-center gap-2">
            <Shield className="w-4 h-4 text-primary-500" />
            Project Owner
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          {owner?.wsMember ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Avatar className="w-12 h-12 border border-gray-200 dark:border-gray-700">
                  <AvatarImage src={owner.wsMember.photoURL || undefined} />
                  <AvatarFallback className="bg-primary-100 text-primary-700 font-medium">
                    {getInitials(owner.wsMember.displayName)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-gray-100">{owner.wsMember.displayName}</h3>
                  <div className="flex items-center gap-2 text-sm text-gray-500 mt-0.5">
                    <span>{owner.wsMember.email}</span>
                    <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-700" />
                    <span>{owner.wsMember.jobTitle || 'No Designation'}</span>
                    <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-700" />
                    <span>{owner.wsMember.department || 'No Department'}</span>
                  </div>
                </div>
              </div>
              {user?.id === project.ownerId && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm">Transfer Ownership</Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel>Select new owner</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {projectMembers.filter(m => m.role !== "OWNER").map(m => (
                      <DropdownMenuItem 
                        key={m.id} 
                        onClick={() => setOwnershipTransferTarget(m.id)}
                        className="cursor-pointer"
                      >
                        <Avatar className="w-6 h-6 mr-2">
                          <AvatarImage src={m.wsMember?.photoURL || undefined} />
                          <AvatarFallback className="text-[10px]">
                            {getInitials(m.wsMember?.displayName || "")}
                          </AvatarFallback>
                        </Avatar>
                        <span className="truncate">{m.wsMember?.displayName}</span>
                      </DropdownMenuItem>
                    ))}
                    {projectMembers.length <= 1 && (
                      <div className="p-2 text-sm text-gray-500 text-center">No other members</div>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          ) : (
            <div className="text-sm text-gray-500">Loading owner details...</div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* SECTION 2 & 3: PROJECT MEMBERS */}
          <Card className="border border-gray-200 dark:border-gray-800 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-4 border-b border-gray-100 dark:border-gray-800">
              <CardTitle className="text-base flex items-center gap-2">
                <User className="w-4 h-4 text-gray-500" />
                Project Members
              </CardTitle>
              {isUserOwnerOrManager && (
                <Button size="sm" onClick={() => setIsAddMemberModalOpen(true)} className="gap-2">
                  <UserPlus className="w-4 h-4" />
                  Add Members
                </Button>
              )}
            </CardHeader>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-gray-500 uppercase bg-gray-50 dark:bg-gray-900/50 border-b border-gray-100 dark:border-gray-800">
                  <tr>
                    <th className="px-6 py-3 font-medium">Member</th>
                    <th className="px-6 py-3 font-medium">Designation & Dept</th>
                    <th className="px-6 py-3 font-medium">Workspace Role</th>
                    <th className="px-6 py-3 font-medium">Project Role</th>
                    <th className="px-6 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {projectMembers.map((pm) => (
                    <tr key={pm.id} className="bg-white dark:bg-gray-950 hover:bg-gray-50 dark:hover:bg-gray-900/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <Avatar className="w-8 h-8">
                            <AvatarImage src={pm.wsMember?.photoURL || undefined} />
                            <AvatarFallback className="bg-primary-50 text-primary-700 text-xs">
                              {getInitials(pm.wsMember?.displayName || "")}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium text-gray-900 dark:text-gray-100">{pm.wsMember?.displayName}</div>
                            <div className="text-xs text-gray-500">{pm.wsMember?.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-gray-900 dark:text-gray-300">{pm.wsMember?.jobTitle || '-'}</div>
                        <div className="text-xs text-gray-500">{pm.wsMember?.department || '-'}</div>
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant="outline" className="font-normal">
                          {pm.wsMember?.role || 'Member'}
                        </Badge>
                      </td>
                      <td className="px-6 py-4">
                        {pm.role === "OWNER" ? (
                          <Badge className="bg-primary-100 text-primary-700 hover:bg-primary-100 border-none font-medium">
                            Owner
                          </Badge>
                        ) : (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="outline" size="sm" className="h-8 text-xs font-medium w-[100px] justify-between" disabled={!isUserOwnerOrManager}>
                                {pm.role === "MANAGER" ? "Manager" : pm.role === "VIEWER" ? "Viewer" : "Member"}
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleRoleChange(pm.id, "MANAGER")}>Manager</DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleRoleChange(pm.id, "MEMBER")}>Member</DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleRoleChange(pm.id, "VIEWER")}>Viewer</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        {pm.role !== "OWNER" && isUserOwnerOrManager && (
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 h-8 w-8"
                            onClick={() => setMemberToRemove(pm.id)}
                          >
                            <UserMinus className="w-4 h-4" />
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
          
          {/* SECTION 7: PERMISSION MATRIX */}
          <Card className="border border-gray-200 dark:border-gray-800 shadow-sm">
            <CardHeader className="pb-4 border-b border-gray-100 dark:border-gray-800">
              <CardTitle className="text-base">Permission Matrix</CardTitle>
            </CardHeader>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-gray-500 uppercase bg-gray-50 dark:bg-gray-900/50 border-b border-gray-100 dark:border-gray-800">
                  <tr>
                    <th className="px-6 py-3 font-medium">Permission</th>
                    <th className="px-6 py-3 text-center font-medium w-24">Owner</th>
                    <th className="px-6 py-3 text-center font-medium w-24">Manager</th>
                    <th className="px-6 py-3 text-center font-medium w-24">Member</th>
                    <th className="px-6 py-3 text-center font-medium w-24">Viewer</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {[
                    { name: "View Project", owner: true, manager: true, member: true, viewer: true },
                    { name: "Edit Project Details", owner: true, manager: true, member: false, viewer: false },
                    { name: "Create Tasks", owner: true, manager: true, member: true, viewer: false },
                    { name: "Edit Tasks", owner: true, manager: true, member: true, viewer: false },
                    { name: "Delete Tasks", owner: true, manager: true, member: false, viewer: false },
                    { name: "Manage Members", owner: true, manager: true, member: false, viewer: false },
                    { name: "Upload Files", owner: true, manager: true, member: true, viewer: false },
                    { name: "Delete Files", owner: true, manager: true, member: false, viewer: false },
                    { name: "View Analytics", owner: true, manager: true, member: true, viewer: false },
                    { name: "Manage Automation", owner: true, manager: true, member: false, viewer: false },
                  ].map((row, i) => (
                    <tr key={i} className="bg-white dark:bg-gray-950 hover:bg-gray-50 dark:hover:bg-gray-900/50">
                      <td className="px-6 py-3 text-gray-700 dark:text-gray-300">{row.name}</td>
                      <td className="px-6 py-3 text-center">{row.owner && <Check className="w-4 h-4 mx-auto text-green-500" />}</td>
                      <td className="px-6 py-3 text-center">{row.manager && <Check className="w-4 h-4 mx-auto text-green-500" />}</td>
                      <td className="px-6 py-3 text-center">{row.member && <Check className="w-4 h-4 mx-auto text-green-500" />}</td>
                      <td className="px-6 py-3 text-center">{row.viewer && <Check className="w-4 h-4 mx-auto text-green-500" />}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          {/* SECTION 6: PROJECT ACCESS SUMMARY */}
          <Card className="border border-gray-200 dark:border-gray-800 shadow-sm">
            <CardHeader className="pb-3 border-b border-gray-100 dark:border-gray-800">
              <CardTitle className="text-base">Access Summary</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-gray-100 dark:divide-gray-800">
                <div className="flex justify-between items-center p-4">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Owner</span>
                  <Badge variant="secondary">{stats.owner}</Badge>
                </div>
                <div className="flex justify-between items-center p-4">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Managers</span>
                  <Badge variant="secondary">{stats.manager}</Badge>
                </div>
                <div className="flex justify-between items-center p-4">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Members</span>
                  <Badge variant="secondary">{stats.member}</Badge>
                </div>
                <div className="flex justify-between items-center p-4">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Viewers</span>
                  <Badge variant="secondary">{stats.viewer}</Badge>
                </div>
                <div className="flex justify-between items-center p-4 bg-gray-50 dark:bg-gray-900/50">
                  <span className="text-sm font-bold text-gray-900 dark:text-gray-100">Total Members</span>
                  <span className="text-sm font-bold text-gray-900 dark:text-gray-100">{stats.total}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* SECTION 8: PROJECT VISIBILITY */}
          <Card className="border border-gray-200 dark:border-gray-800 shadow-sm">
            <CardHeader className="pb-4">
              <CardTitle className="text-base flex items-center gap-2">
                <Globe className="w-4 h-4 text-gray-500" />
                Project Visibility
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div 
                className={cn(
                  "p-3 rounded-lg border cursor-pointer transition-colors",
                  project.visibility === "PRIVATE" 
                    ? "border-primary-500 bg-primary-50 dark:bg-primary-500/10" 
                    : "border-gray-200 dark:border-gray-700 hover:border-primary-300"
                )}
                onClick={() => isUserOwnerOrManager && handleVisibilityChange("PRIVATE")}
              >
                <div className="flex items-center gap-2 mb-1">
                  <Lock className="w-4 h-4 text-gray-700 dark:text-gray-300" />
                  <span className="font-medium text-sm text-gray-900 dark:text-gray-100">Private</span>
                </div>
                <p className="text-xs text-gray-500">Only project members can find and access this project.</p>
              </div>

              <div 
                className={cn(
                  "p-3 rounded-lg border cursor-pointer transition-colors",
                  project.visibility === "WORKSPACE" 
                    ? "border-primary-500 bg-primary-50 dark:bg-primary-500/10" 
                    : "border-gray-200 dark:border-gray-700 hover:border-primary-300"
                )}
                onClick={() => isUserOwnerOrManager && handleVisibilityChange("WORKSPACE")}
              >
                <div className="flex items-center gap-2 mb-1">
                  <Building className="w-4 h-4 text-gray-700 dark:text-gray-300" />
                  <span className="font-medium text-sm text-gray-900 dark:text-gray-100">Workspace</span>
                </div>
                <p className="text-xs text-gray-500">Anyone in the workspace can find and access this project.</p>
              </div>

              <div 
                className={cn(
                  "p-3 rounded-lg border cursor-pointer transition-colors",
                  project.visibility === "PUBLIC" 
                    ? "border-primary-500 bg-primary-50 dark:bg-primary-500/10" 
                    : "border-gray-200 dark:border-gray-700 hover:border-primary-300"
                )}
                onClick={() => isUserOwnerOrManager && handleVisibilityChange("PUBLIC")}
              >
                <div className="flex items-center gap-2 mb-1">
                  <Globe className="w-4 h-4 text-gray-700 dark:text-gray-300" />
                  <span className="font-medium text-sm text-gray-900 dark:text-gray-100">Public</span>
                </div>
                <p className="text-xs text-gray-500">Anyone on the internet with the link can view.</p>
              </div>
            </CardContent>
          </Card>

          {/* SECTION 9: ACTIVITY LOG */}
          <Card className="border border-gray-200 dark:border-gray-800 shadow-sm">
            <CardHeader className="pb-4 border-b border-gray-100 dark:border-gray-800">
              <CardTitle className="text-base flex items-center gap-2">
                <Clock className="w-4 h-4 text-gray-500" />
                Member Activity
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 max-h-80 overflow-y-auto">
              <div className="divide-y divide-gray-100 dark:divide-gray-800">
                {activities.length === 0 ? (
                  <div className="p-6 text-center text-sm text-gray-500">No recent activity</div>
                ) : (
                  activities.map(act => (
                    <div key={act.id} className="p-4 flex gap-3 text-sm">
                      <Avatar className="w-8 h-8 flex-shrink-0">
                        <AvatarFallback className="bg-gray-100 text-gray-600 text-xs">
                          {getInitials(act.userName || "")}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-gray-900 dark:text-gray-100">
                          <span className="font-medium">{act.userName}</span>{' '}
                          {act.action}{' '}
                          {act.details?.targetName && <span className="font-medium">{act.details.targetName}</span>}
                        </p>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {act.createdAt?.toDate ? act.createdAt.toDate().toLocaleString() : 'Just now'}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* ADD MEMBER MODAL */}
      <Dialog open={isAddMemberModalOpen} onOpenChange={setIsAddMemberModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Project Members</DialogTitle>
            <DialogDescription>
              Select active members from your workspace to add them to this project.
            </DialogDescription>
          </DialogHeader>
          
          <div className="relative mt-4">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search by name or email..."
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <div className="mt-4 max-h-[300px] overflow-y-auto border border-gray-100 dark:border-gray-800 rounded-md divide-y divide-gray-100 dark:divide-gray-800">
            {filteredWorkspaceMembers.length === 0 ? (
              <div className="p-4 text-center text-sm text-gray-500">
                {searchQuery ? "No matching members found." : "No more active members to add."}
              </div>
            ) : (
              filteredWorkspaceMembers.map(member => (
                <div 
                  key={member.id} 
                  className="flex items-center p-3 hover:bg-gray-50 dark:hover:bg-gray-900/50 cursor-pointer transition-colors"
                  onClick={() => {
                    const next = new Set(selectedForAdd);
                    const uid = member.userId || member.id;
                    if (next.has(uid)) next.delete(uid);
                    else next.add(uid);
                    setSelectedForAdd(next);
                  }}
                >
                  <div className="w-5 h-5 border rounded flex items-center justify-center mr-3 flex-shrink-0 border-gray-300 dark:border-gray-600">
                    {selectedForAdd.has(member.userId || member.id) && <Check className="w-3.5 h-3.5 text-primary-600" />}
                  </div>
                  <Avatar className="w-8 h-8 mr-3">
                    <AvatarImage src={member.photoURL || undefined} />
                    <AvatarFallback className="text-xs bg-gray-100 text-gray-700">
                      {getInitials(member.displayName)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="overflow-hidden">
                    <div className="font-medium text-sm text-gray-900 dark:text-gray-100 truncate">{member.displayName}</div>
                    <div className="text-xs text-gray-500 truncate">{member.email}</div>
                  </div>
                </div>
              ))
            )}
          </div>
          
          <DialogFooter className="mt-6">
            <Button variant="outline" onClick={() => {
              setIsAddMemberModalOpen(false);
              setSelectedForAdd(new Set());
              setSearchQuery("");
            }}>
              Cancel
            </Button>
            <Button onClick={handleAddMembers} disabled={selectedForAdd.size === 0}>
              Assign Members ({selectedForAdd.size})
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* REMOVE MEMBER MODAL */}
      <Dialog open={!!memberToRemove} onOpenChange={(open) => !open && setMemberToRemove(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Remove Project Member</DialogTitle>
            <DialogDescription>
              Are you sure you want to remove this member? They will instantly lose access to this project, its tasks, and related activities. Their historical data will remain intact.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-6">
            <Button variant="outline" onClick={() => setMemberToRemove(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleRemoveMember}>
              Remove Member
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* TRANSFER OWNERSHIP MODAL */}
      <Dialog open={!!ownershipTransferTarget} onOpenChange={(open) => !open && setOwnershipTransferTarget(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Transfer Ownership</DialogTitle>
            <DialogDescription>
              Are you sure you want to transfer ownership of this project? You will become a Manager and the selected user will become the new Project Owner.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-6">
            <Button variant="outline" onClick={() => setOwnershipTransferTarget(null)}>
              Cancel
            </Button>
            <Button variant="default" onClick={handleTransferOwnership}>
              Transfer Ownership
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
