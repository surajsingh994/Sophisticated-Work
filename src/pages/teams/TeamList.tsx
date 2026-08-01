import React, { useState } from "react";
import { useOrganization } from "../../contexts/OrganizationContext";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "../../components/ui/avatar";
import { Users, UsersIcon, Archive, Trash2, CheckSquare, Square } from "lucide-react";
import { cn } from "../../lib/utils";
import { Button } from "../../components/ui/button";

import { useNavigate } from "react-router-dom";

interface Props {
  searchQuery: string;
}

export function TeamList({ searchQuery }: Props) {
  const { teams, getEmployee, getTeamMembers, getDepartment, restoreTeam, archiveTeam, deleteTeam } =
    useOrganization();
  const navigate = useNavigate();
  const [showArchived, setShowArchived] = useState(false);
  const [selectedTeams, setSelectedTeams] = useState<string[]>([]);

  const filteredTeams = teams.filter((team) => {
    if (showArchived && !team.isArchived) return false;
    if (!showArchived && team.isArchived) return false;
    
    if (!searchQuery) return true;
    return team.name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const toggleSelection = (teamId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedTeams((prev) =>
      prev.includes(teamId) ? prev.filter((id) => id !== teamId) : [...prev, teamId]
    );
  };

  const selectAll = () => {
    if (selectedTeams.length === filteredTeams.length) {
      setSelectedTeams([]);
    } else {
      setSelectedTeams(filteredTeams.map((t) => t.id));
    }
  };

  const handleBulkArchive = async () => {
    if (confirm(`Archive ${selectedTeams.length} teams?`)) {
      for (const id of selectedTeams) {
        await archiveTeam(id);
      }
      setSelectedTeams([]);
    }
  };

  const handleBulkRestore = async () => {
    if (confirm(`Restore ${selectedTeams.length} teams?`)) {
      for (const id of selectedTeams) {
        await restoreTeam(id);
      }
      setSelectedTeams([]);
    }
  };

  const handleBulkDelete = async () => {
    if (confirm(`Delete ${selectedTeams.length} teams? This action cannot be undone.`)) {
      for (const id of selectedTeams) {
        await deleteTeam(id);
      }
      setSelectedTeams([]);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-4">
          <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-50">
            {showArchived ? "Archived Teams" : "Active Teams"}{" "}
            <span className="text-gray-500 font-normal ml-1">
              ({filteredTeams.length})
            </span>
          </h2>
          
          {selectedTeams.length > 0 && (
            <div className="flex items-center gap-2 bg-primary-50 px-3 py-1.5 rounded-full border border-primary-100">
              <span className="text-xs font-medium text-primary-700">{selectedTeams.length} selected</span>
              <div className="w-px h-4 bg-primary-200 mx-1"></div>
              {showArchived ? (
                <Button size="sm" variant="ghost" onClick={handleBulkRestore} className="h-6 text-xs text-primary-700 hover:text-primary-800 hover:bg-primary-100 px-2">
                  <Archive className="w-3 h-3 mr-1" /> Restore
                </Button>
              ) : (
                <Button size="sm" variant="ghost" onClick={handleBulkArchive} className="h-6 text-xs text-primary-700 hover:text-primary-800 hover:bg-primary-100 px-2">
                  <Archive className="w-3 h-3 mr-1" /> Archive
                </Button>
              )}
              <Button size="sm" variant="ghost" onClick={handleBulkDelete} className="h-6 text-xs text-red-600 hover:text-red-700 hover:bg-red-50 px-2">
                <Trash2 className="w-3 h-3 mr-1" /> Delete
              </Button>
            </div>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          {filteredTeams.length > 0 && (
            <Button variant="ghost" size="sm" onClick={selectAll} className="text-gray-500">
              {selectedTeams.length === filteredTeams.length ? (
                <><CheckSquare className="w-4 h-4 mr-2" /> Deselect All</>
              ) : (
                <><Square className="w-4 h-4 mr-2" /> Select All</>
              )}
            </Button>
          )}
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => {
              setShowArchived(!showArchived);
              setSelectedTeams([]);
            }}
            className={showArchived ? "bg-gray-100 dark:bg-gray-800" : ""}
          >
            <Archive className="w-4 h-4 mr-2" />
            {showArchived ? "Hide Archived" : "Show Archived"}
          </Button>
        </div>
      </div>

      {filteredTeams.length === 0 ? (
        <div className="py-12 flex flex-col items-center justify-center text-center bg-white dark:bg-gray-900 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl">
          <div className="w-12 h-12 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center mb-3">
            <UsersIcon className="w-5 h-5 text-gray-400" />
          </div>
          <h3 className="text-sm font-medium text-gray-900 dark:text-gray-50">No teams found</h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredTeams.map((team) => {
            const lead = team.leadId ? getEmployee(team.leadId) : undefined;
            const members = getTeamMembers(team.id);
            const department = team.departmentId
              ? getDepartment(team.departmentId)
              : undefined;
            const isSelected = selectedTeams.includes(team.id);

            return (
              <div
                key={team.id}
                onClick={() => navigate(`/teams/${team.id}`)}
                className={cn(
                  "bg-white dark:bg-gray-900 border-2 rounded-xl p-5 transition-all cursor-pointer group flex flex-col relative",
                  isSelected ? "border-primary-500 shadow-md ring-1 ring-primary-500 ring-opacity-50" : "border-gray-200 dark:border-gray-700 hover:border-primary-300 hover:shadow-md",
                  team.isArchived && !isSelected && "opacity-75 bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:bg-gray-800"
                )}
              >
                <div className="absolute top-3 right-3 z-10" onClick={(e) => toggleSelection(team.id, e)}>
                  {isSelected ? (
                    <CheckSquare className="w-5 h-5 text-primary-600" />
                  ) : (
                    <Square className="w-5 h-5 text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity" />
                  )}
                </div>
                
                {team.isArchived && !isSelected && (
                  <div className="absolute top-2 left-1/2 -translate-x-1/2 flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">Archived</span>
                  </div>
                )}
                
                <div className="flex items-start justify-between mb-4">
                  <Avatar className="w-12 h-12 border border-gray-100 shadow-sm rounded-xl">
                    <AvatarFallback className="bg-primary-50 text-primary-700 font-semibold rounded-xl text-lg">
                      {team.name.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  {department && (
                    <span className="text-[10px] font-bold tracking-wide uppercase bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 px-2 py-0.5 rounded-full mr-6">
                      {department.name}
                    </span>
                  )}
                </div>

                <div className="mb-4 flex-1">
                  <h3 className="font-bold text-gray-900 dark:text-gray-50 text-lg group-hover:text-primary-600 transition-colors">
                    {team.name}
                  </h3>
                  <p className="text-sm text-gray-500 line-clamp-2 mt-1">
                    {team.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-gray-100 mt-auto">
                  <div className="flex -space-x-2 overflow-hidden">
                    {members.slice(0, 3).map((member) => (
                      <Avatar
                        key={member.id}
                        className="inline-block w-6 h-6 border-2 border-white"
                      >
                        <AvatarImage src={member.avatarUrl || undefined} />
                        <AvatarFallback className="bg-gray-100 dark:bg-gray-800 text-[10px]">
                          {member.name.substring(0, 2)}
                        </AvatarFallback>
                      </Avatar>
                    ))}
                    {members.length > 3 && (
                      <div className="inline-flex items-center justify-center w-6 h-6 rounded-full border-2 border-white bg-gray-50 dark:bg-gray-800 text-[10px] font-medium text-gray-600 dark:text-gray-400 z-10">
                        +{members.length - 3}
                      </div>
                    )}
                    {members.length === 0 && (
                      <span className="text-xs text-gray-400">No members</span>
                    )}
                  </div>

                  {lead && (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-500">Lead</span>
                      <Avatar className="w-6 h-6 border border-gray-100">
                        <AvatarImage src={lead.avatarUrl || undefined} />
                        <AvatarFallback className="bg-primary-50 text-primary-700 text-[10px]">
                          {lead.name.substring(0, 2)}
                        </AvatarFallback>
                      </Avatar>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
