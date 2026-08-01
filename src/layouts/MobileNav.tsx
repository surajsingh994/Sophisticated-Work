import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  CheckSquare,
  Bot,
  Users,
  Settings,
} from "lucide-react";
import { cn } from "../lib/utils";
import { useCollaboration } from "../contexts/CollaborationContext";

const mobileNavItems = [
  { icon: LayoutDashboard, label: "Home", path: "/" },
  { icon: CheckSquare, label: "Tasks", path: "/tasks" },
  { icon: Bot, label: "AI", path: "/ai" },
  { icon: Users, label: "Teams", path: "/teams" },
  { icon: Settings, label: "Menu", path: "/menu" }, // We'll map this to a mobile drawer or menu later
];

export function MobileNav() {
  const { unreadCount } = useCollaboration();

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 flex items-center justify-around z-50 pb-safe">
      {mobileNavItems.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          className={({ isActive }) =>
            cn(
              "flex flex-col items-center justify-center w-full h-full space-y-1 relative",
              isActive
                ? "text-primary-600"
                : "text-gray-500 hover:text-gray-900 dark:text-gray-50",
            )
          }
        >
          {({ isActive }) => (
            <>
              <item.icon
                className={cn("w-5 h-5", isActive && "fill-primary-50")}
                strokeWidth={isActive ? 2.5 : 2}
              />
              <span className="text-[10px] font-medium">{item.label}</span>
              {item.label === "Tasks" && unreadCount > 0 && (
                <div className="absolute top-2 right-1/4 w-2 h-2 bg-primary-500 rounded-full border border-white" />
              )}
            </>
          )}
        </NavLink>
      ))}
    </div>
  );
}
