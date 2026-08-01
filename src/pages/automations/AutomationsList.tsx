import { useAuth } from "../../contexts/AuthContext";
import { formatAppDate } from "../../lib/dateUtils";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Search,
  Filter,
  Zap,
  Play,
  Pause,
  MoreHorizontal,
  Settings,
  Clock,
  CheckCircle2,
  XCircle,
  LayoutTemplate,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { cn } from "../../lib/utils";
import { useAutomation } from "../../contexts/AutomationContext";
import type { Automation } from "../../types";

export function AutomationsList() {
  const { user } = useAuth();

  const navigate = useNavigate();
  const { automations, logs } = useAutomation();
  const [activeTab, setActiveTab] = useState<
    "MY" | "WORKSPACE" | "TEMPLATES" | "HISTORY"
  >("WORKSPACE");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredAutomations = automations.filter((a) =>
    a.name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const tabs = [
    { id: "WORKSPACE", label: "Workspace Automations" },
    { id: "MY", label: "My Automations" },
    { id: "TEMPLATES", label: "Templates" },
    { id: "HISTORY", label: "Execution History" },
  ] as const;

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-900 animate-in fade-in duration-300">
      <div className="flex-none px-6 py-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-50 tracking-tight flex items-center gap-2">
              <Zap className="w-6 h-6 text-primary-600" />
              Automation Center
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Build and manage enterprise workflows to automate repetitive
              tasks.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" className="text-gray-600 dark:text-gray-400 gap-2">
              <Settings className="w-4 h-4" /> Settings
            </Button>
            <Button
              className="bg-primary-600 hover:bg-primary-700 text-white gap-2 shadow-sm"
              onClick={() => navigate("/automations/builder/new")}
            >
              <Plus className="w-4 h-4" /> New Automation
            </Button>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6 overflow-x-auto no-scrollbar">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "pb-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap",
                  activeTab === tab.id
                    ? "border-primary-500 text-primary-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:border-gray-600",
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 mb-2 ml-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search automations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-64 pl-9 pr-4 py-1.5 text-sm rounded-md border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              className="h-[34px] px-3 text-gray-600 dark:text-gray-400"
            >
              <Filter className="w-4 h-4 mr-2" /> Filter
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-800/50 p-6">
        <div className="max-w-6xl mx-auto">
          {/* Dashboard Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-5 shadow-sm">
              <p className="text-sm font-medium text-gray-500">Active Rules</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-gray-50 mt-1">{automations.filter(a => a.status === "ACTIVE").length}</p>
            </div>
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-5 shadow-sm">
              <p className="text-sm font-medium text-gray-500">Total Executions</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-gray-50 mt-1">{logs.length}</p>
            </div>
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-5 shadow-sm">
              <p className="text-sm font-medium text-gray-500">Failed Executions</p>
              <p className="text-3xl font-bold text-red-600 mt-1">{logs.filter(l => l.status === "FAILURE").length}</p>
            </div>
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-5 shadow-sm">
              <p className="text-sm font-medium text-gray-500">Success Rate</p>
              <p className="text-3xl font-bold text-emerald-600 mt-1">
                {logs.length > 0 ? Math.round((logs.filter(l => l.status === "SUCCESS").length / logs.length) * 100) : 0}%
              </p>
            </div>
          </div>

          {activeTab === "HISTORY" ? (
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100">
                    <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Automation
                    </th>
                    <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Trigger
                    </th>
                    <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Run Time
                    </th>
                    <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Duration
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {logs.map((log) => {
                    const auto = automations.find(
                      (a) => a.id === log.automationId,
                    );
                    return (
                      <tr
                        key={log.id}
                        className="hover:bg-gray-50 dark:bg-gray-800 transition-colors"
                      >
                        <td className="p-4">
                          <div
                            className={cn(
                              "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium",
                              log.status === "SUCCESS"
                                ? "bg-emerald-50 text-emerald-700"
                                : log.status === "FAILURE"
                                  ? "bg-red-50 text-red-700"
                                  : "bg-blue-50 text-blue-700",
                            )}
                          >
                            {log.status === "SUCCESS" ? (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            ) : log.status === "FAILURE" ? (
                              <XCircle className="w-3.5 h-3.5" />
                            ) : (
                              <Clock className="w-3.5 h-3.5" />
                            )}
                            {log.status}
                          </div>
                        </td>
                        <td className="p-4">
                          <p className="text-sm font-medium text-gray-900 dark:text-gray-50">
                            {auto?.name || "Unknown"}
                          </p>
                          {log.error && (
                            <p className="text-xs text-red-600 mt-1">
                              {log.error}
                            </p>
                          )}
                        </td>
                        <td className="p-4 text-sm text-gray-500">
                          {log.triggerType.replace("_", " ")}
                        </td>
                        <td className="p-4 text-sm text-gray-500">
                          {new Date(log.startedAt).toLocaleString()}
                        </td>
                        <td className="p-4 text-sm text-gray-500">
                          {log.durationMs ? `${log.durationMs}ms` : "-"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : activeTab === "TEMPLATES" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                {
                  name: "Auto-assign tasks based on tags",
                  desc: "Automatically assign tasks to team members based on specific tags.",
                  category: "Task Management",
                },
                {
                  name: "Due Date approaching alert",
                  desc: "Send a notification 2 days before a task is due.",
                  category: "Notifications",
                },
                {
                  name: "Create weekly sprint project",
                  desc: "Automatically create a sprint project every Monday morning.",
                  category: "Project Management",
                },
              ].map((t, i) => (
                <div
                  key={i}
                  className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-5 hover:border-primary-300 transition-colors group cursor-pointer shadow-sm"
                >
                  <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <LayoutTemplate className="w-5 h-5 text-primary-600" />
                  </div>
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-50 mb-1">
                    {t.name}
                  </h3>
                  <p className="text-xs text-gray-500 mb-4 h-8">{t.desc}</p>
                  <div className="flex items-center justify-between mt-auto">
                    <span className="text-[10px] font-semibold tracking-wide uppercase px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400">
                      {t.category}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 text-xs text-primary-600 hover:text-primary-700"
                    >
                      Use Template
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {filteredAutomations.map((auto) => (
                <div
                  key={auto.id}
                  className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-5 hover:shadow-md transition-shadow flex items-center justify-between group cursor-pointer"
                  onClick={() => navigate(`/automations/builder/${auto.id}`)}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={cn(
                        "w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-colors",
                        auto.status === "ACTIVE"
                          ? "bg-primary-50 text-primary-600"
                          : "bg-gray-100 dark:bg-gray-800 text-gray-400",
                      )}
                    >
                      <Zap className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-base font-semibold text-gray-900 dark:text-gray-50 group-hover:text-primary-600 transition-colors">
                          {auto.name}
                        </h3>
                        <span
                          className={cn(
                            "text-[10px] font-bold tracking-wide uppercase px-2 py-0.5 rounded-full border",
                            auto.status === "ACTIVE"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : auto.status === "PAUSED"
                                ? "bg-amber-50 text-amber-700 border-amber-200"
                                : "bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700",
                          )}
                        >
                          {auto.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 mb-3">
                        {auto.description || "No description"}
                      </p>
                      <div className="flex items-center gap-4 text-xs text-gray-500 font-medium">
                        <span className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />{" "}
                          {auto.successCount} runs
                        </span>
                        {auto.failCount > 0 && (
                          <span className="flex items-center gap-1.5 text-red-600">
                            <XCircle className="w-3.5 h-3.5" /> {auto.failCount}{" "}
                            failed
                          </span>
                        )}
                        {auto.lastRunAt && (
                          <span className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5" /> Last run:{" "}
                            {formatAppDate(auto.lastRunAt, user)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div
                    className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Button
                      variant="outline"
                      size="sm"
                      className={cn(
                        "w-[80px]",
                        auto.status === "ACTIVE"
                          ? "text-amber-600 hover:text-amber-700 hover:bg-amber-50 border-amber-200"
                          : "text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 border-emerald-200",
                      )}
                    >
                      {auto.status === "ACTIVE" ? (
                        <>
                          <Pause className="w-3.5 h-3.5 mr-1.5" /> Pause
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5 mr-1.5" /> Start
                        </>
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-gray-400 hover:text-gray-600 dark:text-gray-400"
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
              {filteredAutomations.length === 0 && (
                <div className="text-center p-12 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl">
                  <Zap className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-gray-50 mb-1">
                    No automations found
                  </h3>
                  <p className="text-gray-500 text-sm mb-4">
                    Get started by creating your first automated workflow.
                  </p>
                  <Button
                    className="bg-primary-600 hover:bg-primary-700 text-white"
                    onClick={() => navigate("/automations/builder/new")}
                  >
                    <Plus className="w-4 h-4 mr-2" /> Create Automation
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
