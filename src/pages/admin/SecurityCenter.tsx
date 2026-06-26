import React from "react";
import { useAdmin } from "../../contexts/AdminContext";
import {
  ShieldAlert,
  ShieldCheck,
  Key,
  Smartphone,
  AlertTriangle,
  Monitor,
  Globe,
  CheckCircle2,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { cn } from "../../lib/utils";

export function SecurityCenter() {
  const { securityEvents } = useAdmin();

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Security Center</h1>
          <p className="text-sm text-gray-500 mt-1">
            Monitor threats, authentication policies, and active sessions.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-lg border border-emerald-100 flex items-center gap-2 font-medium text-sm">
            <ShieldCheck className="w-4 h-4" /> Security Score: 94/100
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Key className="w-4 h-4 text-gray-400" /> Authentication
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Enforce MFA</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  defaultChecked
                />
                <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#067400]"></div>
              </label>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">
                Single Sign-On (SSO)
              </span>
              <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                Configured
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Password Expiration</span>
              <span className="text-sm font-medium text-gray-900">90 Days</span>
            </div>
            <Button variant="outline" className="w-full mt-2 text-xs">
              Configure Policies
            </Button>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Monitor className="w-4 h-4 text-gray-400" /> Session Control
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Idle Timeout</span>
              <span className="text-sm font-medium text-gray-900">30 Mins</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Max Active Sessions</span>
              <span className="text-sm font-medium text-gray-900">
                3 per User
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">IP Restrictions</span>
              <span className="text-xs font-medium text-amber-600 bg-amber-50 px-2 py-0.5 rounded">
                Disabled
              </span>
            </div>
            <Button variant="outline" className="w-full mt-2 text-xs">
              Manage Sessions
            </Button>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-gray-400" /> Device Management
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Require MDM</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" />
                <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#067400]"></div>
              </label>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Block Jailbroken</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  defaultChecked
                />
                <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#067400]"></div>
              </label>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Offline Access</span>
              <span className="text-sm font-medium text-gray-900">7 Days</span>
            </div>
            <Button variant="outline" className="w-full mt-2 text-xs">
              Device Policies
            </Button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-200 bg-gray-50/50 flex justify-between items-center">
          <h3 className="font-semibold text-gray-900 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-500" /> Recent Security
            Events
          </h3>
          <Button variant="ghost" size="sm" className="text-sm text-[#067400]">
            View All
          </Button>
        </div>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-white border-b border-gray-100">
              <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Risk
              </th>
              <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Event Type
              </th>
              <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                User
              </th>
              <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Location / IP
              </th>
              <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Time
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {securityEvents.map((event) => (
              <tr key={event.id} className="hover:bg-gray-50 transition-colors">
                <td className="p-4">
                  <span
                    className={cn(
                      "text-[10px] font-bold px-2 py-0.5 rounded uppercase",
                      event.riskLevel === "HIGH"
                        ? "bg-red-50 text-red-700"
                        : event.riskLevel === "MEDIUM"
                          ? "bg-amber-50 text-amber-700"
                          : "bg-blue-50 text-blue-700",
                    )}
                  >
                    {event.riskLevel}
                  </span>
                </td>
                <td className="p-4 text-sm font-medium text-gray-900">
                  {event.type.replace("_", " ")}
                </td>
                <td className="p-4 text-sm text-gray-600">{event.userName}</td>
                <td className="p-4">
                  <div className="flex items-center gap-1.5 text-sm text-gray-600">
                    <Globe className="w-3.5 h-3.5 text-gray-400" />{" "}
                    {event.location}
                    <span className="text-xs text-gray-400 ml-1">
                      ({event.ipAddress})
                    </span>
                  </div>
                </td>
                <td className="p-4 text-sm text-gray-500">
                  {new Date(event.timestamp).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
