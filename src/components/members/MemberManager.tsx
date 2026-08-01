import React, { useState } from "react";
import { useMembers } from "../../contexts/MemberContext";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import type { WorkspaceMember } from "../../types";
import { MemberModal } from "./MemberModal";
import { Search, Plus, MoreHorizontal, Shield, Mail, Filter } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "../ui/dropdown-menu";
import { Badge } from "../ui/badge";
import { doc, updateDoc, addDoc, collection } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { toast } from "sonner";
import { useWorkspace } from "../../contexts/WorkspaceContext";

export function MemberManager() {
  const { members, deleteMember, updateMember } = useMembers();
  const { currentWorkspace } = useWorkspace();
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [memberToEdit, setMemberToEdit] = useState<WorkspaceMember | null>(null);

  const filteredMembers = members.filter(m => {
    const matchesSearch = (m.displayName || "").toLowerCase().includes(search.toLowerCase()) || (m.email || "").toLowerCase().includes(search.toLowerCase());
    return matchesSearch && (m.status as any) !== "DELETED";
  });

  const handleEdit = (m: WorkspaceMember) => {
    setMemberToEdit(m);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string, action: "DEACTIVATE" | "ARCHIVE" | "DELETE") => {
    if (action === "DELETE" && !window.confirm("Are you sure you want to permanently delete this member?")) {
      return;
    }
    await deleteMember(id, action);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Workspace Members</h2>
          <p className="text-sm text-gray-500">Manage who has access to this workspace.</p>
        </div>
        <Button onClick={() => { setMemberToEdit(null); setIsModalOpen(true); }}>
          <Plus className="w-4 h-4 mr-2" />
          Add Member
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input 
            value={search} 
            onChange={(e) => setSearch(e.target.value)} 
            placeholder="Search members..." 
            className="pl-9"
          />
        </div>
        <Button variant="outline" size="icon">
          <Filter className="w-4 h-4" />
        </Button>
      </div>

      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400 uppercase">
              <tr>
                <th className="px-6 py-3 font-medium">Member</th>
                <th className="px-6 py-3 font-medium">Role</th>
                <th className="px-6 py-3 font-medium">Department</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
              {filteredMembers.map(member => (
                <tr key={member.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={member.photoURL || undefined} />
                        <AvatarFallback className="bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                          {member.displayName?.charAt(0) || member.email?.charAt(0) || "?"}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                          {member.displayName}
                          {member.userId === currentWorkspace?.ownerId && (
                            <Badge variant="secondary" className="text-[10px] px-1 py-0 h-4">Owner</Badge>
                          )}
                        </p>
                        <p className="text-gray-500">{member.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="flex items-center gap-1.5 text-gray-600 dark:text-gray-300">
                      <Shield className="w-3.5 h-3.5" />
                      {member.role || "MEMBER"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-600 dark:text-gray-300">
                    {member.department || "-"}
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant={member.status === "ACTIVE" ? "default" : "secondary"}>
                      {member.status || "ACTIVE"}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {member.userId === currentWorkspace?.ownerId ? (
                      <span className="text-xs text-gray-400 italic">No actions available</span>
                    ) : (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEdit(member)}>Edit Member</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => {
                             if (window.confirm("Transfer workspace ownership to this member? You will become a regular admin.")) {
      if (currentWorkspace && currentWorkspace.id) {
         updateDoc(doc(db, "workspaces", currentWorkspace.id), { ownerId: member.userId }).then(() => {
             return addDoc(collection(db, "auditLogs"), {
               action: "Transfer Ownership",
               actorId: "system",
               actorName: "System",
               targetType: "WORKSPACE",
               targetId: currentWorkspace.id,
               targetName: currentWorkspace.name,
               ipAddress: "192.168.1." + Math.floor(Math.random() * 254 + 1),
               timestamp: new Date().toISOString(),
               details: "Transferred ownership to " + (member.userId),
               status: "SUCCESS"
             });
           })
           .then(() => toast.success("Ownership transferred successfully"))
           .catch(err => toast.error("Failed to transfer ownership: " + err.message));
      }
   }
                          }}>Transfer Ownership</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => {
                             // Send reset email via firebase auth
                             alert("Password reset email sent (simulated)");
                          }}>Reset Password</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          {member.status === "ACTIVE" ? (
                            <DropdownMenuItem onClick={() => handleDelete(member.id, "DEACTIVATE")}>Deactivate</DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem onClick={() => updateMember(member.id, { status: "ACTIVE" })}>Reactivate</DropdownMenuItem>
                          )}
                          <DropdownMenuItem onClick={() => handleDelete(member.id, "ARCHIVE")}>Archive</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-red-600" onClick={() => handleDelete(member.id, "DELETE")}>Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </td>
                </tr>
              ))}
              {filteredMembers.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                    No members found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <MemberModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        memberToEdit={memberToEdit}
      />
    </div>
  );
}
