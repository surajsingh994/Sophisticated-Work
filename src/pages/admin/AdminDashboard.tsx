import React from "react";
import { useAdmin } from "../../contexts/AdminContext";
import {
  Activity,
  Users,
  Layout,
  Database,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Server,
  HardDrive,
  Cpu,
  Globe,
} from "lucide-react";
import { cn } from "../../lib/utils";

export function AdminDashboard() {
  const { users, workspaces, securityEvents, organization } = useAdmin();

  if (!organization) {
    return (
      <div className="p-8 max-w-7xl mx-auto flex items-center justify-center h-64">
        <div className="text-sm text-gray-500 font-medium animate-pulse">
          Retrieving real-time telemetry metrics...
        </div>
      </div>
    );
  }

  const activeUsers = users.filter((u) => u.status === "ACTIVE").length;
  const highRiskEvents = securityEvents.filter(
    (e) => e.riskLevel === "HIGH",
  ).length;

  const stats = [
    {
      label: "Active Users",
      value: activeUsers,
      change: "+12%",
      trend: "up",
      icon: Users,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      label: "Total Workspaces",
      value: workspaces.length,
      change: "+3%",
      trend: "up",
      icon: Layout,
      color: "text-purple-600",
      bg: "bg-purple-50",
    },
    {
      label: "Storage Used",
      value: "1.2 TB",
      change: "+50 GB",
      trend: "up",
      icon: Database,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      label: "Security Alerts",
      value: highRiskEvents,
      change: "-2",
      trend: "down",
      icon: ShieldAlert,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-50">System Health</h1>
          <p className="text-sm text-gray-500 mt-1">
            Platform monitoring and metrics for {organization.name}.
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="flex items-center gap-1.5 text-emerald-600 font-medium bg-emerald-50 px-2.5 py-1 rounded-full">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            All Systems Operational
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div
            key={i}
            className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm"
          >
            <div className="flex items-center justify-between mb-4">
              <div
                className={cn(
                  "w-10 h-10 rounded-lg flex items-center justify-center",
                  stat.bg,
                )}
              >
                <stat.icon className={cn("w-5 h-5", stat.color)} />
              </div>
              <div
                className={cn(
                  "flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full",
                  stat.trend === "up" && stat.label !== "Security Alerts"
                    ? "text-emerald-700 bg-emerald-50"
                    : stat.trend === "down" && stat.label === "Security Alerts"
                      ? "text-emerald-700 bg-emerald-50"
                      : "text-red-700 bg-red-50",
                )}
              >
                {stat.trend === "up" ? (
                  <ArrowUpRight className="w-3 h-3" />
                ) : (
                  <ArrowDownRight className="w-3 h-3" />
                )}
                {stat.change}
              </div>
            </div>
            <h3 className="text-sm font-medium text-gray-500">{stat.label}</h3>
            <p className="text-2xl font-bold text-gray-900 dark:text-gray-50 mt-1">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm p-6">
          <h3 className="text-lg font-bold text-gray-900 dark:text-gray-50 mb-6">
            Platform Activity
          </h3>
          <div className="h-64 flex items-end gap-2">
            {/* Placeholder for chart */}
            {Array.from({ length: 24 }).map((_, i) => (
              <div
                key={i}
                className="flex-1 bg-gray-100 dark:bg-gray-800 rounded-t-sm hover:bg-gray-200 transition-colors relative group"
                style={{ height: `${Math.floor(Math.random() * 60) + 20}%` }}
              >
                <div className="opacity-0 group-hover:opacity-100 absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs py-1 px-2 rounded pointer-events-none whitespace-nowrap z-10 transition-opacity">
                  {Math.floor(Math.random() * 1000)} Req
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-4 text-xs text-gray-400 font-medium">
            <span>00:00</span>
            <span>06:00</span>
            <span>12:00</span>
            <span>18:00</span>
            <span>24:00</span>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm p-6">
          <h3 className="text-lg font-bold text-gray-900 dark:text-gray-50 mb-6">
            Infrastructure
          </h3>
          <div className="space-y-6">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="flex items-center gap-2 text-gray-700 dark:text-gray-300 font-medium">
                  <Server className="w-4 h-4 text-gray-400" /> API Servers
                </span>
                <span className="text-gray-500">4 / 4 Online</span>
              </div>
              <div className="w-full h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 w-full"></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="flex items-center gap-2 text-gray-700 dark:text-gray-300 font-medium">
                  <Database className="w-4 h-4 text-gray-400" /> Database
                  Cluster
                </span>
                <span className="text-gray-500">68% Load</span>
              </div>
              <div className="w-full h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 w-[68%]"></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="flex items-center gap-2 text-gray-700 dark:text-gray-300 font-medium">
                  <HardDrive className="w-4 h-4 text-gray-400" /> Storage Block
                </span>
                <span className="text-gray-500">1.2 TB / 2.0 TB</span>
              </div>
              <div className="w-full h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                <div className="h-full bg-purple-500 w-[60%]"></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="flex items-center gap-2 text-gray-700 dark:text-gray-300 font-medium">
                  <Globe className="w-4 h-4 text-gray-400" /> CDN Edge Nodes
                </span>
                <span className="text-gray-500">100% Hit Rate</span>
              </div>
              <div className="w-full h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 w-[100%]"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
