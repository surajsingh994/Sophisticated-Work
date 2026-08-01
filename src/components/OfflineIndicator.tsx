import React, { useState, useEffect } from "react";
import {
  WifiOff,
  RefreshCcw,
  CloudOff,
  FileUp,
  ListTodo,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import { cn } from "../lib/utils";
import { Button } from "./ui/button";

export function OfflineIndicator() {
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [isReconnecting, setIsReconnecting] = useState(false);
  const [showQueue, setShowQueue] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsReconnecting(true);
      setTimeout(() => {
        setIsOffline(false);
        setIsReconnecting(false);
        setShowQueue(false);
      }, 3000);
    };

    const handleOffline = () => setIsOffline(true);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  if (!isOffline && !isReconnecting) return null;

  return (
    <>
      <div
        className={cn(
          "fixed top-4 left-1/2 -translate-x-1/2 z-[100] flex justify-center transform transition-transform duration-300",
          isOffline || isReconnecting ? "translate-y-0" : "-translate-y-24",
        )}
      >
        <button
          onClick={() => isOffline && setShowQueue(!showQueue)}
          className={cn(
            "text-white px-4 py-2 rounded-full shadow-lg flex items-center gap-3 text-sm font-medium transition-colors cursor-pointer ring-1",
            isReconnecting
              ? "bg-emerald-600 ring-emerald-500"
              : "bg-gray-900 ring-gray-800 hover:bg-gray-800",
          )}
        >
          {isReconnecting ? (
            <>
              <RefreshCcw className="w-4 h-4 animate-spin" />
              Reconnected. Syncing 3 items...
            </>
          ) : (
            <>
              <WifiOff className="w-4 h-4 text-amber-400" />
              Working Offline (3 changes pending)
            </>
          )}
        </button>
      </div>

      {showQueue && isOffline && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 w-80 bg-white dark:bg-gray-900 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 z-[99] animate-in slide-in-from-top-4 p-4">
          <h3 className="font-bold text-gray-900 dark:text-gray-50 flex items-center gap-2 mb-4">
            <CloudOff className="w-4 h-4 text-gray-400" /> Pending Sync Queue
          </h3>
          <div className="space-y-3">
            <div className="flex gap-3 items-start p-2 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-100">
              <ListTodo className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
              <div>
                <div className="text-xs font-medium text-gray-900 dark:text-gray-50">
                  Task Update
                </div>
                <div className="text-[10px] text-gray-500 line-clamp-1">
                  Status changed to In Progress: 'Q3 Product Plan'
                </div>
              </div>
            </div>
            <div className="flex gap-3 items-start p-2 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-100">
              <FileUp className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
              <div>
                <div className="text-xs font-medium text-gray-900 dark:text-gray-50">
                  File Upload Pending
                </div>
                <div className="text-[10px] text-gray-500 line-clamp-1">
                  Brand_Assets_v2.zip (4.2 MB)
                </div>
              </div>
            </div>
            <div className="flex gap-3 items-start p-2 rounded-lg bg-amber-50 border border-amber-100">
              <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
              <div>
                <div className="text-xs font-medium text-gray-900 dark:text-gray-50">
                  Conflict Detected
                </div>
                <div className="text-[10px] text-gray-500 line-clamp-1">
                  Project description was updated by another user.
                </div>
                <Button
                  variant="ghost"
                  className="h-5 px-2 text-[10px] mt-1 bg-white dark:bg-gray-900 border border-amber-200 text-amber-700"
                >
                  Resolve
                </Button>
              </div>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-gray-100">
            <p className="text-[10px] text-gray-500 text-center">
              Changes will sync automatically when connection is restored.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
