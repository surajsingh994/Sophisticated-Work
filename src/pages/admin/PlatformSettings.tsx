import React, { useState } from "react";
import { useAdmin } from "../../contexts/AdminContext";
import {
  Settings,
  Globe,
  Palette,
  Bell,
  FileWarning,
  HelpCircle,
  Sparkles,
  ToggleLeft,
  Check,
  AlertTriangle,
  Flame,
  Wrench,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { toast } from "sonner";
import { cn } from "../../lib/utils";

export function PlatformSettings() {
  const {
    systemConfig,
    featureFlags,
    maintenanceMode,
    updateSystemConfig,
    toggleFeatureFlag,
    toggleMaintenanceMode,
  } = useAdmin();

  // Local state form buffers
  const [successMsg, setSuccessMsg] = useState("");
  const [language, setLanguage] = useState(systemConfig?.workspaceDefaults?.language || "en-US");
  const [timezone, setTimezone] = useState(systemConfig?.workspaceDefaults?.timezone || "UTC");
  const [dateFormat, setDateFormat] = useState(systemConfig?.workspaceDefaults?.dateFormat || "MM/DD/YYYY");
  const [timeFormat, setTimeFormat] = useState(systemConfig?.workspaceDefaults?.timeFormat || "12h");
  
  const [companyName, setCompanyName] = useState(systemConfig?.branding?.companyName || "Sophisticated Work");
  const [primaryColor, setPrimaryColor] = useState(systemConfig?.branding?.primaryColor || "#067400");
  const [sessionTimeout, setSessionTimeout] = useState(systemConfig?.sessionTimeout || 60);

  // Maintenance form inputs
  const [maintenanceMsg, setMaintenanceMsg] = useState(maintenanceMode.bannerText);
  const [isMaintenanceOpen, setIsMaintenanceOpen] = useState(false);

  const handleSaveRegionalBranding = async () => {
    try {
      await updateSystemConfig({
        workspaceDefaults: {
          language,
          timezone,
          dateFormat,
          timeFormat,
        },
        branding: {
          companyName,
          primaryColor,
          logoUrl: systemConfig?.branding?.logoUrl || "",
        },
        sessionTimeout: Number(sessionTimeout),
      });
      showNotification("Regional defaults and branding settings successfully persistent.");
    } catch (err: any) {
      toast.error("Failed to save: " + err.message);
    }
  };

  const handleToggleMaintenance = async () => {
    try {
      await toggleMaintenanceMode(!maintenanceMode.enabled, maintenanceMsg);
      showNotification(
        maintenanceMode.enabled
          ? "Platform restored from maintenance state."
          : "Platform committed to active maintenance mode."
      );
      setIsMaintenanceOpen(false);
    } catch (err: any) {
      toast.error("Error: " + err.message);
    }
  };

  const handleToggleFlag = async (id: string) => {
    try {
      await toggleFeatureFlag(id);
      showNotification("Feature flag gate toggled successfully.");
    } catch (err: any) {
      toast.error("Error: " + err.message);
    }
  };

  const showNotification = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8 animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-50 flex items-center gap-2">
            <Settings className="w-6 h-6 text-gray-800 dark:text-gray-200" />
            Platform Settings
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Configure global defaults, custom branding metrics, active feature gates, and operational states.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {successMsg && (
            <span className="text-xs text-[#067400] bg-emerald-50 border border-emerald-150 px-3 py-1.5 rounded-lg font-medium animate-pulse">
              {successMsg}
            </span>
          )}
          <Button
            onClick={handleSaveRegionalBranding}
            className="bg-[#067400] hover:bg-[#055c00] text-white text-xs font-semibold"
          >
            Save All Changes
          </Button>
        </div>
      </div>

      <div className="space-y-8">
        {/* Feature Flags Configuration Section */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-[#067400]" />
            <div>
              <h2 className="text-sm font-bold text-gray-900 dark:text-gray-50">Enterprise Feature Flag Management</h2>
              <p className="text-xs text-gray-400 mt-0.5">
                Toggle alpha/beta functional modules and access control gates dynamically.
              </p>
            </div>
          </div>
          <div className="p-6 divide-y divide-gray-100">
            {featureFlags.map((flag) => (
              <div key={flag.id} className="py-4 first:pt-0 last:pb-0 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-gray-900 dark:text-gray-50">{flag.name}</span>
                    <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-500 border border-gray-150">
                      {flag.category}
                    </span>
                  </div>
                  <div className="text-xs text-gray-400 mt-0.5">
                    Gated handle: <code className="bg-gray-50 dark:bg-gray-800 font-mono text-gray-600 dark:text-gray-400 px-1 rounded">{flag.key}</code>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={flag.enabled}
                    onChange={() => handleToggleFlag(flag.id)}
                  />
                  <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white dark:bg-gray-900 after:border-gray-300 dark:border-gray-600 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#067400]"></div>
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* Regional Defaults and Branding */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 flex items-center gap-3">
            <Globe className="w-5 h-5 text-gray-400" />
            <div>
              <h2 className="text-sm font-bold text-gray-900 dark:text-gray-50">Regional Defaults & Branded Metrics</h2>
              <p className="text-xs text-gray-400 mt-0.5">
                Set locale structures and color themes deployed system-wide.
              </p>
            </div>
          </div>
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wider">
                  Default Language & Locale
                </label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="en-US">English (US)</option>
                  <option value="en-GB">English (UK)</option>
                  <option value="es-ES">Spanish (Spain)</option>
                  <option value="fr-FR">French (France)</option>
                  <option value="de-DE">German (Germany)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wider">
                  Default Timezone
                </label>
                <select
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="UTC">UTC (Coordinated Universal Time)</option>
                  <option value="America/Los_Angeles">America/Los_Angeles (PT)</option>
                  <option value="America/New_York">America/New_York (ET)</option>
                  <option value="Europe/London">Europe/London (GMT)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wider">
                  Date Format
                </label>
                <select
                  value={dateFormat}
                  onChange={(e) => setDateFormat(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="MM/DD/YYYY">MM/DD/YYYY (12/31/2026)</option>
                  <option value="DD/MM/YYYY">DD/MM/YYYY (31/12/2026)</option>
                  <option value="YYYY-MM-DD">YYYY-MM-DD (2026-12-31)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wider">
                  Time Format
                </label>
                <select
                  value={timeFormat}
                  onChange={(e) => setTimeFormat(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="12h">12-hour (1:00 PM)</option>
                  <option value="24h">24-hour (13:00)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wider">
                  Company / Organization Name
                </label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-[#067400]/30"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wider">
                  Primary Branding Color (Hex)
                </label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="w-10 h-9 p-0 border border-gray-200 dark:border-gray-700 rounded cursor-pointer"
                  />
                  <input
                    type="text"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-[#067400]/30 font-mono"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Danger Zone / Maintenance */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-red-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-red-100 bg-red-50/50 flex items-center gap-3">
            <FileWarning className="w-5 h-5 text-red-600" />
            <div>
              <h2 className="text-sm font-bold text-red-900">Danger Operations & Maintenance</h2>
              <p className="text-xs text-red-500 mt-0.5">
                Highly destructive configurations or emergency operational locks.
              </p>
            </div>
          </div>
          <div className="p-6 space-y-6">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between p-4 border border-red-100 rounded-lg bg-red-50/10 gap-4">
              <div className="space-y-1">
                <div className="text-sm font-bold text-gray-900 dark:text-gray-50 flex items-center gap-1.5">
                  <Wrench className="w-4.5 h-4.5 text-red-500" />
                  Lock Maintenance Mode
                </div>
                <div className="text-xs text-gray-500 max-w-md">
                  Inhibit Standard and Guest accounts from workspace entry. Restricts visual platform access dynamically.
                </div>
                {maintenanceMode.enabled && (
                  <div className="text-xs text-red-600 font-bold bg-red-50 border border-red-150 px-2 py-1 rounded inline-block">
                    LIVE BANNER: "{maintenanceMode.bannerText}"
                  </div>
                )}
              </div>
              <Button
                type="button"
                onClick={() => setIsMaintenanceOpen(true)}
                className={cn(
                  "text-xs font-semibold border shrink-0",
                  maintenanceMode.enabled
                    ? "text-emerald-700 bg-emerald-50 border-emerald-200 hover:bg-emerald-100"
                    : "text-red-700 bg-red-50 border-red-200 hover:bg-red-100"
                )}
              >
                {maintenanceMode.enabled ? "Deactivate Maintenance" : "Initiate Maintenance"}
              </Button>
            </div>

            <div className="flex flex-col md:flex-row items-start md:items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg gap-4">
              <div className="space-y-1">
                <div className="text-sm font-bold text-gray-900 dark:text-gray-50 flex items-center gap-1.5">
                  <Flame className="w-4.5 h-4.5 text-gray-400" />
                  Absolute Deletion of Organization
                </div>
                <div className="text-xs text-gray-500 max-w-md">
                  Irreversible cold removal of all Firestore snapshots, users, documents, and credentials permanently.
                </div>
              </div>
              <Button
                type="button"
                onClick={() => {
                  if (confirm("THIS IS IRREVERSIBLE. Are you completely sure you want to absolute-wipe this Organization?")) {
                    toast.info("This enterprise action requires multi-signature secondary authorization keys.");
                  }
                }}
                className="text-xs font-semibold text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:bg-gray-800 shrink-0 bg-white dark:bg-gray-900"
              >
                Wipe Organization
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* MAINTENANCE INPUT DIALOG */}
      {isMaintenanceOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-xl max-w-md w-full p-6 space-y-6">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-50 flex items-center gap-2">
                  <Wrench className="w-5 h-5 text-red-600" />
                  Configure Maintenance Mode
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  Commit changes to global system connection gates.
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsMaintenanceOpen(false)}
                className="text-gray-400 hover:text-gray-900 dark:text-gray-50"
              >
                ✕
              </Button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                  System Banner Text
                </label>
                <textarea
                  required
                  value={maintenanceMsg}
                  onChange={(e) => setMaintenanceMsg(e.target.value)}
                  placeholder="e.g. Sophisticated Work is performing scheduled database optimizations..."
                  className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-red-500/30 h-24 resize-none"
                />
              </div>

              <div className="bg-amber-50 p-3 rounded-lg border border-amber-150 text-[11px] text-amber-800 flex gap-2 items-start">
                <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                <div>
                  Enabling maintenance locks out non-administrators immediately and serves a static landing dialog across all active routes.
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-gray-100 font-medium">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsMaintenanceOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  onClick={handleToggleMaintenance}
                  className={cn(
                    "text-white text-xs px-4 py-2 rounded-lg",
                    maintenanceMode.enabled
                      ? "bg-emerald-600 hover:bg-emerald-700"
                      : "bg-red-600 hover:bg-red-700"
                  )}
                >
                  {maintenanceMode.enabled ? "Lift Maintenance Lock" : "Enforce Lock Now"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
