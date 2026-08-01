import React, { useState } from "react";
import { useAdmin } from "../../contexts/AdminContext";
import {
  FileText,
  Search,
  Filter,
  Download,
  ArrowRight,
  Clock,
  ShieldCheck,
  AlertTriangle,
  XCircle,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { cn } from "../../lib/utils";

export function AuditLogs() {
  const { auditLogs } = useAdmin();
  const [searchTerm, setSearchTerm] = useState("");

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-50">Audit Logs</h1>
          <p className="text-sm text-gray-500 mt-1">
            Immutable record of all platform activities and changes.
          </p>
        </div>
        <Button variant="outline" className="gap-2">
          <Download className="w-4 h-4" /> Export CSV
        </Button>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden flex flex-col h-[calc(100vh-200px)] min-h-[500px]">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row justify-between items-center gap-4 bg-gray-50 dark:bg-gray-800/50 shrink-0">
          <div className="relative flex-1 max-w-xl">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by action, user, or IP address..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-900"
            />
          </div>
          <div className="flex gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 whitespace-nowrap bg-white dark:bg-gray-900 text-xs"
            >
              <Filter className="w-3.5 h-3.5" /> Date Range
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 whitespace-nowrap bg-white dark:bg-gray-900 text-xs"
            >
              <Filter className="w-3.5 h-3.5" /> Event Type
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 whitespace-nowrap bg-white dark:bg-gray-900 text-xs"
            >
              <Filter className="w-3.5 h-3.5" /> User
            </Button>
          </div>
        </div>

        <div className="flex-1 overflow-auto">
          <table className="w-full text-left border-collapse relative">
            <thead className="sticky top-0 z-10 bg-white dark:bg-gray-900 shadow-sm shadow-gray-100">
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Timestamp
                </th>
                <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Action
                </th>
                <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Actor
                </th>
                <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Target
                </th>
                <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  IP Address
                </th>
                <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {auditLogs.map((log) => (
                <tr
                  key={log.id}
                  className="hover:bg-gray-50 dark:bg-gray-800 transition-colors group"
                >
                  <td className="p-4 align-top">
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Clock className="w-3.5 h-3.5 text-gray-400" />
                      {new Date(log.timestamp).toLocaleString([], {
                        dateStyle: "short",
                        timeStyle: "medium",
                      })}
                    </div>
                  </td>
                  <td className="p-4 align-top">
                    <div className="font-medium text-gray-900 dark:text-gray-50 text-sm mb-1">
                      {log.action}
                    </div>
                    <div className="text-xs text-gray-500 max-w-xs truncate">
                      {log.details}
                    </div>
                  </td>
                  <td className="p-4 align-top text-sm text-gray-700 dark:text-gray-300">
                    <div className="font-medium">{log.actorName}</div>
                    <div className="text-xs text-gray-400 font-mono mt-0.5">
                      {log.actorId}
                    </div>
                  </td>
                  <td className="p-4 align-top text-sm">
                    <div className="flex items-center gap-1.5 text-gray-700 dark:text-gray-300">
                      <span className="text-xs text-gray-500 uppercase">
                        {log.targetType}
                      </span>
                      <ArrowRight className="w-3 h-3 text-gray-400" />
                      <span className="font-medium truncate max-w-[150px]">
                        {log.targetName}
                      </span>
                    </div>
                  </td>
                  <td className="p-4 align-top text-xs font-mono text-gray-500">
                    {log.ipAddress}
                  </td>
                  <td className="p-4 align-top">
                    <span
                      className={cn(
                        "text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1 w-fit uppercase",
                        log.status === "SUCCESS"
                          ? "bg-emerald-50 text-emerald-700"
                          : log.status === "WARNING"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-red-50 text-red-700",
                      )}
                    >
                      {log.status === "SUCCESS" && (
                        <ShieldCheck className="w-3 h-3" />
                      )}
                      {log.status === "WARNING" && (
                        <AlertTriangle className="w-3 h-3" />
                      )}
                      {log.status === "FAILURE" && (
                        <XCircle className="w-3 h-3" />
                      )}
                      {log.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
