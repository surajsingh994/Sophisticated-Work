import React from "react";
import type { Employee } from "../../types";
import { useOrganization } from "../../contexts/OrganizationContext";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Mail, MapPin, Phone, Briefcase } from "lucide-react";
import { cn } from "../../lib/utils";
import { useNavigate } from "react-router-dom";

interface EmployeeCardProps {
  key?: string;
  employee: Employee;
  viewMode: "grid" | "list";
}

export function EmployeeCard({ employee, viewMode }: EmployeeCardProps) {
  const { getDepartment, getEmployeeTeams } = useOrganization();
  const navigate = useNavigate();

  const department = employee.departmentId
    ? getDepartment(employee.departmentId)
    : undefined;
  const teams = getEmployeeTeams(employee.userId);

  const getAvailabilityColor = (status: string) => {
    switch (status) {
      case "AVAILABLE":
        return "bg-emerald-500";
      case "BUSY":
        return "bg-orange-500";
      case "IN_MEETING":
        return "bg-orange-500";
      case "FOCUS_MODE":
        return "bg-purple-500";
      case "ON_LEAVE":
      case "SICK_LEAVE":
      case "VACATION":
        return "bg-gray-400";
      default:
        return "bg-gray-300";
    }
  };

  if (viewMode === "list") {
    return (
      <div
        onClick={() => navigate(`/teams/employee/${employee.id}`)}
        className="flex items-center gap-4 p-4 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl hover:border-primary-300 hover:shadow-md transition-all cursor-pointer group"
      >
        <div className="relative">
          <Avatar className="w-12 h-12 border border-gray-100">
            <AvatarImage src={employee.avatarUrl || undefined} alt={employee.name} />
            <AvatarFallback className="bg-primary-50 text-primary-700 font-semibold">
              {employee.name.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div
            className={cn(
              "absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-white",
              getAvailabilityColor(employee.availability),
            )}
          />
        </div>

        <div className="flex-1 min-w-0 grid grid-cols-4 gap-4 items-center">
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-gray-50 truncate group-hover:text-primary-600 transition-colors">
              {employee.name}
            </h3>
            <p className="text-sm text-gray-500 truncate">
              {employee.jobTitle}
            </p>
          </div>

          <div>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 truncate">
              {department?.name || "No Department"}
            </p>
            <p className="text-xs text-gray-500 truncate">
              {teams.length > 0
                ? teams.map((t) => t.name).join(", ")
                : "No Team"}
            </p>
          </div>

          <div>
            <div className="flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-400 truncate">
              <Mail className="w-3.5 h-3.5 text-gray-400 shrink-0" />
              <span className="truncate">{employee.email}</span>
            </div>
            {employee.location && (
              <div className="flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-400 truncate mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                <span className="truncate">{employee.location}</span>
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200">
              {employee.organizationRole.replace("_", " ")}
            </span>
          </div>
        </div>
      </div>
    );
  }

  // Grid view
  return (
    <div
      onClick={() => navigate(`/teams/employee/${employee.id}`)}
      className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-5 hover:border-primary-300 hover:shadow-md transition-all cursor-pointer group flex flex-col"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="relative">
          <Avatar className="w-16 h-16 border border-gray-100 shadow-sm">
            <AvatarImage src={employee.avatarUrl || undefined} alt={employee.name} />
            <AvatarFallback className="bg-primary-50 text-primary-700 font-semibold text-lg">
              {employee.name.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div
            className={cn(
              "absolute bottom-0.5 right-0.5 w-4 h-4 rounded-full border-2 border-white",
              getAvailabilityColor(employee.availability),
            )}
          />
        </div>
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400">
          {employee.employeeId}
        </span>
      </div>

      <div className="mb-4">
        <h3 className="font-bold text-gray-900 dark:text-gray-50 text-lg truncate group-hover:text-primary-600 transition-colors">
          {employee.name}
        </h3>
        <p className="text-sm text-primary-600 font-medium truncate mb-1">
          {employee.jobTitle}
        </p>
        <p className="text-xs text-gray-500 truncate flex items-center gap-1">
          <Briefcase className="w-3 h-3" />
          {department?.name || "No Department"}
        </p>
      </div>

      <div className="space-y-2 mb-4 mt-auto">
        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          <Mail className="w-4 h-4 text-gray-400 shrink-0" />
          <span className="truncate">{employee.email}</span>
        </div>
        {employee.location && (
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <MapPin className="w-4 h-4 text-gray-400 shrink-0" />
            <span className="truncate">{employee.location}</span>
          </div>
        )}
      </div>

      <div className="pt-4 border-t border-gray-100 flex flex-wrap gap-1.5">
        {teams.slice(0, 2).map((team) => (
          <span
            key={team.id}
            className="inline-flex items-center px-2 py-1 rounded bg-primary-50 text-primary-700 text-xs font-medium truncate max-w-full"
          >
            {team.name}
          </span>
        ))}
        {teams.length > 2 && (
          <span className="inline-flex items-center px-2 py-1 rounded bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400 text-xs font-medium">
            +{teams.length - 2}
          </span>
        )}
      </div>
    </div>
  );
}
