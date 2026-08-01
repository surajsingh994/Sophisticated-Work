import React from "react";
import { Outlet } from "react-router-dom";

export function ClientPortalLayout() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-800 flex flex-col">
      <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 h-16 flex items-center px-6 sticky top-0 z-30">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-md bg-primary-600 flex items-center justify-center">
            <span className="text-white font-bold">C</span>
          </div>
          <span className="font-semibold text-gray-900 dark:text-gray-50">Client Portal</span>
        </div>
        <div className="ml-auto flex items-center gap-4">
          <button className="text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:text-gray-50">
            Support
          </button>
          <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-sm font-medium text-gray-700 dark:text-gray-300">
            J
          </div>
        </div>
      </header>
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  );
}
