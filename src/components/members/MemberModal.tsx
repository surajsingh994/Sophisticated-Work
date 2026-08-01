import React, { useState, useEffect } from "react";
import { X, Mail, UserPlus, Image as ImageIcon } from "lucide-react";
import { Button } from "../ui/button";
import { ProjectAssignment } from "../shared/ProjectAssignment";
import { useTasks } from "../../contexts/TaskContext";
import { Input } from "../ui/input";
import { EnterpriseModal } from "../ui/enterprise-modal";
import type { WorkspaceMember } from "../../types";
import { useMembers } from "../../contexts/MemberContext";
import { useAdmin } from "../../contexts/AdminContext";
import { toast } from "sonner";
import { cn } from "../../lib/utils";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  memberToEdit?: WorkspaceMember | null;
}

export function MemberModal({ isOpen, onClose, memberToEdit }: Props) {
  const { createMember, updateMember, members } = useMembers();
  const { roles } = useAdmin();
  const { tasks } = useTasks();
  
  const memberTasks = tasks.filter(t => t.assigneeId === memberToEdit?.id);
  const completedTasks = memberTasks.filter(t => t.status === "COMPLETED");
  const pendingTasks = memberTasks.filter(t => t.status !== "COMPLETED");

  const [mode, setMode] = useState<"manual" | "invite">("manual");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [department, setDepartment] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [role, setRole] = useState("MEMBER");
  const [employmentType, setEmploymentType] = useState("FULL_TIME");
  const [timeZone, setTimeZone] = useState("");
  const [status, setStatus] = useState<"ACTIVE" | "INACTIVE" | "ARCHIVED" | "SUSPENDED">("ACTIVE");
  const [managerId, setManagerId] = useState("");
  const [notes, setNotes] = useState("");
  const [photoURL, setPhotoURL] = useState("");
  
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    if (memberToEdit) {
      setMode("manual");
      setFirstName(memberToEdit.firstName || "");
      setLastName(memberToEdit.lastName || "");
      setDisplayName(memberToEdit.displayName || "");
      setEmail(memberToEdit.email || "");
      setPhone(memberToEdit.phone || "");
      setDepartment(memberToEdit.department || "");
      setJobTitle(memberToEdit.jobTitle || "");
      setRole(memberToEdit.role || "MEMBER");
      setEmploymentType(memberToEdit.employmentType || "FULL_TIME");
      setTimeZone(memberToEdit.timeZone || "");
      setStatus(memberToEdit.status || "ACTIVE");
      setManagerId(memberToEdit.managerId || "");
      setNotes(memberToEdit.notes || "");
      setPhotoURL(memberToEdit.photoURL || "");
    } else {
      setFirstName("");
      setLastName("");
      setDisplayName("");
      setEmail("");
      setPhone("");
      setDepartment("");
      setJobTitle("");
      setRole("MEMBER");
      setEmploymentType("FULL_TIME");
      setTimeZone("");
      setStatus("ACTIVE");
      setManagerId("");
      setNotes("");
      setPhotoURL("");
      setPassword("");
      setConfirmPassword("");
    }
  }, [memberToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);
      if (mode === "manual" && !memberToEdit) {
        if (password !== confirmPassword) {
          toast.error("Passwords do not match");
          return;
        }
        if (!password) {
          toast.error("Password is required for manual creation");
          return;
        }
      }

      const data: Partial<WorkspaceMember> = {
        firstName, lastName, displayName, email, phone, department, jobTitle, role, employmentType, timeZone, status, managerId, notes, photoURL
      };

      if (memberToEdit) {
        await updateMember(memberToEdit.id, data);
        toast.success("Member updated successfully");
      } else {
        await createMember(data, { password: mode === "manual" ? password : undefined, inviteByEmail: mode === "invite" });
        toast.success(mode === "invite" ? "Invitation sent!" : "Member created successfully");
      }
      onClose();
    } catch (err: any) {
      toast.error(err.message || "An error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

    return (
    <EnterpriseModal
      open={isOpen}
      onOpenChange={(open) => !open && onClose()}
      title={memberToEdit ? "Edit Member" : "Add Member"}
      hideCloseButton={false}
      contentClassName="max-w-3xl"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={isSubmitting || !displayName || !email}>
            {isSubmitting ? "Saving..." : memberToEdit ? "Save Changes" : "Create Member"}
          </Button>
        </>
      }
    >
      <div className="space-y-6">
            {/* Basic Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">First Name</label>
                <Input value={firstName} onChange={e => setFirstName(e.target.value)} placeholder="John" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Last Name</label>
                <Input value={lastName} onChange={e => setLastName(e.target.value)} placeholder="Doe" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Display Name <span className="text-red-500">*</span></label>
                <Input value={displayName} onChange={e => setDisplayName(e.target.value)} placeholder="John D." required />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Email <span className="text-red-500">*</span></label>
                <Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="john@example.com" required />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Phone</label>
                <Input value={phone} onChange={e => setPhone(e.target.value)} placeholder="+1 234 567 890" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Profile Photo URL</label>
                <Input value={photoURL} onChange={e => setPhotoURL(e.target.value)} placeholder="https://..." />
              </div>
            </div>

            <hr className="border-gray-200 dark:border-gray-800" />

            {/* Work Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Job Title</label>
                <Input value={jobTitle} onChange={e => setJobTitle(e.target.value)} placeholder="Software Engineer" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Department</label>
                <Input value={department} onChange={e => setDepartment(e.target.value)} placeholder="Engineering" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Role</label>
                <select value={role} onChange={e => setRole(e.target.value)} className="w-full rounded-md border p-2 bg-transparent">
                  {roles.map(r => (
                    <option key={r.id} value={r.id.toUpperCase()}>{r.name}</option>
                  ))}
                  {!roles.some(r => r.id.toUpperCase() === role) && role === 'MEMBER' && <option value="MEMBER">Standard Member</option>}
                  {!roles.some(r => r.id.toUpperCase() === role) && role === 'ADMIN' && <option value="ADMIN">Workspace Admin</option>}
                  {!roles.some(r => r.id.toUpperCase() === role) && role === 'OWNER' && <option value="OWNER">Workspace Owner</option>}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Employment Type</label>
                <select value={employmentType} onChange={e => setEmploymentType(e.target.value)} className="flex h-10 w-full rounded-md border border-gray-300 dark:border-gray-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white">
                  <option value="FULL_TIME">Full Time</option>
                  <option value="PART_TIME">Part Time</option>
                  <option value="CONTRACTOR">Contractor</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Timezone</label>
                <Input value={timeZone} onChange={e => setTimeZone(e.target.value)} placeholder="UTC-8" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Status</label>
                <select value={status} onChange={e => setStatus(e.target.value as any)} className="flex h-10 w-full rounded-md border border-gray-300 dark:border-gray-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white">
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                  <option value="SUSPENDED">Suspended</option>
                  <option value="ARCHIVED">Archived</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Manager</label>
                <select value={managerId} onChange={e => setManagerId(e.target.value)} className="flex h-10 w-full rounded-md border border-gray-300 dark:border-gray-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white">
                  <option value="">None</option>
                  {members.filter(m => m.id !== memberToEdit?.id).map(m => (
                    <option key={m.id} value={m.id}>{m.displayName || m.email}</option>
                  ))}
                </select>
              </div>
            </div>

            {!memberToEdit && mode === "manual" && (
              <>
                <hr className="border-gray-200 dark:border-gray-800" />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Password <span className="text-red-500">*</span></label>
                    <Input type="password" value={password} onChange={e => setPassword(e.target.value)} required />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Confirm Password <span className="text-red-500">*</span></label>
                    <Input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required />
                  </div>
                </div>
              </>
            )}

            <hr className="border-gray-200 dark:border-gray-800" />
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Notes</label>
              <textarea 
                value={notes} 
                onChange={e => setNotes(e.target.value)} 
                className="flex w-full rounded-md border border-gray-300 dark:border-gray-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white"
                rows={3}
                placeholder="Internal notes about this member..."
              />
            </div>
        </div>


    </EnterpriseModal>
  );
}