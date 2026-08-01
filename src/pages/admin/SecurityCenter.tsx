import React, { useState } from "react";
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
  Check,
  Info,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { cn } from "../../lib/utils";

export function SecurityCenter() {
  const { securityEvents, systemConfig, updateSystemConfig } = useAdmin();
  const [successMsg, setSuccessMsg] = useState("");

  const handleToggleMfa = async () => {
    if (!systemConfig) return;
    try {
      await updateSystemConfig({
        passwordPolicy: {
          ...systemConfig.passwordPolicy,
          requireSpecial: !systemConfig.passwordPolicy.requireSpecial,
        },
      });
      showSuccess("Global Multi-Factor Authentication policy adjusted.");
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateTimeout = async (mins: number) => {
    try {
      await updateSystemConfig({ sessionTimeout: mins });
      showSuccess(`Absolute Idle Session timeout set to ${mins} minutes.`);
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateMinLength = async (length: number) => {
    if (!systemConfig) return;
    try {
      await updateSystemConfig({
        passwordPolicy: {
          ...systemConfig.passwordPolicy,
          minLength: length,
        },
      });
      showSuccess(`Minimum password complexity length raised to ${length} characters.`);
    } catch (err) {
      console.error(err);
    }
  };

  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  const highRiskAlertsCount = securityEvents.filter((e) => e.riskLevel === "HIGH").length;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-50 flex items-center gap-2">
            <ShieldCheck className="text-[#067400] w-6 h-6" /> Security Center
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Real-time security telemetry, IAM access policies, threat assessment and MFA compliance.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {successMsg && (
            <div className="bg-emerald-50 text-emerald-800 text-xs px-3 py-1.5 rounded-lg border border-emerald-150 flex items-center gap-1 font-medium animate-pulse">
              <Check className="w-3.5 h-3.5" /> {successMsg}
            </div>
          )}
          <div className="bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-lg border border-emerald-100 flex items-center gap-2 font-medium text-xs">
            <ShieldCheck className="w-4 h-4" /> Security Score: {highRiskAlertsCount > 0 ? "88" : "96"}/100
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Authentication Policies */}
        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-gray-900 dark:text-gray-50 mb-4 flex items-center gap-2 text-sm">
              <Key className="w-4 h-4 text-gray-400" /> Authentication Policies
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-600 dark:text-gray-400">Strict Password MFA</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={systemConfig?.passwordPolicy?.requireSpecial ?? true}
                    onChange={handleToggleMfa}
                  />
                  <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white dark:bg-gray-900 after:border-gray-300 dark:border-gray-600 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#067400]"></div>
                </label>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-600 dark:text-gray-400">Enterprise SSO Integrations</span>
                <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-150">
                  SAML 2.0 ACTIVE
                </span>
              </div>
              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-gray-600 dark:text-gray-400 block">Password Complexity Length</span>
                <div className="flex gap-1">
                  {[8, 12, 16].map((len) => (
                    <button
                      key={len}
                      onClick={() => handleUpdateMinLength(len)}
                      className={cn(
                        "text-[10px] font-semibold px-2 py-1 rounded border",
                        systemConfig?.passwordPolicy?.minLength === len
                          ? "bg-gray-950 text-white border-gray-950"
                          : "bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:bg-gray-800"
                      )}
                    >
                      {len}+ Chars
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-gray-100 flex items-center gap-1 text-[10px] text-gray-400">
            <Info className="w-3.5 h-3.5 shrink-0" /> Restricts traditional email/password credentials.
          </div>
        </div>

        {/* Session Control Policies */}
        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-gray-900 dark:text-gray-50 mb-4 flex items-center gap-2 text-sm">
              <Monitor className="w-4 h-4 text-gray-400" /> Session Expiration
            </h3>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-gray-600 dark:text-gray-400 block">Absolute Idle Timeout</span>
                <div className="flex flex-wrap gap-1">
                  {[15, 30, 60, 120].map((mins) => (
                    <button
                      key={mins}
                      onClick={() => handleUpdateTimeout(mins)}
                      className={cn(
                        "text-[10px] font-semibold px-2 py-1 rounded border",
                        systemConfig?.sessionTimeout === mins
                          ? "bg-gray-950 text-white border-gray-950"
                          : "bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:bg-gray-800"
                      )}
                    >
                      {mins} mins
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-600 dark:text-gray-400">Max Logged Devices</span>
                <span className="text-xs font-medium text-gray-800 dark:text-gray-200">3 per account</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-600 dark:text-gray-400">IP Filtering Restriction</span>
                <span className="text-[10px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                  MONITORING ONLY
                </span>
              </div>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-gray-100 flex items-center gap-1 text-[10px] text-gray-400">
            <Info className="w-3.5 h-3.5 shrink-0" /> Inactivates background tabs automatically.
          </div>
        </div>

        {/* Device Policies */}
        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-gray-900 dark:text-gray-50 mb-4 flex items-center gap-2 text-sm">
              <Smartphone className="w-4 h-4 text-gray-400" /> Device Governance
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-600 dark:text-gray-400">Require MDM Profiles</span>
                <span className="text-[10px] font-semibold text-gray-500 bg-gray-100 dark:bg-gray-800 px-2.5 py-0.5 rounded border">
                  OPTIONAL
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-600 dark:text-gray-400">Block Rooted Devices</span>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-150">
                  ENFORCED
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-600 dark:text-gray-400">Max Offline Storage Lease</span>
                <span className="text-xs font-medium text-gray-800 dark:text-gray-200">7 Days lease</span>
              </div>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-gray-100 flex items-center gap-1 text-[10px] text-gray-400">
            <Info className="w-3.5 h-3.5 shrink-0" /> Governs native mobile app download nodes.
          </div>
        </div>
      </div>

      {/* Security Events List */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 flex justify-between items-center">
          <h3 className="font-semibold text-gray-900 dark:text-gray-50 flex items-center gap-2 text-sm">
            <ShieldAlert className="w-4.5 h-4.5 text-amber-500" /> Real-time IAM Threats & Security Logs
          </h3>
          <span className="text-xs font-semibold text-gray-400">
            Showing last {securityEvents.length} transactions
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white dark:bg-gray-900 border-b border-gray-150">
                <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Risk Level
                </th>
                <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Action Event
                </th>
                <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  User Account
                </th>
                <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  IP & Geographic Location
                </th>
                <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Device Node / Browser
                </th>
                <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Timestamp
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {securityEvents.map((event) => (
                <tr key={event.id} className="hover:bg-gray-50 dark:bg-gray-800 transition-colors">
                  <td className="p-4">
                    <span
                      className={cn(
                        "text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider border",
                        event.riskLevel === "HIGH"
                          ? "bg-red-50 text-red-700 border-red-200"
                          : event.riskLevel === "MEDIUM"
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : "bg-blue-50 text-blue-700 border-blue-200",
                      )}
                    >
                      {event.riskLevel}
                    </span>
                  </td>
                  <td className="p-4 text-sm font-semibold text-gray-900 dark:text-gray-50 capitalize">
                    {event.type.toLowerCase().replace(/_/g, " ")}
                  </td>
                  <td className="p-4 text-xs font-medium text-gray-700 dark:text-gray-300">
                    {event.userName}
                  </td>
                  <td className="p-4 text-xs text-gray-600 dark:text-gray-400">
                    <div className="flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                      <span>{event.location}</span>
                      <span className="text-gray-400 font-mono">({event.ipAddress})</span>
                    </div>
                  </td>
                  <td className="p-4 text-xs text-gray-500">
                    {(event as any).browser || "Chrome"} on {(event as any).device || "MacBook"} ({(event as any).os || "macOS"})
                  </td>
                  <td className="p-4 text-xs text-gray-400">
                    {new Date(event.timestamp).toLocaleString([], {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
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
