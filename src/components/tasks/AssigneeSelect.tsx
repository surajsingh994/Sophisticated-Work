import React, { useState, useEffect, useRef } from 'react';
import { db } from '../../lib/firebase';
import { collection, query, where, onSnapshot, getDocs } from 'firebase/firestore';
import { Check, ChevronsUpDown, Search, User as UserIcon } from 'lucide-react';
import { useWorkspace } from '../../contexts/WorkspaceContext';
import { useMembers } from '../../contexts/MemberContext';
import { Button } from '../ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { cn } from '../../lib/utils';

export interface AssigneeData {
  uid: string;
  name: string;
  email: string;
  role?: string;
  department?: string;
  avatarUrl?: string;
}

interface AssigneeSelectProps {
  value: string | undefined;
  onChange: (assignee: AssigneeData | null) => void;
  disabled?: boolean;
}

export function AssigneeSelect({ value, onChange, disabled }: AssigneeSelectProps) {
  const { currentWorkspace } = useWorkspace();
  const { members: workspaceMembers } = useMembers();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [members, setMembers] = useState<AssigneeData[]>([]);
  const [loading, setLoading] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!currentWorkspace?.id) return;
    
    // Instead of doing multiple queries, map the reactive employees from OrganizationContext
    
    const mapped: AssigneeData[] = workspaceMembers
      .filter(m => m.status === 'ACTIVE')
      .map(emp => ({
        uid: emp.id,
        name: emp.displayName || emp.firstName || emp.email?.split('@')?.[0],
        email: emp.email,
        role: emp.jobTitle,
        department: emp.department,
        avatarUrl: emp.photoURL,
    }));
  
    setMembers(mapped);
    setLoading(false);
  }, [currentWorkspace?.id, workspaceMembers]);

  const filteredMembers = members.filter(m => {
    if (!search) return true;
    const term = search.toLowerCase();
    return (
      m.name.toLowerCase().includes(term) ||
      m.email.toLowerCase().includes(term) ||
      (m.role && m.role.toLowerCase().includes(term)) ||
      (m.department && m.department.toLowerCase().includes(term))
    );
  });

  const selectedMember = members.find(m => m.uid === value);

  return (
    <div className="relative w-full" ref={containerRef}>
      <Button
        variant="outline"
        role="combobox"
        aria-expanded={open}
        disabled={disabled || loading}
        className="w-full justify-between bg-white dark:bg-gray-900 text-left font-normal"
        onClick={() => setOpen(!open)}
      >
        {selectedMember ? (
          <div className="flex items-center gap-2 truncate">
            <Avatar className="h-6 w-6">
              <AvatarImage src={selectedMember.avatarUrl || undefined} alt={selectedMember.name} />
              <AvatarFallback className="text-[10px]">{selectedMember.name.substring(0, 2).toUpperCase()}</AvatarFallback>
            </Avatar>
            <span className="truncate">{selectedMember.name}</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-gray-500">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 border-dashed">
              <UserIcon className="h-3 w-3 text-gray-400" />
            </div>
            <span>Unassigned</span>
          </div>
        )}
        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
      </Button>
      
      {open && (
        <div className="absolute z-50 mt-1 w-[300px] rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-0 shadow-md outline-none">
          <div className="flex items-center border-b px-3">
            <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
            <input
              className="flex h-10 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-gray-500 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="Search by name, email, role..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onClick={(e) => e.stopPropagation()}
            />
          </div>
          <div className="max-h-[300px] overflow-y-auto py-1">
            <div
              className={cn(
                "relative flex cursor-pointer select-none items-center rounded-sm px-2 py-2 text-sm outline-none hover:bg-gray-100 dark:bg-gray-800 mx-1",
                !value && "bg-gray-100 dark:bg-gray-800"
              )}
              onClick={() => {
                onChange(null);
                setOpen(false);
              }}
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 border-dashed mr-3">
                <UserIcon className="h-4 w-4 text-gray-400" />
              </div>
              <span>Unassigned</span>
              {!value && <Check className="ml-auto h-4 w-4" />}
            </div>
            
            {filteredMembers.map((member) => (
              <div
                key={member.uid}
                className={cn(
                  "relative flex cursor-pointer select-none items-center rounded-sm px-2 py-2 text-sm outline-none hover:bg-gray-100 dark:bg-gray-800 mx-1",
                  value === member.uid && "bg-gray-100 dark:bg-gray-800"
                )}
                onClick={() => {
                  onChange(member);
                  setOpen(false);
                }}
              >
                <Avatar className="h-8 w-8 mr-3">
                  <AvatarImage src={member.avatarUrl || undefined} alt={member.name} />
                  <AvatarFallback>{member.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="flex flex-col overflow-hidden">
                  <span className="truncate font-medium">{member.name}</span>
                  <span className="truncate text-xs text-gray-500">{member.email}</span>
                  {(member.role || member.department) && (
                    <div className="flex gap-1 mt-0.5">
                      {member.role && <span className="text-[10px] bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded leading-none">{member.role}</span>}
                      {member.department && <span className="text-[10px] bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 px-1.5 py-0.5 rounded leading-none">{member.department}</span>}
                    </div>
                  )}
                </div>
                {value === member.uid && <Check className="ml-auto h-4 w-4 flex-shrink-0" />}
              </div>
            ))}
            
            {filteredMembers.length === 0 && members.length > 0 && (
              <div className="p-4 text-center text-sm text-gray-500">
                No members found.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
