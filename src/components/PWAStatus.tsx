import React, { useState, useEffect } from "react";
import { Download, X, CloudOff, CloudDrizzle, RefreshCcw } from "lucide-react";
import { Button } from "./ui/button";

export function PWAStatus() {
  const [showInstallPrompt, setShowInstallPrompt] = useState(true);
  const [syncStatus, setSyncStatus] = useState<"idle" | "syncing" | "offline">(
    "idle",
  );

  // Placeholders to simulate progressive rendering and offline features
  useEffect(() => {
    // In a real app, listen to 'beforeinstallprompt'
    const timer = setTimeout(() => {
      setShowInstallPrompt(true);
    }, 10000); // show after 10s as a demo

    return () => clearTimeout(timer);
  }, []);

  if (!showInstallPrompt) return null;

  return (
    <div className="fixed bottom-20 md:bottom-6 left-4 right-4 md:left-auto md:right-6 md:w-80 bg-white dark:bg-gray-900 rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-gray-200 dark:border-gray-700 z-50 p-4 animate-in slide-in-from-bottom-5">
      <div className="flex items-start justify-between">
        <div className="flex gap-3">
          <div className="w-10 h-10 bg-primary-50 rounded-lg flex items-center justify-center shrink-0">
            <Download className="w-5 h-5 text-primary-600" />
          </div>
          <div>
            <h4 className="font-bold text-gray-900 dark:text-gray-50 text-sm">
              Install Sophisticated
            </h4>
            <p className="text-xs text-gray-500 mt-1">
              Get the desktop or mobile app for offline access and better
              performance.
            </p>
          </div>
        </div>
        <button
          onClick={() => setShowInstallPrompt(false)}
          className="text-gray-400 hover:text-gray-600 dark:text-gray-400"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="mt-4 flex gap-2">
        <Button className="w-full bg-primary-600 hover:bg-primary-700 text-white text-xs h-8">
          Install App
        </Button>
      </div>
    </div>
  );
}
