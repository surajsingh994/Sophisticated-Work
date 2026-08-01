import React, { useState } from "react";
import {
  Bell,
  HelpCircle,
  PanelRightOpen,
  PanelRightClose,
  Check,
  Sparkles,
  Download,
  MessageSquare,
  Target,
  Zap
} from "lucide-react";
import { GlobalSearch } from "../components/GlobalSearch";
import { WorkspaceSwitcher } from "../components/WorkspaceSwitcher";
import { useAuth } from "../contexts/AuthContext";
import { useCollaboration } from "../contexts/CollaborationContext";
import { useAI } from "../contexts/AIContext";
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar";
import { Button } from "../components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../components/ui/dropdown-menu";
import { useNavigate } from "react-router-dom";
import { cn } from "../lib/utils";

interface HeaderProps {
  rightPanelOpen: boolean;
  setRightPanelOpen: (v: boolean) => void;
}

export function Header({ rightPanelOpen, setRightPanelOpen }: HeaderProps) {
  const { user, logout } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } =
    useCollaboration();
  const { isSidebarOpen, setIsSidebarOpen } = useAI();
  const navigate = useNavigate();

  return (
    <header className="h-16 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 flex items-center justify-between px-4 lg:px-6 shrink-0 sticky top-0 z-10">
      <div className="flex items-center gap-4 flex-1">
        <div className="hidden md:flex items-center gap-2">
          <WorkspaceSwitcher />
        </div>
        <div className="flex-1 max-w-md ml-0 md:ml-4" data-tour="global-search">
          <GlobalSearch />
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 pl-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          data-tour="ai-trigger"
          className={cn(
            "hidden sm:flex items-center gap-1.5 rounded-full px-3 text-primary-700 bg-primary-50 hover:bg-primary-100",
            isSidebarOpen && "ring-2 ring-primary-500 ring-offset-1",
          )}
        >
          <Sparkles className="w-4 h-4" />
          <span className="font-medium text-xs">Ask AI</span>
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="hidden lg:flex items-center gap-2 rounded-full text-xs font-medium border-gray-200 dark:border-gray-700"
        >
          <Download className="w-3.5 h-3.5" /> Install App
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="text-gray-500 hover:text-gray-900 dark:text-gray-50 rounded-full hidden sm:flex"
            >
              <HelpCircle className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="font-bold text-xs uppercase tracking-widest text-gray-400 p-3 pb-2">Support & Growth</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => navigate("/help")} className="gap-2 py-2.5">
              <HelpCircle className="w-4 h-4 text-primary-600" /> Help Center
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate("/support")} className="gap-2 py-2.5">
              <MessageSquare className="w-4 h-4 text-blue-600" /> Support Center
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => navigate("/roadmap")} className="gap-2 py-2.5">
              <Target className="w-4 h-4 text-purple-600" /> Product Roadmap
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate("/releases")} className="gap-2 py-2.5">
              <Zap className="w-4 h-4 text-amber-600" /> Release Notes
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate("/feedback")} className="gap-2 py-2.5">
              <Sparkles className="w-4 h-4 text-emerald-600" /> Give Feedback
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="text-gray-500 hover:text-gray-900 dark:text-gray-50 rounded-full relative"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-2 right-2 w-2 h-2 bg-primary-500 rounded-full border-2 border-white"></span>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <div className="flex items-center justify-between px-2 py-1.5">
              <span className="font-semibold text-sm">Notifications</span>
              {unreadCount > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 text-xs text-gray-500"
                  onClick={markAllAsRead}
                >
                  <Check className="w-3 h-3 mr-1" /> Mark all read
                </Button>
              )}
            </div>
            <DropdownMenuSeparator />
            <div className="max-h-80 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="p-4 text-center text-sm text-gray-500">
                  No new notifications
                </div>
              ) : (
                notifications.slice(0, 5).map((notification) => (
                  <div
                    key={notification.id}
                    className={cn(
                      "p-3 flex gap-3 text-sm hover:bg-gray-50 dark:bg-gray-800 cursor-pointer transition-colors border-b border-gray-50 last:border-0",
                      notification.isRead ? "opacity-75" : "bg-primary-50/20",
                    )}
                    onClick={() => {
                      markAsRead(notification.id);
                      navigate("/inbox");
                    }}
                  >
                    {!notification.isRead && (
                      <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary-500 shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p
                        className={cn(
                          "font-medium truncate",
                          notification.isRead
                            ? "text-gray-700 dark:text-gray-300"
                            : "text-gray-900 dark:text-gray-50",
                        )}
                      >
                        {notification.title}
                      </p>
                      <p className="text-gray-500 text-xs line-clamp-1 mt-0.5">
                        {notification.body}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="justify-center text-primary-600 font-medium"
              onClick={() => navigate("/inbox")}
            >
              View Inbox
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button
          variant="ghost"
          size="icon"
          className="text-gray-500 hover:text-gray-900 dark:text-gray-50 rounded-full hidden sm:flex"
          onClick={() => setRightPanelOpen(!rightPanelOpen)}
        >
          {rightPanelOpen ? (
            <PanelRightClose className="w-4 h-4" />
          ) : (
            <PanelRightOpen className="w-4 h-4" />
          )}
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild data-tour="user-menu">
            <Button
              variant="ghost"
              className="relative h-8 w-8 rounded-full ml-1"
            >
              <Avatar className="h-8 w-8">
                <AvatarImage src={user?.avatarUrl || undefined} alt={user?.name || ""} />
                <AvatarFallback className="bg-primary-100 text-primary-700 text-xs font-semibold">
                  {user?.name?.substring(0, 2).toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end" forceMount>
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none text-gray-900 dark:text-gray-50">
                  {user?.name}
                </p>
                <p className="text-xs leading-none text-gray-500">
                  {user?.email}
                </p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => navigate("/settings/profile")}>
              Profile
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate("/settings")}>
              Settings
            </DropdownMenuItem>
            <DropdownMenuItem>Keyboard shortcuts</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-danger focus:text-danger focus:bg-red-50"
              onClick={logout}
            >
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
