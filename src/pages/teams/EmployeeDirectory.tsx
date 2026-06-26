import React, { useState } from "react";
import { useOrganization } from "../../contexts/OrganizationContext";
import { EmployeeCard } from "../../components/collaboration/EmployeeCard";
import { LayoutGrid, List } from "lucide-react";
import { cn } from "../../lib/utils";
import { Button } from "../../components/ui/button";

interface Props {
  searchQuery: string;
}

export function EmployeeDirectory({ searchQuery }: Props) {
  const { employees } = useOrganization();
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const filteredEmployees = employees.filter((emp) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      emp.name.toLowerCase().includes(query) ||
      emp.jobTitle?.toLowerCase().includes(query) ||
      emp.email.toLowerCase().includes(query)
    );
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-sm font-semibold text-gray-900">
          All Employees{" "}
          <span className="text-gray-500 font-normal ml-1">
            ({filteredEmployees.length})
          </span>
        </h2>
        <div className="flex items-center bg-white border border-gray-200 rounded-md p-0.5">
          <Button
            variant="ghost"
            size="icon"
            className={cn(
              "h-7 w-7 rounded",
              viewMode === "grid"
                ? "bg-gray-100 text-gray-900"
                : "text-gray-500",
            )}
            onClick={() => setViewMode("grid")}
          >
            <LayoutGrid className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className={cn(
              "h-7 w-7 rounded",
              viewMode === "list"
                ? "bg-gray-100 text-gray-900"
                : "text-gray-500",
            )}
            onClick={() => setViewMode("list")}
          >
            <List className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {filteredEmployees.length === 0 ? (
        <div className="py-12 flex flex-col items-center justify-center text-center bg-white border-2 border-dashed border-gray-200 rounded-xl">
          <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mb-3">
            <LayoutGrid className="w-5 h-5 text-gray-400" />
          </div>
          <h3 className="text-sm font-medium text-gray-900">
            No employees found
          </h3>
          <p className="text-xs text-gray-500 mt-1">
            Try adjusting your search or filters.
          </p>
        </div>
      ) : (
        <div
          className={cn(
            viewMode === "grid"
              ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
              : "flex flex-col gap-3",
          )}
        >
          {filteredEmployees.map((employee) => (
            <EmployeeCard
              key={employee.id}
              employee={employee}
              viewMode={viewMode}
            />
          ))}
        </div>
      )}
    </div>
  );
}
