import React from "react";
import {
  Routes,
  Route,
  Navigate,
  NavLink,
  useLocation,
} from "react-router-dom";
import {
  Shield,
  Building,
  Layout,
  Users,
  Key,
  Lock,
  Activity,
  FileText,
  Database,
  HardDrive,
  Settings,
  Menu,
  X,
  HeartPulse,
} from "lucide-react";
import { cn } from "../../lib/utils";

import { AdminDashboard } from "./AdminDashboard";
import { OrganizationManagement } from "./OrganizationManagement";
import { WorkspaceManagement } from "./WorkspaceManagement";
import { UserAdministration } from "./UserAdministration";
import { RoleManagement } from "./RoleManagement";
import { SecurityCenter } from "./SecurityCenter";
import { AuditLogs } from "./AuditLogs";
import { DataGovernance } from "./DataGovernance";
import { BackupRestore } from "./BackupRestore";
import { PlatformSettings } from "./PlatformSettings";
import { ApplicationHealthDashboard } from "./ApplicationHealthDashboard";

export function AdminCenter() {
  const location = useLocation();

  const navGroups = [
    {
      title: "Platform",
      items: [
        { label: "Overview", path: "/admin", icon: Activity },
        { label: "System Health", path: "/admin/health", icon: HeartPulse },
        { label: "Organization", path: "/admin/organization", icon: Building },
        { label: "Workspaces", path: "/admin/workspaces", icon: Layout },
        { label: "Platform Settings", path: "/admin/settings", icon: Settings },
      ],
    },
    {
      title: "Access Management",
      items: [
        { label: "Users", path: "/admin/users", icon: Users },
        { label: "Roles & Permissions", path: "/admin/roles", icon: Key },
      ],
    },
    {
      title: "Security & Governance",
      items: [
        { label: "Security Center", path: "/admin/security", icon: Shield },
        { label: "Audit Logs", path: "/admin/audit", icon: FileText },
        { label: "Data Governance", path: "/admin/governance", icon: Database },
        { label: "Backup & Restore", path: "/admin/backup", icon: HardDrive },
      ],
    },
  ];

  return (
    <div className="flex h-full bg-white relative">
      {/* Admin Sidebar */}
      <div className="w-64 border-r border-gray-200 bg-gray-50 flex flex-col h-full overflow-y-auto shrink-0 hidden md:flex">
        <div className="p-6 pb-2">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gray-900 flex items-center justify-center shadow-sm">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-gray-900 leading-tight">
                Admin Center
              </h2>
              <p className="text-[11px] text-gray-500 uppercase tracking-wide font-medium mt-0.5">
                Enterprise
              </p>
            </div>
          </div>
        </div>

        <div className="flex-1 py-4 px-3 space-y-6">
          {navGroups.map((group, idx) => (
            <div key={idx}>
              <h3 className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                {group.title}
              </h3>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const isActive =
                    location.pathname === item.path ||
                    (item.path !== "/admin" &&
                      location.pathname.startsWith(item.path));
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                        isActive
                          ? "bg-gray-200/50 text-gray-900"
                          : "text-gray-600 hover:bg-gray-200/50 hover:text-gray-900",
                      )}
                    >
                      <item.icon
                        className={cn(
                          "w-4 h-4 shrink-0",
                          isActive ? "text-gray-900" : "text-gray-400",
                        )}
                      />
                      {item.label}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto bg-gray-50/30">
        <Routes>
          <Route index element={<AdminDashboard />} />
          <Route path="health" element={<ApplicationHealthDashboard />} />
          <Route path="organization" element={<OrganizationManagement />} />
          <Route path="workspaces" element={<WorkspaceManagement />} />
          <Route path="users" element={<UserAdministration />} />
          <Route path="roles" element={<RoleManagement />} />
          <Route path="security" element={<SecurityCenter />} />
          <Route path="audit" element={<AuditLogs />} />
          <Route path="governance" element={<DataGovernance />} />
          <Route path="backup" element={<BackupRestore />} />
          <Route path="settings" element={<PlatformSettings />} />
          <Route path="*" element={<Navigate to="" replace />} />
        </Routes>
      </div>
    </div>
  );
}
