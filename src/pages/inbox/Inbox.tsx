import React from "react";
import { useCollaboration } from "../../contexts/CollaborationContext";
import { Bell, Check, Inbox as InboxIcon } from "lucide-react";
import { Button } from "../../components/ui/button";
import { cn } from "../../lib/utils";

export function Inbox() {
  const { notifications, markAsRead, markAllAsRead } = useCollaboration();

  const unreadCount = notifications.filter(
    (n) => !n.isRead && !n.isArchived,
  ).length;

  return (
    <div className="flex h-full bg-white max-w-5xl mx-auto w-full flex-col p-8 animate-in fade-in duration-300">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-100 text-primary-700 rounded-xl flex items-center justify-center">
            <InboxIcon className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Inbox</h1>
            <p className="text-sm text-gray-500">
              You have {unreadCount} unread notifications
            </p>
          </div>
        </div>
        {unreadCount > 0 && (
          <Button
            variant="outline"
            onClick={markAllAsRead}
            className="gap-2 text-gray-600"
          >
            <Check className="w-4 h-4" />
            Mark all read
          </Button>
        )}
      </div>

      <div className="flex-1 overflow-auto rounded-xl border border-gray-200">
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-8">
            <Bell className="w-12 h-12 text-gray-300 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              You're all caught up!
            </h3>
            <p className="text-sm text-gray-500 max-w-sm">
              When you're assigned a task, mentioned in a comment, or receive
              updates, they'll appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {notifications.map((notification) => (
              <div
                key={notification.id}
                className={cn(
                  "p-4 flex gap-4 transition-colors",
                  notification.isRead ? "bg-white" : "bg-primary-50/30",
                )}
                onClick={() => markAsRead(notification.id)}
              >
                <div className="mt-1">
                  <div
                    className={cn(
                      "w-2.5 h-2.5 rounded-full",
                      notification.isRead ? "bg-transparent" : "bg-primary-500",
                    )}
                  />
                </div>
                <div className="flex-1 cursor-pointer">
                  <div className="flex items-center justify-between mb-1">
                    <h4
                      className={cn(
                        "text-sm",
                        notification.isRead
                          ? "text-gray-700 font-medium"
                          : "text-gray-900 font-bold",
                      )}
                    >
                      {notification.title}
                    </h4>
                    <span className="text-xs text-gray-400">
                      {new Date(notification.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 line-clamp-2">
                    {notification.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
