import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  CheckSquare,
  FolderKanban,
  Users,
  User,
  FileBox,
  Bot,
  Zap,
  Puzzle,
  Shield,
  Settings,
  LogOut,
  Inbox
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { cn } from "../lib/utils";
import { Avatar, AvatarImage, AvatarFallback } from "../components/ui/avatar";
import { Button } from "../components/ui/button";

interface NavSection {
  title: string;
  items: {
    icon: React.ElementType;
    label: string;
    path: string;
  }[];
}

const navSections: NavSection[] = [
  {
    title: "WORK",
    items: [
      { icon: LayoutDashboard, label: "Dashboard", path: "/" },
      { icon: Inbox, label: "Inbox", path: "/inbox" },
      { icon: CheckSquare, label: "My Tasks", path: "/tasks" },
      { icon: FolderKanban, label: "Projects", path: "/projects" },
    ],
  },
  {
    title: "COLLABORATION",
    items: [
      { icon: Users, label: "Teams", path: "/teams" },
      { icon: FileBox, label: "Files", path: "/files" },
    ],
  },
  {
    title: "PRODUCTIVITY",
    items: [
      { icon: Bot, label: "AI Workspace", path: "/ai" },
      { icon: Zap, label: "Automations", path: "/automations" },
    ],
  },
];

export function MobileMenu() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="flex-1 bg-gray-50 dark:bg-gray-800 flex flex-col overflow-y-auto animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="p-4 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-4">
          <Avatar className="h-12 w-12 border border-gray-100">
            <AvatarImage src={user?.avatarUrl || undefined} alt={user?.name || ""} />
            <AvatarFallback className="bg-primary-100 text-primary-700 text-lg font-bold">
              {user?.name?.substring(0, 2).toUpperCase() || "U"}
            </AvatarFallback>
          </Avatar>
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-gray-50">{user?.name}</h2>
            <p className="text-sm text-gray-500">{user?.email}</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {navSections.map((section) => (
          <div key={section.title} className="space-y-2">
            <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-2 mb-3">
              {section.title}
            </h3>
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden divide-y divide-gray-100">
              {section.items.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-3 p-4 transition-colors",
                      isActive
                        ? "bg-primary-50 text-primary-700 font-medium"
                        : "text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:bg-gray-800",
                    )
                  }
                >
                  <item.icon className={cn(
                    "w-5 h-5 shrink-0",
                    window.location.pathname === item.path ? "text-primary-600" : "text-gray-400"
                  )} />
                  <span className="font-medium">{item.label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="px-4 space-y-2 pb-4">
        <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-2 mb-3">
          PLATFORM
        </h3>
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden divide-y divide-gray-100">
          <NavLink
            to="/integrations"
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 p-4 transition-colors",
                isActive
                  ? "bg-primary-50 text-primary-700 font-medium"
                  : "text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:bg-gray-800",
              )
            }
          >
            <Puzzle className={cn(
              "w-5 h-5 shrink-0",
              window.location.pathname === "/integrations" ? "text-primary-600" : "text-gray-400"
            )} />
            <span className="font-medium">Integrations</span>
          </NavLink>
          <NavLink
            to="/admin"
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 p-4 transition-colors",
                isActive || window.location.pathname.startsWith("/admin")
                  ? "bg-primary-50 text-primary-700 font-medium"
                  : "text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:bg-gray-800",
              )
            }
          >
            <Shield className={cn(
              "w-5 h-5 shrink-0",
              window.location.pathname.startsWith("/admin") ? "text-primary-600" : "text-gray-400"
            )} />
            <span className="font-medium">Admin Center</span>
          </NavLink>
          <NavLink
            to="/settings"
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 p-4 transition-colors",
                isActive
                  ? "bg-primary-50 text-primary-700 font-medium"
                  : "text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:bg-gray-800",
              )
            }
          >
            <Settings className={cn(
              "w-5 h-5 shrink-0",
              window.location.pathname.startsWith("/settings") ? "text-primary-600" : "text-gray-400"
            )} />
            <span className="font-medium">Settings</span>
          </NavLink>
        </div>
      </div>

      <div className="p-4 mt-auto mb-4">
        <Button
          variant="outline"
          className="w-full text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200 gap-2 h-12"
          onClick={() => {
            logout();
            navigate("/login");
          }}
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </Button>
      </div>
    </div>
  );
}
