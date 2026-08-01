import React from "react";
import {
  Routes,
  Route,
  Navigate,
  NavLink,
  useLocation,
} from "react-router-dom";
import {
  CheckSquare,
  Trash2,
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
  Palette,
  BarChart2,
  Download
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
import { EmailDesignSystem } from "./EmailDesignSystem";
import { PlatformSettings } from "./PlatformSettings";
import { ApplicationHealthDashboard } from "./ApplicationHealthDashboard";
import { BrandingCenter } from "./BrandingCenter";

import { ProductHealth } from "../growth/ProductHealth";
import { ProductAnalytics } from "../growth/ProductAnalytics";
import { Trash } from "./Trash";
import { ArchivedItems } from "./ArchivedItems";
import { DepartmentManagement } from "./DepartmentManagement";
import { DataTools } from "../growth/DataTools";

export function AdminCenter() {
  const location = useLocation();

  const navGroups = [
    {
      title: "Workspace",
      items: [
        { label: "Overview", path: "/admin", icon: Activity },
        { label: "Members", path: "/admin/users", icon: Users },
        { label: "Departments", path: "/admin/departments", icon: Building },
        { label: "Projects", path: "/admin/projects", icon: Layout },
        { label: "Tasks", path: "/admin/tasks", icon: CheckSquare },
        { label: "Files", path: "/admin/files", icon: FileText },
        { label: "Notes", path: "/admin/notes", icon: FileText },
      ],
    },
    {
      title: "Management & Security",
      items: [
        { label: "Activity", path: "/admin/activity", icon: Activity },
        { label: "Storage", path: "/admin/storage", icon: HardDrive },
        { label: "Billing", path: "/admin/billing", icon: Database },
        { label: "Permissions", path: "/admin/roles", icon: Key },
        { label: "Audit Logs", path: "/admin/audit", icon: FileText },
      ],
    },
    {
      title: "Data Recovery",
      items: [
        { label: "Archived Items", path: "/admin/archived", icon: Database },
        { label: "Trash", path: "/admin/trash", icon: Trash2 },
      ],
    },
  ];

  return (
    <div className="flex h-full bg-white dark:bg-gray-900 relative">
      {/* Admin Sidebar */}
      <div className="w-64 border-r border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 flex flex-col h-full overflow-y-auto shrink-0 hidden md:flex">
        <div className="p-6 pb-2">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gray-900 flex items-center justify-center shadow-sm">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-gray-900 dark:text-gray-50 leading-tight">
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
                          ? "bg-gray-200/50 text-gray-900 dark:text-gray-50"
                          : "text-gray-600 dark:text-gray-400 hover:bg-gray-200/50 hover:text-gray-900 dark:text-gray-50",
                      )}
                    >
                      <item.icon
                        className={cn(
                          "w-4 h-4 shrink-0",
                          isActive ? "text-gray-900 dark:text-gray-50" : "text-gray-400",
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
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto bg-gray-50 dark:bg-gray-800/30">
        <Routes>
          <Route index element={<AdminDashboard />} />
          <Route path="health" element={<ApplicationHealthDashboard />} />
          <Route path="organization" element={<OrganizationManagement />} />
          <Route path="workspaces" element={<WorkspaceManagement />} />
          <Route path="users" element={<UserAdministration />} />
          <Route path="departments" element={<DepartmentManagement />} />
          <Route path="roles" element={<RoleManagement />} />
          <Route path="security" element={<SecurityCenter />} />
          <Route path="audit" element={<AuditLogs />} />
          <Route path="governance" element={<DataGovernance />} />
          <Route path="backup" element={<BackupRestore />} />
          <Route path="trash" element={<Trash />} />
          <Route path="archived" element={<ArchivedItems />} />
          <Route path="branding" element={<BrandingCenter />} />
          <Route path="email-design" element={<EmailDesignSystem />} />
          <Route path="product-health" element={<ProductHealth />} />
          <Route path="analytics" element={<ProductAnalytics />} />
          <Route path="data" element={<DataTools />} />
          <Route path="settings" element={<PlatformSettings />} />
          
          <Route path="projects" element={<div className="p-8 text-gray-500">Workspace Projects Management</div>} />
          <Route path="tasks" element={<div className="p-8 text-gray-500">Workspace Tasks Management</div>} />
          <Route path="files" element={<div className="p-8 text-gray-500">Workspace Files Management</div>} />
          <Route path="notes" element={<div className="p-8 text-gray-500">Workspace Notes Management</div>} />
          <Route path="activity" element={<div className="p-8 text-gray-500">Workspace Activity Management</div>} />
          <Route path="storage" element={<div className="p-8 text-gray-500">Workspace Storage Management</div>} />
          <Route path="billing" element={<div className="p-8 text-gray-500">Workspace Billing Management</div>} />

          <Route path="*" element={<Navigate to="" replace />} />
        </Routes>
      </div>
    </div>
  );
}
