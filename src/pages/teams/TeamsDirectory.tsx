import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useOrganization } from "../../contexts/OrganizationContext";
import { Search, Filter, Plus, Users, LayoutGrid, List } from "lucide-react";
import { Button } from "../../components/ui/button";
import { cn } from "../../lib/utils";
import { EmployeeDirectory } from "./EmployeeDirectory";
import { TeamList } from "./TeamList";
import { CreateTeamModal } from "./CreateTeamModal";
import { MemberModal } from "../../components/members/MemberModal";
import { TeamOverview } from "./TeamOverview";
import { RolesPermissions } from "./RolesPermissions";
import { TeamInvitations } from "./TeamInvitations";
import { TeamWorkload } from "./TeamWorkload";
import { TeamActivity } from "./TeamActivity";
import { TeamSettings } from "./TeamSettings";

type TabView = "overview" | "teams" | "members" | "roles" | "invitations" | "workload" | "activity" | "settings";

export function TeamsDirectory() {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Determine active tab from URL path
  const getActiveTab = (): TabView => {
    const path = location.pathname;
    if (path.endsWith("/teams") || path.endsWith("/teams/")) return "overview";
    if (path.includes("/teams/all")) return "teams";
    if (path.includes("/teams/members")) return "members";
    if (path.includes("/teams/invitations")) return "invitations";
    if (path.includes("/teams/settings")) return "settings";
    if (path.includes("/teams/roles")) return "roles";
    if (path.includes("/teams/workload")) return "workload";
    if (path.includes("/teams/activity")) return "activity";
    return "overview"; // Default to overview
  };

  const activeTab = getActiveTab();

  const handleTabChange = (tab: TabView) => {
    switch (tab) {
      case "overview":
        navigate("/teams");
        break;
      case "teams":
        navigate("/teams/all");
        break;
      case "members":
        navigate("/teams/members");
        break;
      case "invitations":
        navigate("/teams/invitations");
        break;
      case "settings":
        navigate("/teams/settings");
        break;
      case "roles":
        navigate("/teams/roles");
        break;
      case "workload":
        navigate("/teams/workload");
        break;
      case "activity":
        navigate("/teams/activity");
        break;
      default:
        navigate("/teams");
    }
  };

  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateTeamOpen, setIsCreateTeamOpen] = useState(false);
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-900 animate-in fade-in duration-300">
      <div className="flex-none px-6 py-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-50 tracking-tight">
              Teams
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Manage teams, members, and organization structure.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {activeTab === "teams" ? (
              <Button onClick={() => setIsCreateTeamOpen(true)} className="bg-primary-600 hover:bg-primary-700 text-white gap-2 shadow-sm">
                <Plus className="w-4 h-4" /> Create Team
              </Button>
            ) : (
              <Button onClick={() => setIsAddMemberOpen(true)} className="bg-primary-600 hover:bg-primary-700 text-white gap-2 shadow-sm">
                <Plus className="w-4 h-4" /> Add Member
              </Button>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6 overflow-x-auto custom-scrollbar">
            <button
              onClick={() => handleTabChange("overview")}
              className={cn(
                "pb-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap",
                activeTab === "overview"
                  ? "border-primary-500 text-primary-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-300",
              )}
            >
              Overview
            </button>
            <button
              onClick={() => handleTabChange("teams")}
              className={cn(
                "pb-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap",
                activeTab === "teams"
                  ? "border-primary-500 text-primary-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-300",
              )}
            >
              All Teams
            </button>
            <button
              onClick={() => handleTabChange("members")}
              className={cn(
                "pb-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap",
                activeTab === "members"
                  ? "border-primary-500 text-primary-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-300",
              )}
            >
              Members
            </button>
            <button
              onClick={() => handleTabChange("roles")}
              className={cn(
                "pb-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap",
                activeTab === "roles"
                  ? "border-primary-500 text-primary-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-300",
              )}
            >
              Roles & Permissions
            </button>
            <button
              onClick={() => handleTabChange("invitations")}
              className={cn(
                "pb-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap",
                activeTab === "invitations"
                  ? "border-primary-500 text-primary-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-300",
              )}
            >
              Invitations
            </button>
            <button
              onClick={() => handleTabChange("workload")}
              className={cn(
                "pb-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap",
                activeTab === "workload"
                  ? "border-primary-500 text-primary-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-300",
              )}
            >
              Workload
            </button>
            <button
              onClick={() => handleTabChange("activity")}
              className={cn(
                "pb-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap",
                activeTab === "activity"
                  ? "border-primary-500 text-primary-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-300",
              )}
            >
              Activity
            </button>
            <button
              onClick={() => handleTabChange("settings")}
              className={cn(
                "pb-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap",
                activeTab === "settings"
                  ? "border-primary-500 text-primary-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-300",
              )}
            >
              Team Settings
            </button>
          </div>

          <div className="flex items-center gap-2 mb-2 ml-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-48 lg:w-64 pl-9 pr-4 py-1.5 text-sm rounded-md border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              className="h-[34px] px-3 text-gray-600 dark:text-gray-400"
            >
              <Filter className="w-4 h-4 md:mr-2" /> <span className="hidden md:inline">Filter</span>
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-800/50 p-6">
        {activeTab === "overview" && <TeamOverview />}
        {activeTab === "teams" && <TeamList searchQuery={searchQuery} />}
        {activeTab === "members" && <EmployeeDirectory />}
        {activeTab === "roles" && <RolesPermissions />}
        {activeTab === "invitations" && <TeamInvitations />}
        {activeTab === "workload" && <TeamWorkload />}
        {activeTab === "activity" && <TeamActivity />}
        {activeTab === "settings" && <TeamSettings />}
      </div>

      <CreateTeamModal 
        isOpen={isCreateTeamOpen} 
        onClose={() => setIsCreateTeamOpen(false)} 
      />
      <MemberModal
        isOpen={isAddMemberOpen}
        onClose={() => setIsAddMemberOpen(false)}
      />
    </div>
  );
}
