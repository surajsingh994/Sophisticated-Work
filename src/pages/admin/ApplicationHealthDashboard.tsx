import React from "react";
import {
  Activity,
  Server,
  Database,
  HardDrive,
  Cpu,
  Network,
  ArrowUpCircle,
  ArrowDownCircle,
} from "lucide-react";
import { Button } from "../../components/ui/button";

export function ApplicationHealthDashboard() {
  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-50">
            Platform Health & Diagnostics
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Real-time telemetry and infrastructure status monitoring.
          </p>
        </div>
        <Button variant="outline" className="gap-2">
          <Activity className="w-4 h-4" /> Export Diagnostic Logs
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <Cpu className="w-5 h-5 text-gray-400" />
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Global CPU Usage
            </span>
          </div>
          <div className="flex items-end gap-2 mb-4">
            <span className="text-3xl font-bold text-gray-900 dark:text-gray-50">42%</span>
            <span className="text-sm text-emerald-600 font-medium flex items-center mb-1">
              <ArrowDownCircle className="w-3 h-3 mr-1" /> 2%
            </span>
          </div>
          <div className="w-full h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#067400] rounded-full"
              style={{ width: "42%" }}
            />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <HardDrive className="w-5 h-5 text-gray-400" />
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Memory Usage
            </span>
          </div>
          <div className="flex items-end gap-2 mb-4">
            <span className="text-3xl font-bold text-gray-900 dark:text-gray-50">18.4</span>
            <span className="text-sm text-gray-500 font-medium mb-1">
              GB / 32 GB
            </span>
          </div>
          <div className="w-full h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-amber-500 rounded-full"
              style={{ width: "58%" }}
            />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <Database className="w-5 h-5 text-gray-400" />
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Database Load
            </span>
          </div>
          <div className="flex items-end gap-2 mb-4">
            <span className="text-3xl font-bold text-gray-900 dark:text-gray-50">1,245</span>
            <span className="text-sm text-gray-500 font-medium mb-1">qps</span>
          </div>
          <div className="w-full h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#067400] rounded-full"
              style={{ width: "35%" }}
            />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <Network className="w-5 h-5 text-gray-400" />
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Active WebSocket Conns
            </span>
          </div>
          <div className="flex items-end gap-2 mb-4">
            <span className="text-3xl font-bold text-gray-900 dark:text-gray-50">4,892</span>
            <span className="text-sm text-red-600 font-medium flex items-center mb-1">
              <ArrowUpCircle className="w-3 h-3 mr-1" /> 12%
            </span>
          </div>
          <div className="w-full h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500 rounded-full"
              style={{ width: "65%" }}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm p-6">
          <h3 className="font-bold text-gray-900 dark:text-gray-50 mb-6 flex items-center gap-2">
            <Server className="w-5 h-5 text-gray-400" /> Services Status
          </h3>
          <div className="space-y-4">
            {[
              {
                name: "Core API Gateway",
                status: "Operational",
                uptime: "99.99%",
                latency: "45ms",
              },
              {
                name: "Real-time Sync Engine",
                status: "Operational",
                uptime: "99.95%",
                latency: "12ms",
              },
              {
                name: "Authentication Provider",
                status: "Operational",
                uptime: "100%",
                latency: "85ms",
              },
              {
                name: "AI Worker Nodes",
                status: "Degraded",
                uptime: "98.50%",
                latency: "1250ms",
              },
              {
                name: "Search Indexer",
                status: "Operational",
                uptime: "99.90%",
                latency: "120ms",
              },
            ].map((service) => (
              <div
                key={service.name}
                className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-100"
              >
                <div>
                  <div className="font-medium text-gray-900 dark:text-gray-50 text-sm">
                    {service.name}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    Latency: {service.latency} • Uptime: {service.uptime}
                  </div>
                </div>
                <span
                  className={`text-[10px] font-bold px-2 py-1 rounded uppercase ${service.status === "Operational" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}
                >
                  {service.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm p-6">
          <h3 className="font-bold text-gray-900 dark:text-gray-50 mb-6 flex items-center gap-2">
            <Activity className="w-5 h-5 text-gray-400" /> Background Jobs &
            Queues
          </h3>
          <div className="space-y-4">
            {[
              {
                queue: "Email Notifications",
                pending: 12,
                processing: 4,
                failed: 0,
                status: "Healthy",
              },
              {
                queue: "File Thumbnail Generation",
                pending: 145,
                processing: 12,
                failed: 3,
                status: "Warning",
              },
              {
                queue: "Search Index Rebuild",
                pending: 0,
                processing: 1,
                failed: 0,
                status: "Healthy",
              },
              {
                queue: "Analytics Aggregation",
                pending: 0,
                processing: 0,
                failed: 0,
                status: "Idle",
              },
            ].map((queue) => (
              <div
                key={queue.queue}
                className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-100"
              >
                <div>
                  <div className="font-medium text-gray-900 dark:text-gray-50 text-sm">
                    {queue.queue}
                  </div>
                  <div className="flex gap-3 text-xs text-gray-500 mt-1">
                    <span>
                      <strong className="text-gray-900 dark:text-gray-50">{queue.pending}</strong>{" "}
                      Pending
                    </span>
                    <span>
                      <strong className="text-gray-900 dark:text-gray-50">
                        {queue.processing}
                      </strong>{" "}
                      Active
                    </span>
                    <span
                      className={
                        queue.failed > 0 ? "text-red-600 font-medium" : ""
                      }
                    >
                      <strong
                        className={
                          queue.failed > 0 ? "text-red-600" : "text-gray-900 dark:text-gray-50"
                        }
                      >
                        {queue.failed}
                      </strong>{" "}
                      Failed
                    </span>
                  </div>
                </div>
                <span
                  className={`text-[10px] font-bold px-2 py-1 rounded uppercase ${queue.status === "Healthy" || queue.status === "Idle" ? "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400" : "bg-amber-50 text-amber-700"}`}
                >
                  {queue.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
