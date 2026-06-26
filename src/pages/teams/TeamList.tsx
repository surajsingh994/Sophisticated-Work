import React from "react";
import { useOrganization } from "../../contexts/OrganizationContext";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "../../components/ui/avatar";
import { Users, UsersIcon } from "lucide-react";
import { cn } from "../../lib/utils";

interface Props {
  searchQuery: string;
}

export function TeamList({ searchQuery }: Props) {
  const { teams, getEmployee, getTeamMembers, getDepartment } =
    useOrganization();

  const filteredTeams = teams.filter((team) => {
    if (!searchQuery) return true;
    return team.name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-sm font-semibold text-gray-900">
          All Teams{" "}
          <span className="text-gray-500 font-normal ml-1">
            ({filteredTeams.length})
          </span>
        </h2>
      </div>

      {filteredTeams.length === 0 ? (
        <div className="py-12 flex flex-col items-center justify-center text-center bg-white border-2 border-dashed border-gray-200 rounded-xl">
          <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mb-3">
            <UsersIcon className="w-5 h-5 text-gray-400" />
          </div>
          <h3 className="text-sm font-medium text-gray-900">No teams found</h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredTeams.map((team) => {
            const lead = team.leadId ? getEmployee(team.leadId) : undefined;
            const members = getTeamMembers(team.id);
            const department = team.departmentId
              ? getDepartment(team.departmentId)
              : undefined;

            return (
              <div
                key={team.id}
                className="bg-white border border-gray-200 rounded-xl p-5 hover:border-primary-300 hover:shadow-md transition-all cursor-pointer group flex flex-col"
              >
                <div className="flex items-start justify-between mb-4">
                  <Avatar className="w-12 h-12 border border-gray-100 shadow-sm rounded-xl">
                    <AvatarFallback className="bg-primary-50 text-primary-700 font-semibold rounded-xl text-lg">
                      {team.name.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  {department && (
                    <span className="text-[10px] font-bold tracking-wide uppercase bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                      {department.name}
                    </span>
                  )}
                </div>

                <div className="mb-4 flex-1">
                  <h3 className="font-bold text-gray-900 text-lg group-hover:text-primary-600 transition-colors">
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
                        <AvatarImage src={member.avatarUrl} />
                        <AvatarFallback className="bg-gray-100 text-[10px]">
                          {member.name.substring(0, 2)}
                        </AvatarFallback>
                      </Avatar>
                    ))}
                    {members.length > 3 && (
                      <div className="inline-flex items-center justify-center w-6 h-6 rounded-full border-2 border-white bg-gray-50 text-[10px] font-medium text-gray-600 z-10">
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
                        <AvatarImage src={lead.avatarUrl} />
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
