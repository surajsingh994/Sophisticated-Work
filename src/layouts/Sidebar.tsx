import React from "react";
import { NavLink } from "react-router-dom";
import { useProjects } from "../contexts/ProjectContext";
import { useCollaboration } from "../contexts/CollaborationContext";
import {
  LayoutDashboard,
  CheckSquare,
  FolderKanban,
  Calendar,
  Users,
  BarChart2,
  FileBox,
  Settings,
  ChevronLeft,
  ChevronRight,
  Bot,
  Zap,
  Target,
  Hash,
  Inbox,
  Building2,
  Puzzle,
  Shield,
} from "lucide-react";
import { cn } from "../lib/utils";
import { Button } from "../components/ui/button";

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
}

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/" },
  { icon: Inbox, label: "Inbox", path: "/inbox", badge: true },
  { icon: Bot, label: "AI Workspace", path: "/ai" },
  { icon: Building2, label: "Clients", path: "/clients" },
  { icon: FolderKanban, label: "Projects", path: "/projects" },
  { icon: CheckSquare, label: "My Tasks", path: "/tasks" },
  { icon: Users, label: "Teams", path: "/teams" },
  { icon: Zap, label: "Automations", path: "/automations" },
  { icon: FileBox, label: "Files", path: "/files" },
  { icon: Puzzle, label: "Integrations", path: "/integrations" },
];

export function Sidebar({ collapsed, setCollapsed }: SidebarProps) {
  const { projects } = useProjects();
  const { unreadCount } = useCollaboration();
  const pinnedProjects = projects.filter(
    (p) => p.isFavorite && p.status !== "ARCHIVED",
  );

  return (
    <aside
      className={cn(
        "bg-gray-50 border-r border-gray-200 flex flex-col h-screen transition-all duration-300 relative group",
        collapsed ? "w-16" : "w-64",
      )}
    >
      <div
        className={cn(
          "p-4 border-b border-gray-200 flex items-center h-16",
          collapsed ? "justify-center" : "justify-between",
        )}
      >
        <div className="flex items-center overflow-hidden">
          <img
            src="https://sm-agency.in/Sophisticated_Logo.png"
            alt="Sophisticated Product"
            className={cn("w-auto object-contain", collapsed ? "h-7" : "h-9")}
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCI+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0iI2YxZjVmOSIvPjwvc3ZnPg==";
            }}
          />
        </div>
      </div>

      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-20 bg-white border border-gray-200 rounded-full p-1 text-gray-500 hover:text-gray-900 hover:bg-gray-50 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity focus:outline-none"
      >
        {collapsed ? (
          <ChevronRight className="w-4 h-4" />
        ) : (
          <ChevronLeft className="w-4 h-4" />
        )}
      </button>

      <div className="flex-1 overflow-y-auto py-4 flex flex-col gap-6">
        <nav className="px-3 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors outline-none relative overflow-hidden",
                  isActive
                    ? "bg-primary-50 text-primary-700"
                    : "text-gray-600 hover:bg-primary-50 hover:text-primary-700",
                  collapsed && "justify-center px-0",
                )
              }
              title={collapsed ? item.label : undefined}
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary-500" />
                  )}
                  <item.icon
                    className={cn(
                      "w-4 h-4 shrink-0",
                      collapsed ? "mx-auto" : "",
                    )}
                  />
                  {!collapsed && (
                    <span className="truncate flex-1">{item.label}</span>
                  )}
                  {!collapsed && item.badge && unreadCount > 0 && (
                    <span className="bg-primary-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                      {unreadCount}
                    </span>
                  )}
                  {collapsed && item.badge && unreadCount > 0 && (
                    <div className="absolute top-1 right-1 w-2 h-2 bg-primary-500 rounded-full" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {pinnedProjects.length > 0 && (
          <div className="px-3">
            {!collapsed && (
              <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 px-3">
                Pinned Projects
              </div>
            )}
            <nav className="space-y-1">
              {pinnedProjects.map((project) => (
                <NavLink
                  key={project.id}
                  to={`/projects/${project.id}`}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors outline-none relative overflow-hidden",
                      isActive
                        ? "bg-primary-50 text-primary-700"
                        : "text-gray-600 hover:bg-primary-50 hover:text-primary-700",
                      collapsed && "justify-center px-0",
                    )
                  }
                  title={collapsed ? project.name : undefined}
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary-500" />
                      )}
                      <div
                        className={cn(
                          "w-4 h-4 shrink-0 flex items-center justify-center text-xs font-bold rounded",
                          collapsed ? "mx-auto" : "",
                        )}
                        style={{ color: project.brandColor || "#067400" }}
                      >
                        {project.emoji ? (
                          project.emoji
                        ) : (
                          <Hash className="w-4 h-4" />
                        )}
                      </div>
                      {!collapsed && (
                        <span className="truncate">{project.name}</span>
                      )}
                    </>
                  )}
                </NavLink>
              ))}
            </nav>
          </div>
        )}
      </div>

      <div className="p-3 border-t border-gray-200">
        <NavLink
          to="/admin"
          className={({ isActive }) =>
            cn(
              "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors relative overflow-hidden mb-1",
              isActive || window.location.pathname.startsWith("/admin")
                ? "bg-primary-50 text-primary-700"
                : "text-gray-600 hover:bg-primary-50 hover:text-primary-700",
              collapsed && "justify-center px-0",
            )
          }
          title={collapsed ? "Admin Center" : undefined}
        >
          {({ isActive }) => (
            <>
              {(isActive || window.location.pathname.startsWith("/admin")) && (
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary-500" />
              )}
              <Shield className="w-4 h-4 shrink-0" />
              {!collapsed && <span>Admin Center</span>}
            </>
          )}
        </NavLink>
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            cn(
              "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors relative overflow-hidden",
              isActive
                ? "bg-primary-50 text-primary-700"
                : "text-gray-600 hover:bg-primary-50 hover:text-primary-700",
              collapsed && "justify-center px-0",
            )
          }
          title={collapsed ? "Settings" : undefined}
        >
          {({ isActive }) => (
            <>
              {isActive && (
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary-500" />
              )}
              <Settings className="w-4 h-4 shrink-0" />
              {!collapsed && <span>Settings</span>}
            </>
          )}
        </NavLink>
      </div>
    </aside>
  );
}
