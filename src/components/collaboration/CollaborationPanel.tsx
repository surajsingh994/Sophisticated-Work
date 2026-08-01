import React, { useState } from "react";
import { useCollaboration } from "../../contexts/CollaborationContext";
import { Activity, X, Bell, LayoutDashboard, CheckCircle2, MessageSquare, AlertCircle, FileText, ArrowRight } from "lucide-react";
import { Button } from "../ui/button";
import { cn } from "../../lib/utils";
import { formatDistanceToNow } from "date-fns";

interface CollaborationPanelProps {
  onClose: () => void;
}

export function CollaborationPanel({ onClose }: CollaborationPanelProps) {
  const { notifications, unreadCount, markAsRead, activities } = useCollaboration();
  const [activeTab, setActiveTab] = useState<"activity" | "notifications">("activity");

  const globalActivities = activities
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 50); // limit to recent 50

  const getActivityMessage = (activity: any) => {
    switch (activity.type) {
      case "TASK_CREATED": return `Created a new task`;
      case "TASK_COMPLETED": return `Completed task`;
      case "COMMENT_ADDED": return `Added a comment`;
      case "ATTACHMENT_ADDED": return `Uploaded an attachment`;
      case "STATUS_CHANGED": return `Changed status`;
      case "PRIORITY_CHANGED": return `Changed priority`;
      case "ASSIGNEE_CHANGED": return `Reassigned task`;
      case "TASK_UPDATED": return `Updated task`;
      case "TASK_DELETED": return `Deleted task`;
      default: return `Performed an action`;
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "TASK_CREATED":
      case "TASK_UPDATED": return <Activity className="w-4 h-4 text-blue-500" />;
      case "TASK_COMPLETED": return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
      case "COMMENT_ADDED": return <MessageSquare className="w-4 h-4 text-indigo-500" />;
      case "ATTACHMENT_ADDED": return <FileText className="w-4 h-4 text-amber-500" />;
      default: return <ArrowRight className="w-4 h-4 text-gray-400" />;
    }
  };

  return (
    <aside className="w-80 border-l border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 flex flex-col h-full absolute right-0 z-20 shadow-xl md:shadow-none md:relative animate-in slide-in-from-right-8 duration-200">
      <div className="h-14 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-gray-50">
          <LayoutDashboard className="w-4 h-4 text-gray-500" />
          Workspace
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-gray-500 md:hidden"
          onClick={onClose}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex items-center border-b border-gray-200 dark:border-gray-700 px-4 pt-2 shrink-0">
        <button
          onClick={() => setActiveTab("activity")}
          className={cn(
            "pb-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 mr-6",
            activeTab === "activity"
              ? "border-primary-500 text-primary-600"
              : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:border-gray-600",
          )}
        >
          <Activity className="w-4 h-4" /> Activity
        </button>
        <button
          onClick={() => setActiveTab("notifications")}
          className={cn(
            "pb-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2",
            activeTab === "notifications"
              ? "border-primary-500 text-primary-600"
              : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:border-gray-600",
          )}
        >
          <Bell className="w-4 h-4" />
          Notifications
          {unreadCount > 0 && (
            <span className="bg-primary-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full ml-1">
              {unreadCount}
            </span>
          )}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto min-h-0">
        {activeTab === "activity" ? (
          <div className="p-0">
            {globalActivities.length === 0 ? (
              <div className="py-12 flex flex-col items-center justify-center text-center opacity-50 px-4">
                <div className="w-12 h-12 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center mb-3">
                  <Activity className="w-5 h-5 text-gray-400" />
                </div>
                <p className="text-sm font-medium text-gray-900 dark:text-gray-50">No Activity Yet</p>
                <p className="text-xs text-gray-500 mt-1 max-w-[200px]">
                  When actions are performed in the workspace, they will appear here.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {globalActivities.map((activity) => (
                  <div key={activity.id} className="p-4 hover:bg-gray-50 dark:bg-gray-800 transition-colors flex gap-3 group">
                    <div className="mt-0.5 shrink-0">
                      <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 flex items-center justify-center">
                        {getActivityIcon(activity.type)}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-900 dark:text-gray-50 leading-snug">
                        <span className="font-medium">User</span> {getActivityMessage(activity)}
                      </p>
                      {activity.metadata?.title && (
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mt-0.5 truncate">
                          {activity.metadata.title}
                        </p>
                      )}
                      {activity.metadata?.filename && (
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mt-0.5 truncate">
                          {activity.metadata.filename}
                        </p>
                      )}
                      <p className="text-[10px] font-medium text-gray-400 mt-1.5 uppercase tracking-wide">
                        {formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="p-2 space-y-1">
            {notifications.length === 0 ? (
              <div className="py-8 flex flex-col items-center justify-center text-center">
                <Bell className="w-8 h-8 text-gray-300 mb-2" />
                <p className="text-sm font-medium text-gray-900 dark:text-gray-50">
                  All caught up
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  You have no new notifications.
                </p>
              </div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  onClick={() => markAsRead(notification.id)}
                  className={cn(
                    "p-3 rounded-lg flex items-start gap-3 cursor-pointer transition-colors border border-transparent",
                    notification.isRead
                      ? "hover:bg-gray-50 dark:bg-gray-800"
                      : "bg-primary-50/30 border-primary-100 hover:bg-primary-50/50",
                  )}
                >
                  <div className="mt-1">
                    {!notification.isRead ? (
                      <div className="w-2 h-2 rounded-full bg-primary-500 mt-1" />
                    ) : (
                      <div className="w-2 h-2 rounded-full bg-transparent mt-1" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p
                      className={cn(
                        "text-sm mb-1",
                        notification.isRead
                          ? "text-gray-600 dark:text-gray-400"
                          : "font-medium text-gray-900 dark:text-gray-50",
                      )}
                    >
                      {notification.title}
                    </p>
                    <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
                      {notification.body}
                    </p>
                    <p className="text-[10px] font-medium text-gray-400 mt-2 uppercase tracking-wide">
                      {formatDistanceToNow(new Date(notification.createdAt), {
                        addSuffix: true,
                      })}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
