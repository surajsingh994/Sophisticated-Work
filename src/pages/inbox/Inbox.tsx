import { useAuth } from "../../contexts/AuthContext";
import { formatAppDate } from "../../lib/dateUtils";
import React, { useState, useMemo } from "react";
import { useCollaboration } from "../../contexts/CollaborationContext";
import { 
  Bell, Check, Inbox as InboxIcon, Trash2, Search, Filter, 
  Archive, CheckCircle2, MessageSquare, AlertCircle, FileText
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { cn } from "../../lib/utils";

type FilterType = "ALL" | "UNREAD" | "READ" | "ARCHIVED" | "MENTIONS" | "ASSIGNMENTS";

export function Inbox() {
  const { user } = useAuth();

  const { notifications, markAsRead, markAllAsRead, deleteNotification, archiveNotification } = useCollaboration();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterType>("ALL");
  const [selectedNotifications, setSelectedNotifications] = useState<Set<string>>(new Set());

  const unreadCount = notifications.filter((n) => !n.isRead && !n.isArchived).length;

  const filteredNotifications = useMemo(() => {
    return notifications
      .filter((n) => {
        if (searchQuery) {
          const query = searchQuery.toLowerCase();
          return (
            n.title.toLowerCase().includes(query) ||
            n.body.toLowerCase().includes(query)
          );
        }
        return true;
      })
      .filter((n) => {
        switch (activeFilter) {
          case "UNREAD": return !n.isRead && !n.isArchived;
          case "READ": return n.isRead && !n.isArchived;
          case "ARCHIVED": return n.isArchived;
          case "MENTIONS": return !n.isArchived && n.type === "MENTIONED";
          case "ASSIGNMENTS": return !n.isArchived && n.type === "ASSIGNED_TASK";
          case "ALL":
          default:
            return !n.isArchived;
        }
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [notifications, searchQuery, activeFilter]);

  const toggleSelection = (id: string) => {
    const next = new Set(selectedNotifications);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedNotifications(next);
  };

  const handleBulkMarkRead = () => {
    selectedNotifications.forEach(id => markAsRead(id));
    setSelectedNotifications(new Set());
  };

  const handleBulkArchive = () => {
    selectedNotifications.forEach(id => archiveNotification(id));
    setSelectedNotifications(new Set());
  };

  const handleBulkDelete = () => {
    if (confirm("Are you sure you want to delete selected notifications?")) {
      selectedNotifications.forEach(id => deleteNotification(id));
      setSelectedNotifications(new Set());
    }
  };

  const getIconForType = (type: string) => {
    switch (type) {
      case "ASSIGNED_TASK": return <CheckCircle2 className="w-5 h-5 text-blue-500" />;
      case "MENTIONED": 
      case "COMMENT_ADDED":
      case "REPLY_ADDED":
        return <MessageSquare className="w-5 h-5 text-indigo-500" />;
      case "DUE_DATE_REMINDER": return <AlertCircle className="w-5 h-5 text-amber-500" />;
      case "FILE_UPLOADED": 
      case "ATTACHMENT_ADDED":
        return <FileText className="w-5 h-5 text-emerald-500" />;
      default: return <Bell className="w-5 h-5 text-gray-400" />;
    }
  };

  return (
    <div className="flex h-full bg-gray-50 dark:bg-gray-800 flex-col">
      <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 px-8 py-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary-100 text-primary-700 rounded-xl flex items-center justify-center">
                <InboxIcon className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-50">Inbox</h1>
                <p className="text-sm text-gray-500">
                  You have {unreadCount} unread notifications
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {unreadCount > 0 && (
                <Button variant="outline" onClick={markAllAsRead} className="gap-2 text-gray-600 dark:text-gray-400">
                  <Check className="w-4 h-4" /> Mark all read
                </Button>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
            <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0 hide-scrollbar w-full sm:w-auto">
              {(["ALL", "UNREAD", "READ", "MENTIONS", "ASSIGNMENTS", "ARCHIVED"] as FilterType[]).map((filter) => (
                <button
                  key={filter}
                  onClick={() => {
                    setActiveFilter(filter);
                    setSelectedNotifications(new Set());
                  }}
                  className={cn(
                    "px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors",
                    activeFilter === filter
                      ? "bg-primary-50 text-primary-700"
                      : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:bg-gray-800"
                  )}
                >
                  {filter.charAt(0) + filter.slice(1).toLowerCase()}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64 shrink-0">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search notifications..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white dark:bg-gray-900 transition-all"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-8">
        <div className="max-w-6xl mx-auto h-full flex flex-col">
          {selectedNotifications.size > 0 && (
            <div className="bg-white dark:bg-gray-900 p-3 rounded-t-xl border border-b-0 border-gray-200 dark:border-gray-700 flex items-center justify-between sticky top-0 z-10 shadow-sm">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300 px-3">
                {selectedNotifications.size} selected
              </span>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={handleBulkMarkRead} className="text-gray-600 dark:text-gray-400">
                  <Check className="w-4 h-4 mr-1.5" /> Read
                </Button>
                <Button variant="ghost" size="sm" onClick={handleBulkArchive} className="text-gray-600 dark:text-gray-400">
                  <Archive className="w-4 h-4 mr-1.5" /> Archive
                </Button>
                <Button variant="ghost" size="sm" onClick={handleBulkDelete} className="text-red-600 hover:text-red-700 hover:bg-red-50">
                  <Trash2 className="w-4 h-4 mr-1.5" /> Delete
                </Button>
              </div>
            </div>
          )}

          <div className={cn(
            "bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 shadow-sm flex-1",
            selectedNotifications.size > 0 ? "rounded-b-xl" : "rounded-xl"
          )}>
            {filteredNotifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center p-12">
                <div className="w-16 h-16 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
                  <Bell className="w-8 h-8 text-gray-300" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-50 mb-2">No notifications found</h3>
                <p className="text-sm text-gray-500 max-w-sm">
                  {searchQuery ? "Try adjusting your search terms." : "You're all caught up! Check back later for updates."}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {filteredNotifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={cn(
                      "group p-4 flex gap-4 transition-all hover:bg-gray-50 dark:bg-gray-800",
                      !notification.isRead && "bg-primary-50/20"
                    )}
                  >
                    <div className="flex items-start pt-1">
                      <input
                        type="checkbox"
                        checked={selectedNotifications.has(notification.id)}
                        onChange={() => toggleSelection(notification.id)}
                        className="w-4 h-4 mt-0.5 rounded border-gray-300 dark:border-gray-600 text-primary-600 focus:ring-primary-500 cursor-pointer"
                      />
                    </div>
                    
                    <div 
                      className="flex-1 cursor-pointer min-w-0 flex gap-4"
                      onClick={() => !notification.isRead && markAsRead(notification.id)}
                    >
                      <div className="shrink-0 pt-1">
                        {getIconForType(notification.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4 mb-1">
                          <h4 className={cn(
                            "text-sm pr-4",
                            notification.isRead ? "text-gray-700 dark:text-gray-300 font-medium" : "text-gray-900 dark:text-gray-50 font-bold"
                          )}>
                            {notification.title}
                          </h4>
                          <span className="text-xs text-gray-500 whitespace-nowrap shrink-0">
                            {formatAppDate(notification.createdAt, user)}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 pr-8">
                          {notification.body}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      {!notification.isRead && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => { e.stopPropagation(); markAsRead(notification.id); }}
                          className="h-8 w-8 text-gray-400 hover:text-primary-600"
                          title="Mark as read"
                        >
                          <Check className="w-4 h-4" />
                        </Button>
                      )}
                      {!notification.isArchived && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => { e.stopPropagation(); archiveNotification(notification.id); }}
                          className="h-8 w-8 text-gray-400 hover:text-gray-600 dark:text-gray-400"
                          title="Archive"
                        >
                          <Archive className="w-4 h-4" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => { 
                          e.stopPropagation(); 
                          if (confirm("Delete this notification?")) deleteNotification(notification.id); 
                        }}
                        className="h-8 w-8 text-gray-400 hover:text-red-600 hover:bg-red-50"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

