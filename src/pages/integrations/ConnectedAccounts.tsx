import React from "react";
import { useIntegration } from "../../contexts/IntegrationContext";
import {
  Unplug,
  RefreshCw,
  Settings,
  CheckCircle2,
  Clock,
  ShieldAlert,
} from "lucide-react";
import { Button } from "../../components/ui/button";

export function ConnectedAccounts() {
  const { integrations, connectedAccounts, disconnectIntegration, syncNow } =
    useIntegration();

  if (connectedAccounts.length === 0) {
    return (
      <div className="p-8 max-w-7xl mx-auto h-full flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mx-auto mb-4 border border-gray-200 dark:border-gray-700">
            <Unplug className="w-8 h-8 text-gray-400" />
          </div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-gray-50">
            No connected accounts
          </h2>
          <p className="text-gray-500 mt-2 mb-6">
            You haven't connected any external accounts yet. Visit the
            Marketplace to install integrations.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900 dark:text-gray-50">Connected Accounts</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {connectedAccounts.map((account) => {
          const integration = integrations.find(
            (i) => i.id === account.integrationId,
          );
          if (!integration) return null;

          return (
            <div
              key={account.id}
              className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm relative"
            >
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-100 flex items-center justify-center text-lg font-bold text-gray-700 dark:text-gray-300">
                    {integration.logoUrl ? (
                      <img
                        src={integration.logoUrl || undefined}
                        alt={integration.name}
                        className="w-full h-full object-cover rounded-lg"
                      />
                    ) : (
                      integration.name.charAt(0)
                    )}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-gray-50">
                      {integration.name}
                    </h3>
                    <p className="text-xs text-gray-500">
                      {account.accountName}
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-gray-400 hover:text-red-600"
                  onClick={() => disconnectIntegration(account.id)}
                >
                  <Unplug className="w-4 h-4" />
                </Button>
              </div>

              <div className="space-y-4 mb-6">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Status</span>
                  <span className="flex items-center gap-1.5 text-[#067400] font-medium bg-green-50 px-2 py-0.5 rounded">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Active
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Last Sync</span>
                  <span className="text-gray-900 dark:text-gray-50 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-gray-400" />
                    {account.lastSync
                      ? new Date(account.lastSync).toLocaleString([], {
                          dateStyle: "short",
                          timeStyle: "short",
                        })
                      : "Never"}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Sync Frequency</span>
                  <span className="text-gray-900 dark:text-gray-50">{account.syncFrequency}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Permissions</span>
                  <span className="text-gray-900 dark:text-gray-50 flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 text-gray-400" />
                    {account.permissionsGranted.length} scopes
                  </span>
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  className="flex-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:bg-gray-800 gap-2"
                  onClick={() => syncNow(account.id)}
                >
                  <RefreshCw className="w-4 h-4" /> Sync Now
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="shrink-0 text-gray-500"
                >
                  <Settings className="w-4 h-4" />
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
