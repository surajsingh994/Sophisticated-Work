import React, { useState } from "react";
import { useOrganization } from "../../contexts/OrganizationContext";
import { Search, Filter, Plus, Users, LayoutGrid, List } from "lucide-react";
import { Button } from "../../components/ui/button";
import { cn } from "../../lib/utils";
import { EmployeeDirectory } from "./EmployeeDirectory";
import { DepartmentList } from "./DepartmentList";
import { TeamList } from "./TeamList";
import { OrgChart } from "./OrgChart";

type TabView = "directory" | "teams" | "departments" | "orgChart";

export function TeamsDirectory() {
  const [activeTab, setActiveTab] = useState<TabView>("directory");
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <div className="flex flex-col h-full bg-white animate-in fade-in duration-300">
      <div className="flex-none px-6 py-6 border-b border-gray-200">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">
              Organization
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Manage teams, departments, and employee directory.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button className="bg-primary-600 hover:bg-primary-700 text-white gap-2">
              <Plus className="w-4 h-4" /> Add Member
            </Button>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <button
              onClick={() => setActiveTab("directory")}
              className={cn(
                "pb-3 text-sm font-medium border-b-2 transition-colors",
                activeTab === "directory"
                  ? "border-primary-500 text-primary-600"
                  : "border-transparent text-gray-500 hover:text-gray-700",
              )}
            >
              Directory
            </button>
            <button
              onClick={() => setActiveTab("teams")}
              className={cn(
                "pb-3 text-sm font-medium border-b-2 transition-colors",
                activeTab === "teams"
                  ? "border-primary-500 text-primary-600"
                  : "border-transparent text-gray-500 hover:text-gray-700",
              )}
            >
              Teams
            </button>
            <button
              onClick={() => setActiveTab("departments")}
              className={cn(
                "pb-3 text-sm font-medium border-b-2 transition-colors",
                activeTab === "departments"
                  ? "border-primary-500 text-primary-600"
                  : "border-transparent text-gray-500 hover:text-gray-700",
              )}
            >
              Departments
            </button>
            <button
              onClick={() => setActiveTab("orgChart")}
              className={cn(
                "pb-3 text-sm font-medium border-b-2 transition-colors",
                activeTab === "orgChart"
                  ? "border-primary-500 text-primary-600"
                  : "border-transparent text-gray-500 hover:text-gray-700",
              )}
            >
              Org Chart
            </button>
          </div>

          <div className="flex items-center gap-2 mb-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-64 pl-9 pr-4 py-1.5 text-sm rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              className="h-[34px] px-3 text-gray-600"
            >
              <Filter className="w-4 h-4 mr-2" /> Filter
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto bg-gray-50/50 p-6">
        {activeTab === "directory" && (
          <EmployeeDirectory searchQuery={searchQuery} />
        )}
        {activeTab === "teams" && <TeamList searchQuery={searchQuery} />}
        {activeTab === "departments" && (
          <DepartmentList searchQuery={searchQuery} />
        )}
        {activeTab === "orgChart" && <OrgChart searchQuery={searchQuery} />}
      </div>
    </div>
  );
}
