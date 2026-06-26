import React from "react";
import { useOrganization } from "../../contexts/OrganizationContext";
import { Department } from "../../types";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "../../components/ui/avatar";
import { Users, LayoutGrid, Building2 } from "lucide-react";
import { cn } from "../../lib/utils";

interface Props {
  searchQuery: string;
}

export function DepartmentList({ searchQuery }: Props) {
  const { departments, getEmployee, getDepartmentMembers, teams } =
    useOrganization();

  const filteredDepartments = departments.filter((dept) => {
    if (!searchQuery) return true;
    return dept.name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-sm font-semibold text-gray-900">
          All Departments{" "}
          <span className="text-gray-500 font-normal ml-1">
            ({filteredDepartments.length})
          </span>
        </h2>
      </div>

      {filteredDepartments.length === 0 ? (
        <div className="py-12 flex flex-col items-center justify-center text-center bg-white border-2 border-dashed border-gray-200 rounded-xl">
          <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mb-3">
            <Building2 className="w-5 h-5 text-gray-400" />
          </div>
          <h3 className="text-sm font-medium text-gray-900">
            No departments found
          </h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredDepartments.map((dept) => {
            const head = dept.headId ? getEmployee(dept.headId) : undefined;
            const memberCount = getDepartmentMembers(dept.id).length;
            const teamCount = teams.filter(
              (t) => t.departmentId === dept.id,
            ).length;

            return (
              <div
                key={dept.id}
                className="bg-white border border-gray-200 rounded-xl p-5 hover:border-primary-300 hover:shadow-md transition-all cursor-pointer group flex flex-col"
              >
                <div className="flex items-start justify-between mb-4">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-semibold text-lg shadow-sm"
                    style={{ backgroundColor: dept.color || "#9ca3af" }}
                  >
                    {dept.name.substring(0, 1)}
                  </div>
                </div>

                <div className="mb-4 flex-1">
                  <h3 className="font-bold text-gray-900 text-lg group-hover:text-primary-600 transition-colors">
                    {dept.name}
                  </h3>
                  <p className="text-sm text-gray-500 line-clamp-2 mt-1">
                    {dept.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <div
                      className="flex items-center gap-1.5 tooltip-trigger"
                      title="Members"
                    >
                      <Users className="w-4 h-4 text-gray-400" />
                      <span>{memberCount}</span>
                    </div>
                    <div
                      className="flex items-center gap-1.5 tooltip-trigger"
                      title="Teams"
                    >
                      <LayoutGrid className="w-4 h-4 text-gray-400" />
                      <span>{teamCount}</span>
                    </div>
                  </div>

                  {head && (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-500">Head</span>
                      <Avatar className="w-6 h-6 border border-gray-100">
                        <AvatarImage src={head.avatarUrl} />
                        <AvatarFallback className="bg-primary-50 text-primary-700 text-[10px]">
                          {head.name.substring(0, 2)}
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
