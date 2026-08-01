import React, { useState } from "react";
import {
  Routes,
  Route,
  Navigate,
  useNavigate,
  useLocation,
} from "react-router-dom";
import {
  Puzzle,
  ArrowLeft,
  Settings,
  Search,
  Plus,
  Grid,
  List as ListIcon,
  Shield,
  Activity,
  Code,
  Webhook,
} from "lucide-react";
import { cn } from "../../lib/utils";
import { Button } from "../../components/ui/button";

import { AppMarketplace } from "./AppMarketplace";
import { IntegrationDetails } from "./IntegrationDetails";
import { ConnectedAccounts } from "./ConnectedAccounts";
import { SynchronizationCenter } from "./SynchronizationCenter";
import { DeveloperTools } from "./DeveloperTools";

export function IntegrationCenter() {
  const navigate = useNavigate();
  const location = useLocation();

  const tabs = [
    {
      id: "marketplace",
      label: "Marketplace",
      path: "/integrations",
      icon: Grid,
    },
    {
      id: "connected",
      label: "Connected Apps",
      path: "/integrations/connected",
      icon: Puzzle,
    },
    {
      id: "sync",
      label: "Sync Center",
      path: "/integrations/sync",
      icon: Activity,
    },
    {
      id: "developer",
      label: "Developer Tools",
      path: "/integrations/developer",
      icon: Code,
    },
  ];

  return (
    <div className="flex flex-col h-full bg-gray-50 dark:bg-gray-800/50">
      <div className="px-8 py-6 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
        <div className="flex items-center gap-4 mb-2">
          <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
            <Puzzle className="w-5 h-5 text-purple-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-50">
              Integration Center
            </h1>
            <p className="text-sm text-gray-500">
              Connect and manage your apps, APIs, and data synchronization.
            </p>
          </div>
        </div>

        <div className="flex space-x-6 mt-8">
          {tabs.map((tab) => {
            const isActive =
              location.pathname === tab.path ||
              (tab.path !== "/integrations" &&
                location.pathname.startsWith(tab.path));
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => navigate(tab.path)}
                className={cn(
                  "pb-4 text-sm font-medium border-b-2 transition-colors flex items-center gap-2",
                  isActive
                    ? "border-[#067400] text-[#067400]"
                    : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:border-gray-600",
                )}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <Routes>
          <Route index element={<AppMarketplace />} />
          <Route path="app/:id" element={<IntegrationDetails />} />
          <Route path="connected" element={<ConnectedAccounts />} />
          <Route path="sync" element={<SynchronizationCenter />} />
          <Route path="developer/*" element={<DeveloperTools />} />
          <Route path="*" element={<Navigate to="" replace />} />
        </Routes>
      </div>
    </div>
  );
}
