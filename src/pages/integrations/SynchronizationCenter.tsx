import React from "react";
import { useIntegration } from "../../contexts/IntegrationContext";
import {
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock,
  Filter,
  AlertTriangle,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { cn } from "../../lib/utils";

export function SynchronizationCenter() {
  const { syncLogs, connectedAccounts, integrations, syncNow } =
    useIntegration();

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-300">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-gray-50">
            Synchronization Center
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Monitor and manage data synchronization across all connected apps.
          </p>
        </div>
        <Button variant="outline" className="gap-2">
          <RefreshCw className="w-4 h-4" /> Sync All Active
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="flex items-center gap-3 text-gray-500 mb-2">
            <RefreshCw className="w-5 h-5 text-blue-500" />
            <span className="text-sm font-medium">Total Syncs</span>
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-50">{syncLogs.length}</p>
        </div>
        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="flex items-center gap-3 text-gray-500 mb-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            <span className="text-sm font-medium">Successful</span>
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-50">
            {syncLogs.filter((l) => l.status === "SUCCESS").length}
          </p>
        </div>
        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="flex items-center gap-3 text-gray-500 mb-2">
            <XCircle className="w-5 h-5 text-red-500" />
            <span className="text-sm font-medium">Failed</span>
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-50">
            {syncLogs.filter((l) => l.status === "FAILED").length}
          </p>
        </div>
        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="flex items-center gap-3 text-gray-500 mb-2">
            <Clock className="w-5 h-5 text-amber-500" />
            <span className="text-sm font-medium">In Progress</span>
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-50">
            {syncLogs.filter((l) => l.status === "IN_PROGRESS").length}
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-800/50">
          <h3 className="font-semibold text-gray-900 dark:text-gray-50">Sync History</h3>
          <Button variant="ghost" size="sm" className="text-gray-500 gap-2">
            <Filter className="w-4 h-4" /> Filter Logs
          </Button>
        </div>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
              <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Integration
              </th>
              <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Account
              </th>
              <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Records
              </th>
              <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Time
              </th>
              <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {syncLogs.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-gray-500">
                  No sync history available.
                </td>
              </tr>
            ) : (
              syncLogs.map((log) => {
                const account = connectedAccounts.find(
                  (ca) => ca.id === log.connectedAccountId,
                );
                const integration = integrations.find(
                  (i) => i.id === log.integrationId,
                );

                return (
                  <tr
                    key={log.id}
                    className="hover:bg-gray-50 dark:bg-gray-800 transition-colors"
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded bg-gray-100 dark:bg-gray-800 flex items-center justify-center shrink-0">
                          {integration?.logoUrl ? (
                            <img
                              src={integration.logoUrl || undefined}
                              alt=""
                              className="w-6 h-6 rounded object-cover"
                            />
                          ) : (
                            <span className="text-xs font-bold text-gray-500">
                              {integration?.name.charAt(0)}
                            </span>
                          )}
                        </div>
                        <span className="font-medium text-gray-900 dark:text-gray-50">
                          {integration?.name || "Unknown"}
                        </span>
                      </div>
                    </td>
                    <td className="p-4 text-sm text-gray-600 dark:text-gray-400">
                      {account?.accountName || "Unknown Account"}
                    </td>
                    <td className="p-4">
                      <span
                        className={cn(
                          "text-xs font-medium px-2 py-1 rounded-md flex items-center gap-1.5 w-fit",
                          log.status === "SUCCESS"
                            ? "bg-emerald-50 text-emerald-700"
                            : log.status === "FAILED"
                              ? "bg-red-50 text-red-700"
                              : "bg-amber-50 text-amber-700",
                        )}
                      >
                        {log.status === "SUCCESS" && (
                          <CheckCircle2 className="w-3 h-3" />
                        )}
                        {log.status === "FAILED" && (
                          <XCircle className="w-3 h-3" />
                        )}
                        {log.status === "IN_PROGRESS" && (
                          <Clock className="w-3 h-3" />
                        )}
                        {log.status}
                      </span>
                    </td>
                    <td className="p-4 text-sm text-gray-600 dark:text-gray-400">
                      {log.recordsSynced} synced
                    </td>
                    <td className="p-4 text-sm text-gray-500">
                      {new Date(log.startedAt).toLocaleString([], {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </td>
                    <td className="p-4 text-right">
                      {log.status === "FAILED" ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:text-gray-50 gap-1.5"
                          onClick={() => account && syncNow(account.id)}
                        >
                          <RefreshCw className="w-3.5 h-3.5" /> Retry
                        </Button>
                      ) : (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-gray-400 hover:text-gray-900 dark:text-gray-50"
                        >
                          Details
                        </Button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
