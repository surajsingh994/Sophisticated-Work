import React from "react";
import { useAuth } from "../contexts/AuthContext";
import { useWorkspace } from "../contexts/WorkspaceContext";
import { useAdmin } from "../contexts/AdminContext";
import { CustomizableDashboard } from "../components/dashboard/CustomizableDashboard";
import { AIDailyBrief } from "../components/dashboard/AIDailyBrief";
import { useCollaboration } from "../contexts/CollaborationContext";
import { Megaphone, X } from "lucide-react";
import { Button } from "../components/ui/button";
import { formatDistanceToNow } from "date-fns";
import { cn } from "../lib/utils";
import { useState, useMemo } from "react";

export function Dashboard() {
  const { user } = useAuth();
  const { currentWorkspace } = useWorkspace();
  const { announcements, unreadCount } = useCollaboration();
  const [dismissedAnnouncements, setDismissedAnnouncements] = useState<Set<string>>(new Set());

  const activeAnnouncements = useMemo(() => {
    return (announcements || []).filter(a => 
      !a.isArchived && 
      (!a.expiresAt || new Date(a.expiresAt) > new Date()) &&
      !dismissedAnnouncements.has(a.id)
    ).sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [announcements, dismissedAnnouncements]);

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  React.useEffect(() => {
    console.info(`[Startup] ${Date.now()} Dashboard Rendered`);
  }, []);

  const { hasPermission } = useAdmin();

  if (!currentWorkspace) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center p-8 text-center animate-in fade-in duration-500">
        <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-6">
          <Megaphone className="w-8 h-8 text-gray-400" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-50 mb-2">
          You have not been assigned to a workspace yet.
        </h2>
        <p className="text-gray-500 max-w-md mx-auto">
          Please contact your administrator to be added to a workspace.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-20 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-gray-50 mb-1">
            {greeting()}, {user?.name?.split(" ")?.[0]}
          </h1>
          <p className="text-gray-500 text-sm">
            Here's your personal dashboard for {currentWorkspace?.name}.
          </p>
        </div>
      </header>

      <AIDailyBrief />

      {/* Announcements */}
      {activeAnnouncements.length > 0 && (
        <div className="space-y-3">
          {activeAnnouncements.map(announcement => (
            <div 
              key={announcement.id} 
              className={cn(
                "rounded-lg p-4 flex gap-4 items-start shadow-sm border",
                announcement.isPinned 
                  ? "bg-indigo-50 border-indigo-100" 
                  : "bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700"
              )}
            >
              <div className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center shrink-0",
                announcement.isPinned ? "bg-indigo-100 text-indigo-600" : "bg-gray-100 dark:bg-gray-800 text-gray-500"
              )}>
                <Megaphone className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0 pt-0.5">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className={cn("text-sm font-semibold", announcement.isPinned ? "text-indigo-900" : "text-gray-900 dark:text-gray-50")}>
                    {announcement.title}
                  </h3>
                  {announcement.isPinned && (
                    <span className="px-2 py-0.5 text-[10px] font-medium bg-indigo-200 text-indigo-800 rounded-full">
                      Pinned
                    </span>
                  )}
                  <span className="text-xs text-gray-500 ml-auto">
                    {formatDistanceToNow(new Date(announcement.createdAt), { addSuffix: true })}
                  </span>
                </div>
                <p className={cn("text-sm line-clamp-2", announcement.isPinned ? "text-indigo-700" : "text-gray-600 dark:text-gray-400")}>
                  {announcement.content}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="shrink-0 -mr-2 -mt-2 text-gray-400 hover:text-gray-700 dark:text-gray-300"
                onClick={() => setDismissedAnnouncements(prev => new Set([...prev, announcement.id]))}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* Customizable Dashboard System */}
      <CustomizableDashboard />
    </div>
  );
}

