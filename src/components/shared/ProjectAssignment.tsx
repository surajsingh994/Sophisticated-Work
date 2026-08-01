import React, { useState, useEffect } from "react";
import { useMembers } from "../../contexts/MemberContext";
import { useProjects } from "../../contexts/ProjectContext";
import { useOrganization } from "../../contexts/OrganizationContext";
import { Badge } from "../ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Search, X, Check, Shield } from "lucide-react";
import { Input } from "../ui/input";
import { toast } from "sonner";

interface ProjectAssignmentProps {
  mode: "project" | "member" | "team"; 
  targetId?: string;
  
  // Controlled mode
  selectedMemberIds?: string[];
  selectedManagerIds?: string[];
  onMembersChange?: (ids: string[]) => void;
  onManagersChange?: (ids: string[]) => void;
  ownerId?: string;
  onOwnerChange?: (id: string) => void;
  
  selectedProjectIds?: string[];
  onProjectsChange?: (ids: string[]) => void;

  autoSync?: boolean; 
}

export function ProjectAssignment({
  mode,
  targetId,
  selectedMemberIds,
  selectedManagerIds,
  onMembersChange,
  onManagersChange,
  ownerId,
  onOwnerChange,
  selectedProjectIds,
  onProjectsChange,
  autoSync
}: ProjectAssignmentProps) {
  const { members } = useMembers();
  const { projects, updateProject } = useProjects();
  const org = useOrganization?.();
  const getTeamMembers = org?.getTeamMembers || (() => []);
  const addTeamMember = org?.addTeamMember || (async () => {});
  const removeTeamMember = org?.removeTeamMember || (async () => {});
  const updateTeam = org?.updateTeam || (async () => {});
  const [search, setSearch] = useState("");

  const activeMembers = members.filter(m => m.status === "ACTIVE");
  const availableProjects = projects.filter(p => p.status !== "CANCELLED" && p.status !== "COMPLETED" && !p.isArchived);

  // Derive local state from props or context
  const [localMemberIds, setLocalMemberIds] = useState<string[]>([]);
  const [localManagerIds, setLocalManagerIds] = useState<string[]>([]);
  const [localOwnerId, setLocalOwnerId] = useState<string>("");
  const [localProjectIds, setLocalProjectIds] = useState<string[]>([]);

  useEffect(() => {
    if (mode === "project" && targetId && autoSync) {
      const p = projects.find(x => x.id === targetId);
      if (p) {
        setLocalMemberIds(p.memberIds || []);
        setLocalManagerIds(p.managerIds || []);
        setLocalOwnerId(p.ownerId || "");
      }
    } else if (mode === "project") {
      setLocalMemberIds(selectedMemberIds || []);
      setLocalManagerIds(selectedManagerIds || []);
      setLocalOwnerId(ownerId || "");
    } else if (mode === "member" && targetId && autoSync) {
      // Find all projects this member is assigned to
      const assigned = projects.filter(p => (p.memberIds || []).includes(targetId) || (p.managerIds || []).includes(targetId) || p.ownerId === targetId).map(p => p.id);
      setLocalProjectIds(assigned);
    } else if (mode === "member") {
      setLocalProjectIds(selectedProjectIds || []);
    }
  }, [mode, targetId, autoSync, projects, selectedMemberIds, selectedManagerIds, ownerId, selectedProjectIds]);

  const toggleMember = async (mId: string, role: "owner" | "manager" | "member") => {
    if (mode !== "project" && mode !== "team") return;

    let newOwner = localOwnerId;
    let newManagers = [...localManagerIds];
    let newMembers = [...localMemberIds];

    if (role === "owner") {
      newOwner = mId;
      newManagers = newManagers.filter(id => id !== mId);
      newMembers = newMembers.filter(id => id !== mId);
    } else if (role === "manager") {
      if (newManagers.includes(mId)) {
        newManagers = newManagers.filter(id => id !== mId);
      } else {
        newManagers.push(mId);
        newMembers = newMembers.filter(id => id !== mId);
        if (newOwner === mId) newOwner = "";
      }
    } else {
      if (newMembers.includes(mId)) {
        newMembers = newMembers.filter(id => id !== mId);
      } else {
        newMembers.push(mId);
        newManagers = newManagers.filter(id => id !== mId);
        if (newOwner === mId) newOwner = "";
      }
    }

    setLocalOwnerId(newOwner);
    setLocalManagerIds(newManagers);
    setLocalMemberIds(newMembers);

    if (onOwnerChange) onOwnerChange(newOwner);
    if (onManagersChange) onManagersChange(newManagers);
    if (onMembersChange) onMembersChange(newMembers);

    if (autoSync && targetId) {
      try {
        if (mode === "project" || mode === "team") {
          await updateProject(targetId, {
            ownerId: newOwner,
            managerIds: newManagers,
            memberIds: newMembers
          });
          toast.success("Project members updated");
        } else if (mode === "team") {
          // Find existing team member record
          const existing = getTeamMembers(targetId).find(m => m.userId === mId);
          if (existing) {
            await removeTeamMember(existing.id);
          }
          
          if (newOwner === mId) {
            await addTeamMember(targetId, mId, "OWNER");
          } else if (newManagers.includes(mId)) {
            await addTeamMember(targetId, mId, "MANAGER");
          } else if (newMembers.includes(mId)) {
            await addTeamMember(targetId, mId, "MEMBER");
          }
          toast.success("Team members updated");
        }
      } catch (e) {
        toast.error("Failed to update members");
      }
    }
  };

  const toggleProject = async (pId: string) => {
    if (mode !== "member") return;
    let newProjects = [...localProjectIds];
    if (newProjects.includes(pId)) {
      newProjects = newProjects.filter(id => id !== pId);
    } else {
      newProjects.push(pId);
    }

    setLocalProjectIds(newProjects);
    if (onProjectsChange) onProjectsChange(newProjects);

    if (autoSync && targetId) {
      try {
        const p = projects.find(x => x.id === pId);
        if (p) {
          if (newProjects.includes(pId)) {
            // Add member
            await updateProject(pId, { memberIds: [...(p.memberIds || []), targetId] });
          } else {
            // Remove member
            await updateProject(pId, { 
              memberIds: (p.memberIds || []).filter(id => id !== targetId),
              managerIds: (p.managerIds || []).filter(id => id !== targetId)
            });
          }
          toast.success("Assignments updated");
        }
      } catch (e) {
        toast.error("Failed to update assignments");
      }
    }
  };

  if (mode === "project") {
    const filtered = activeMembers.filter(m => (m.displayName || "").toLowerCase().includes(search.toLowerCase()) || (m.email || "").toLowerCase().includes(search.toLowerCase()));
    
    return (
      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search active members..."
            className="pl-9"
          />
        </div>
        <div className="max-h-[250px] overflow-y-auto space-y-1 border rounded-md p-1">
          {filtered.map(m => {
            const isOwner = localOwnerId === m.userId || localOwnerId === m.id;
            const isManager = localManagerIds.includes(m.userId) || localManagerIds.includes(m.id);
            const isMember = localMemberIds.includes(m.userId) || localMemberIds.includes(m.id);
            const mid = m.userId || m.id;

            return (
              <div key={mid} className="flex items-center justify-between p-2 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-md">
                <div className="flex items-center gap-3">
                  <Avatar className="w-8 h-8">
                    <AvatarImage src={m.photoURL || undefined} />
                    <AvatarFallback>{(m.displayName || "U").charAt(0).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{m.displayName}</p>
                    <p className="text-xs text-gray-500">{m.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Badge 
                    variant={isOwner ? "default" : "outline"}
                    className={`cursor-pointer ${isOwner ? "" : "opacity-50 hover:opacity-100"}`}
                    onClick={() => toggleMember(mid, "owner")}
                  >
                    Owner
                  </Badge>
                  <Badge 
                    variant={isManager ? "default" : "outline"}
                    className={`cursor-pointer ${isManager ? "bg-amber-100 text-amber-800 border-amber-200" : "opacity-50 hover:opacity-100"}`}
                    onClick={() => toggleMember(mid, "manager")}
                  >
                    Manager
                  </Badge>
                  <Badge 
                    variant={isMember ? "default" : "outline"}
                    className={`cursor-pointer ${isMember ? "bg-blue-100 text-blue-800 border-blue-200" : "opacity-50 hover:opacity-100"}`}
                    onClick={() => toggleMember(mid, "member")}
                  >
                    Member
                  </Badge>
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && <p className="text-sm text-center text-gray-500 py-4">No members found.</p>}
        </div>
      </div>
    );
  }

  // Member mode
  const filtered = availableProjects.filter(p => (p.name || "").toLowerCase().includes(search.toLowerCase()));
  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search projects..."
          className="pl-9"
        />
      </div>
      <div className="max-h-[250px] overflow-y-auto space-y-1 border rounded-md p-1">
        {filtered.map(p => {
          const isAssigned = localProjectIds.includes(p.id);
          const isOwner = p.ownerId === targetId;

          return (
            <div key={p.id} className="flex items-center justify-between p-2 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-md">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-xl">
                  {p.emoji || "📁"}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{p.name}</p>
                  <p className="text-xs text-gray-500">{p.shortCode}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {isOwner && <Badge variant="outline" className="bg-primary-50 text-primary-700">Owner</Badge>}
                <button
                  onClick={() => !isOwner && toggleProject(p.id)}
                  disabled={isOwner}
                  className={`w-5 h-5 rounded border flex items-center justify-center ${isAssigned ? "bg-primary-500 border-primary-500 text-white" : "border-gray-300"}`}
                >
                  {isAssigned && <Check className="w-3 h-3" />}
                </button>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && <p className="text-sm text-center text-gray-500 py-4">No projects found.</p>}
      </div>
    </div>
  );
}
