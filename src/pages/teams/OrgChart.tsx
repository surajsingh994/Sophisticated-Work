import React, { useState } from "react";
import { useOrganization } from "../../contexts/OrganizationContext";
import { Employee } from "../../types";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "../../components/ui/avatar";
import { ZoomIn, ZoomOut, Maximize } from "lucide-react";
import { Button } from "../../components/ui/button";
import { cn } from "../../lib/utils";
import { useNavigate } from "react-router-dom";

interface Props {
  searchQuery: string;
}

export function OrgChart({ searchQuery }: Props) {
  const { employees, getDirectReports, getDepartment } = useOrganization();
  const [zoom, setZoom] = useState(1);
  const navigate = useNavigate();

  // Find root employees (those without a manager)
  const roots = employees.filter((e) => !e.managerId);

  const handleZoomIn = () => setZoom((z) => Math.min(z + 0.2, 2));
  const handleZoomOut = () => setZoom((z) => Math.max(z - 0.2, 0.5));
  const handleZoomReset = () => setZoom(1);

  return (
    <div className="flex flex-col h-full bg-white rounded-xl border border-gray-200 overflow-hidden relative">
      <div className="absolute top-4 right-4 z-10 flex items-center bg-white border border-gray-200 rounded-md shadow-sm">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-gray-500"
          onClick={handleZoomOut}
        >
          <ZoomOut className="w-4 h-4" />
        </Button>
        <span className="text-xs font-medium px-2 w-12 text-center text-gray-600">
          {Math.round(zoom * 100)}%
        </span>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-gray-500"
          onClick={handleZoomIn}
        >
          <ZoomIn className="w-4 h-4" />
        </Button>
        <div className="w-px h-4 bg-gray-200 mx-1" />
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-gray-500"
          onClick={handleZoomReset}
        >
          <Maximize className="w-4 h-4" />
        </Button>
      </div>

      <div className="flex-1 overflow-auto p-8 relative cursor-grab active:cursor-grabbing bg-gray-50/50">
        <div
          className="min-w-max min-h-max transition-transform duration-200 ease-out origin-top flex justify-center pt-8 pb-16"
          style={{ transform: `scale(${zoom})` }}
        >
          {roots.map((root) => (
            <OrgNode
              key={root.id}
              employee={root}
              getDirectReports={getDirectReports}
              getDepartment={getDepartment}
              navigate={navigate}
              searchQuery={searchQuery}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

interface OrgNodeProps {
  key?: string;
  employee: Employee;
  getDirectReports: (id: string) => Employee[];
  getDepartment: (id: string) => any;
  navigate: (path: string) => void;
  searchQuery: string;
}

function OrgNode({
  employee,
  getDirectReports,
  getDepartment,
  navigate,
  searchQuery,
}: OrgNodeProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const reports = getDirectReports(employee.id);
  const department = employee.departmentId
    ? getDepartment(employee.departmentId)
    : undefined;

  const isMatch =
    searchQuery &&
    (employee.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      employee.jobTitle?.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="flex flex-col items-center">
      <div
        onClick={() => navigate(`/teams/employee/${employee.id}`)}
        className={cn(
          "relative w-64 bg-white border rounded-xl p-4 shadow-sm cursor-pointer transition-all z-10",
          isMatch
            ? "border-primary-500 ring-2 ring-primary-100 shadow-md"
            : "border-gray-200 hover:border-gray-300 hover:shadow-md",
        )}
      >
        <div className="flex items-center gap-3">
          <Avatar className="w-12 h-12 border border-gray-100">
            <AvatarImage src={employee.avatarUrl} />
            <AvatarFallback className="bg-primary-50 text-primary-700">
              {employee.name.substring(0, 2)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-bold text-gray-900 truncate">
              {employee.name}
            </h4>
            <p className="text-xs text-primary-600 font-medium truncate">
              {employee.jobTitle}
            </p>
            {department && (
              <p className="text-[10px] text-gray-500 truncate mt-0.5">
                {department.name}
              </p>
            )}
          </div>
        </div>

        {reports.length > 0 && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsExpanded(!isExpanded);
            }}
            className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-6 h-6 bg-white border border-gray-200 rounded-full flex items-center justify-center text-gray-500 hover:text-primary-600 hover:border-primary-200 shadow-sm z-20"
          >
            <span className="text-xs font-bold leading-none mb-0.5">
              {isExpanded ? "-" : "+"}
            </span>
          </button>
        )}
      </div>

      {reports.length > 0 && isExpanded && (
        <div className="relative mt-6 flex justify-center">
          {/* Vertical line down from parent */}
          <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-px h-6 bg-gray-300" />

          {/* Horizontal connecting line */}
          {reports.length > 1 && (
            <div
              className="absolute top-0 left-0 right-0 h-px bg-gray-300"
              style={{
                left: "calc(50% / " + reports.length + ")",
                right: "calc(50% / " + reports.length + ")",
              }}
            />
          )}

          <div className="flex gap-6 pt-6">
            {reports.map((report, index) => (
              <div
                key={report.id}
                className="relative flex flex-col items-center"
              >
                {/* Vertical line up from child */}
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-px h-6 bg-gray-300" />

                {/* Horizontal line extensions for the first and last child if needed (handled by parent horizontal line mostly, but exact CSS might need adjustment in real prod, this works well enough for simple trees) */}
                {reports.length > 1 && (
                  <div
                    className={cn(
                      "absolute -top-6 h-px bg-gray-300 w-1/2",
                      index === 0
                        ? "right-0"
                        : index === reports.length - 1
                          ? "left-0"
                          : "w-full left-0",
                    )}
                  />
                )}

                <OrgNode
                  employee={report}
                  getDirectReports={getDirectReports}
                  getDepartment={getDepartment}
                  navigate={navigate}
                  searchQuery={searchQuery}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
