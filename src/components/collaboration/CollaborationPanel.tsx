import React, { useState } from "react";
import { useCollaboration } from "../../contexts/CollaborationContext";
import { ActivityTimeline } from "./ActivityTimeline";
import { Activity, X, Bell, LayoutDashboard } from "lucide-react";
import { Button } from "../ui/button";
import { cn } from "../../lib/utils";
import { formatDistanceToNow } from "date-fns";

interface CollaborationPanelProps {
  onClose: () => void;
}

export function CollaborationPanel({ onClose }: CollaborationPanelProps) {
  const { notifications, unreadCount, markAsRead } = useCollaboration();
  const [activeTab, setActiveTab] = useState<"activity" | "notifications">(
    "activity",
  );

  return (
    <aside className="w-80 border-l border-gray-200 bg-white flex flex-col h-full absolute right-0 z-20 shadow-xl md:shadow-none md:relative animate-in slide-in-from-right-8 duration-200">
      <div className="h-14 border-b border-gray-200 flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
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

      <div className="flex items-center border-b border-gray-200 px-4 pt-2 shrink-0">
        <button
          onClick={() => setActiveTab("activity")}
          className={cn(
            "pb-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 mr-6",
            activeTab === "activity"
              ? "border-primary-500 text-primary-600"
              : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300",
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
              : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300",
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
          <div className="p-4 flex flex-col h-full">
            <div className="flex-1">
              {/* For workspace activity, we just pretend there's global activity */}
              <div className="py-8 flex flex-col items-center justify-center text-center opacity-50">
                <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mb-3">
                  <Activity className="w-5 h-5 text-gray-400" />
                </div>
                <p className="text-sm font-medium text-gray-900">
                  Workspace Activity
                </p>
                <p className="text-xs text-gray-500 mt-1 max-w-[200px]">
                  General workspace activity will appear here.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-2 space-y-1">
            {notifications.length === 0 ? (
              <div className="py-8 flex flex-col items-center justify-center text-center">
                <Bell className="w-8 h-8 text-gray-300 mb-2" />
                <p className="text-sm font-medium text-gray-900">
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
                      ? "hover:bg-gray-50"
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
                          ? "text-gray-600"
                          : "font-medium text-gray-900",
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
