import { useMembers } from "../../contexts/MemberContext";
import React, { useState } from "react";
import type { Project } from "../../types";
import { useAuth } from "../../contexts/AuthContext";
import { useProjects } from "../../contexts/ProjectContext";
import { Avatar, AvatarFallback, AvatarImage } from "../../components/ui/avatar";
import { Button } from "../../components/ui/button";
import { Search, MoreHorizontal, ShieldAlert, User, ShieldCheck, Eye, Trash2 } from "lucide-react";
import { Input } from "../../components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from "../../components/ui/dropdown-menu";
import { Badge } from "../../components/ui/badge";

interface ProjectMembersProps {
  project: Project;
}

export function ProjectMembers({ project }: ProjectMembersProps) {
  const { user } = useAuth();
  const { members: employees } = useMembers();
  const { updateProject } = useProjects();
  const [searchQuery, setSearchQuery] = useState("");
  
  const isOwner = user?.id === project.ownerId || user?.isSystemAdmin;
  const isManager = (project.managerIds || []).includes(user?.id || "");
  const canManage = isOwner || isManager;

  const allAssignedIds = Array.from(new Set([
    project.ownerId, 
    ...(project.managerIds || []), 
    ...(project.memberIds || []),
    ...((project as any).viewerIds || [])
  ])).filter(Boolean);

  const getRole = (memberId: string) => {
    if (project.ownerId === memberId) return "Owner";
    if ((project.managerIds || []).includes(memberId)) return "Manager";
    if (((project as any).viewerIds || []).includes(memberId)) return "Viewer";
    return "Member";
  };

  const handleRoleChange = async (memberId: string, newRole: string) => {
    if (!canManage) return;
    
    let newOwnerId = project.ownerId;
    let newManagerIds = [...(project.managerIds || [])];
    let newMemberIds = [...(project.memberIds || [])];
    let newViewerIds = [...((project as any).viewerIds || [])];

    // Remove from current specific roles
    if (newOwnerId === memberId) newOwnerId = "";
    newManagerIds = newManagerIds.filter(id => id !== memberId);
    newViewerIds = newViewerIds.filter(id => id !== memberId);
    
    // Everyone must be in memberIds
    if (!newMemberIds.includes(memberId)) {
      newMemberIds.push(memberId);
    }

    if (newRole === "Owner") {
      newOwnerId = memberId;
    } else if (newRole === "Manager") {
      newManagerIds.push(memberId);
    } else if (newRole === "Viewer") {
      newViewerIds.push(memberId);
    } // If "Member", they are just in memberIds, which we already ensured.

    await updateProject(project.id, {
      ownerId: newOwnerId,
      managerIds: newManagerIds,
      memberIds: newMemberIds,
      viewerIds: newViewerIds
    } as any);
  };

  const handleRemove = async (memberId: string) => {
    if (!canManage) return;
    if (window.confirm("Are you sure you want to remove this member from the project?")) {
      const newOwnerId = project.ownerId === memberId ? "" : project.ownerId;
      const newManagerIds = (project.managerIds || []).filter(id => id !== memberId);
      const newMemberIds = (project.memberIds || []).filter(id => id !== memberId);
      const newViewerIds = ((project as any).viewerIds || []).filter(id => id !== memberId);

      await updateProject(project.id, {
        ownerId: newOwnerId,
        managerIds: newManagerIds,
        memberIds: newMemberIds,
        viewerIds: newViewerIds
      } as any);
    }
  };

  const availableToAdd = employees.filter(emp => {
    const id = emp.userId || emp.id;
    return !allAssignedIds.includes(id);
  });

  const filteredAvailable = availableToAdd.filter(emp => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      (emp.displayName || "").toLowerCase().includes(q) ||
      (emp.email || "").toLowerCase().includes(q) ||
      (emp.jobTitle || "").toLowerCase().includes(q)
    );
  });

  const assignedMembers = allAssignedIds.map(id => {
    return employees.find(emp => emp.userId === id || emp.id === id);
  }).filter(Boolean);

  return (
    <div className="space-y-8">
      {canManage && (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden shadow-sm">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50">
            <h3 className="font-semibold text-gray-900 dark:text-white">Add Project Members</h3>
            <p className="text-sm text-gray-500">Search for workspace members to add them to this project.</p>
          </div>
          
          <div className="p-6 space-y-4">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search workspace members..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            
            {searchQuery && (
              <div className="border border-gray-200 dark:border-gray-800 rounded-lg divide-y divide-gray-100 dark:divide-gray-800 max-h-64 overflow-y-auto">
                {filteredAvailable.map(emp => {
                  const id = emp.userId || emp.id;
                  return (
                    <div key={id} className="flex items-center justify-between p-3 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                      <div className="flex items-center gap-3">
                        <Avatar className="w-10 h-10 border border-gray-200 dark:border-gray-700">
                          <AvatarImage src={emp.photoURL || undefined} />
                          <AvatarFallback className="bg-primary-50 text-primary-700">
                            {(emp.displayName || emp.displayName || "U").substring(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium text-gray-900 dark:text-gray-100">
                            {emp.displayName || emp.displayName || "Unnamed"}
                          </div>
                          <div className="text-xs text-gray-500 flex items-center gap-2">
                            <span>{emp.email}</span>
                            {emp.jobTitle && (
                              <>
                                <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-600" />
                                <span>{emp.jobTitle}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" onClick={() => handleRoleChange(id, "Member")}>
                          Add as Member
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="w-8 p-0">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleRoleChange(id, "Manager")}>
                              Add as Manager
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleRoleChange(id, "Viewer")}>
                              Add as Viewer
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  );
                })}
                {filteredAvailable.length === 0 && (
                  <div className="p-4 text-center text-sm text-gray-500">
                    No matching members found.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800 flex justify-between items-center bg-gray-50 dark:bg-gray-900/50">
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white">Project Members</h3>
            <p className="text-sm text-gray-500">{assignedMembers.length} members have access to this project.</p>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-gray-500 uppercase bg-gray-50/50 dark:bg-gray-800/30 border-b border-gray-100 dark:border-gray-800">
              <tr>
                <th className="px-6 py-3 font-medium">Member</th>
                <th className="px-6 py-3 font-medium">Designation & Dept</th>
                <th className="px-6 py-3 font-medium">Project Role</th>
                <th className="px-6 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {assignedMembers.map(emp => {
                if (!emp) return null;
                const id = emp.userId || emp.id;
                const role = getRole(id);
                const isMe = id === user?.id;
                
                return (
                  <tr key={id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <Avatar className="w-9 h-9 border border-gray-200 dark:border-gray-700">
                          <AvatarImage src={emp.photoURL || undefined} />
                          <AvatarFallback className="bg-primary-50 text-primary-700">
                            {(emp.displayName || emp.displayName || "U").substring(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium text-gray-900 dark:text-gray-100">
                            {emp.displayName || emp.displayName} {isMe && <span className="text-gray-400 font-normal">(You)</span>}
                          </div>
                          <div className="text-xs text-gray-500">{emp.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-gray-900 dark:text-gray-100">{emp.jobTitle || '-'}</div>
                      <div className="text-xs text-gray-500">{emp.department || '-'}</div>
                    </td>
                    <td className="px-6 py-4">
                      {role === "Owner" && (
                        <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
                          <ShieldAlert className="w-3 h-3 mr-1" /> Owner
                        </Badge>
                      )}
                      {role === "Manager" && (
                        <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                          <ShieldCheck className="w-3 h-3 mr-1" /> Manager
                        </Badge>
                      )}
                      {role === "Member" && (
                        <Badge variant="outline" className="bg-gray-50 text-gray-700 border-gray-200">
                          <User className="w-3 h-3 mr-1" /> Member
                        </Badge>
                      )}
                      {role === "Viewer" && (
                        <Badge variant="outline" className="bg-gray-50 text-gray-700 border-gray-200">
                          <Eye className="w-3 h-3 mr-1" /> Viewer
                        </Badge>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {canManage && (role !== "Owner" || isOwner) && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="w-8 h-8 p-0">
                              <MoreHorizontal className="w-4 h-4 text-gray-500" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <div className="px-2 py-1.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Change Role</div>
                            <DropdownMenuItem onClick={() => handleRoleChange(id, "Owner")} disabled={role === "Owner"}>
                              Transfer Ownership
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleRoleChange(id, "Manager")} disabled={role === "Manager"}>
                              Make Manager
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleRoleChange(id, "Member")} disabled={role === "Member"}>
                              Make Member
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleRoleChange(id, "Viewer")} disabled={role === "Viewer"}>
                              Make Viewer
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => handleRemove(id)} className="text-red-600 focus:text-red-700">
                              <Trash2 className="w-4 h-4 mr-2" /> Remove from Project
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
