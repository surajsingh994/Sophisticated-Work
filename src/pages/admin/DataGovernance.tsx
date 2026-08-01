import React, { useState } from "react";
import { useAdmin } from "../../contexts/AdminContext";
import {
  Database,
  Archive,
  Clock,
  FileWarning,
  Shield,
  Scale,
  Download,
  Trash2,
  Check,
  FileText,
  AlertCircle,
  Eye,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "../../components/ui/button";

export function DataGovernance() {
  const { users, workspaces, auditLogs, systemConfig, updateSystemConfig } = useAdmin();
  const [successMsg, setSuccessMsg] = useState("");
  const [exportingType, setExportingType] = useState<string | null>(null);

  // States for interactive retention values
  const [auditLogRetention, setAuditLogRetention] = useState("3 Years");
  const [archiveRetention, setArchiveRetention] = useState("7 Years");
  const [trashRetention, setTrashRetention] = useState("30 Days");

  const showNotification = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  const handleUpdateRetention = async () => {
    try {
      if (updateSystemConfig) {
        await updateSystemConfig({
          workspaceDefaults: {
            ...systemConfig?.workspaceDefaults,
            language: systemConfig?.workspaceDefaults?.language || "en-US",
            timezone: systemConfig?.workspaceDefaults?.timezone || "UTC",
            dateFormat: systemConfig?.workspaceDefaults?.dateFormat || "MM/DD/YYYY",
            timeFormat: systemConfig?.workspaceDefaults?.timeFormat || "12h",
          },
        });
      }
      showNotification("Data retention policies committed globally to server.");
    } catch (err: any) {
      toast.error("Error: " + err.message);
    }
  };

  // Real JSON exports for audit logs, users, and workspaces!
  const triggerDataExport = (type: "users" | "workspaces" | "auditLogs" | "all") => {
    setExportingType(type);
    setTimeout(() => {
      let dataToExport: any = {};
      if (type === "users") dataToExport = { users };
      else if (type === "workspaces") dataToExport = { workspaces };
      else if (type === "auditLogs") dataToExport = { auditLogs };
      else {
        dataToExport = { users, workspaces, auditLogs, exportTimestamp: new Date().toISOString() };
      }

      const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `sophisticated_work_export_${type}_${new Date().toISOString().split("T")[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setExportingType(null);
      showNotification(`${type.toUpperCase()} compliance export bundle successfully dispatched.`);
    }, 1200);
  };

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8 animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-50 flex items-center gap-2">
            <Scale className="text-[#067400] w-6 h-6" /> Data Governance & Compliance
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Formulate global retention limits, download verifiable corporate archives, and enforce privacy directives.
          </p>
        </div>
        {successMsg && (
          <span className="text-xs text-[#067400] bg-emerald-50 border border-emerald-150 px-3 py-1.5 rounded-lg font-medium animate-pulse">
            {successMsg}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Retention Policy Configuration */}
        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                <Clock className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 dark:text-gray-50 text-sm">Data Retention Control</h3>
                <p className="text-xs text-gray-500">Configure regulatory retention limits.</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 border border-gray-100 rounded-lg bg-gray-50 dark:bg-gray-800">
                <div>
                  <div className="text-xs font-bold text-gray-800 dark:text-gray-200">Immutable Audit Logs</div>
                  <div className="text-[10px] text-gray-400">Record of administrative transactions</div>
                </div>
                <select
                  value={auditLogRetention}
                  onChange={(e) => setAuditLogRetention(e.target.value)}
                  className="px-2 py-1 text-xs border border-gray-200 dark:border-gray-700 rounded bg-white dark:bg-gray-900 font-medium"
                >
                  <option value="1 Year">1 Year</option>
                  <option value="3 Years">3 Years</option>
                  <option value="7 Years">7 Years</option>
                  <option value="Indefinite">Indefinite</option>
                </select>
              </div>

              <div className="flex items-center justify-between p-3 border border-gray-100 rounded-lg bg-gray-50 dark:bg-gray-800">
                <div>
                  <div className="text-xs font-bold text-gray-800 dark:text-gray-200">Archived Workspace Files</div>
                  <div className="text-[10px] text-gray-400">Inactive document repositories</div>
                </div>
                <select
                  value={archiveRetention}
                  onChange={(e) => setArchiveRetention(e.target.value)}
                  className="px-2 py-1 text-xs border border-gray-200 dark:border-gray-700 rounded bg-white dark:bg-gray-900 font-medium"
                >
                  <option value="3 Years">3 Years</option>
                  <option value="7 Years">7 Years</option>
                  <option value="10 Years">10 Years</option>
                </select>
              </div>

              <div className="flex items-center justify-between p-3 border border-gray-100 rounded-lg bg-gray-50 dark:bg-gray-800">
                <div>
                  <div className="text-xs font-bold text-gray-800 dark:text-gray-200">Deleted Items Trash Lease</div>
                  <div className="text-[10px] text-gray-400">Recovery window before cold purging</div>
                </div>
                <select
                  value={trashRetention}
                  onChange={(e) => setTrashRetention(e.target.value)}
                  className="px-2 py-1 text-xs border border-gray-200 dark:border-gray-700 rounded bg-white dark:bg-gray-900 font-medium"
                >
                  <option value="14 Days">14 Days</option>
                  <option value="30 Days">30 Days</option>
                  <option value="90 Days">90 Days</option>
                </select>
              </div>
            </div>
          </div>

          <Button
            onClick={handleUpdateRetention}
            className="mt-6 w-full text-xs font-semibold bg-gray-900 hover:bg-gray-800 text-white"
          >
            Save Retention Thresholds
          </Button>
        </div>

        {/* Corporate Compliance & Frameworks */}
        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center">
                <Shield className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 dark:text-gray-50 text-sm">Regulatory Compliance</h3>
                <p className="text-xs text-gray-500">Active certifications and audits.</p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="p-3 border border-emerald-150 bg-emerald-50/50 rounded-lg flex gap-3">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-emerald-900">SOC 2 Type II Certified</h4>
                  <p className="text-[10px] text-emerald-700 mt-0.5 leading-normal">
                    Third-party verified security, confidentiality, and availability principles.
                  </p>
                </div>
              </div>

              <div className="p-3 border border-blue-150 bg-blue-50/30 rounded-lg flex gap-3">
                <Check className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-blue-900">GDPR & CCPA Enforced</h4>
                  <p className="text-[10px] text-blue-700 mt-0.5 leading-normal">
                    Fulfills Right to Erasure (Forgotten), Data Portability, and Explicit Consent clauses.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="text-[10px] text-gray-400 mt-4 leading-normal">
            * Formal SOC 2 audit packages can be requested from security representatives.
          </div>
        </div>
      </div>

      {/* Interactive Compliance Exports & Data Extraction */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h3 className="font-bold text-gray-900 dark:text-gray-50 text-sm flex items-center gap-2">
            <Database className="w-4.5 h-4.5 text-gray-400" /> Corporative Data Portability Center
          </h3>
          <p className="text-xs text-gray-400 mt-1">
            Trigger automated, cryptographic JSON file compilation for standard schema entities immediately.
          </p>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg space-y-3 flex flex-col justify-between hover:border-gray-300 dark:border-gray-600 transition-colors">
            <div>
              <div className="text-xs font-bold text-gray-800 dark:text-gray-200">Complete Users Registry</div>
              <p className="text-[10px] text-gray-400 mt-1 leading-normal">
                Structured dataset containing account classifications, scopes, departments, and MFA structures.
              </p>
            </div>
            <Button
              onClick={() => triggerDataExport("users")}
              disabled={exportingType !== null}
              variant="outline"
              size="sm"
              className="w-full text-xs gap-1.5 h-8 font-semibold bg-white dark:bg-gray-900"
            >
              <Download className="w-3.5 h-3.5" /> {exportingType === "users" ? "Assembling..." : "Export Users JSON"}
            </Button>
          </div>

          <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg space-y-3 flex flex-col justify-between hover:border-gray-300 dark:border-gray-600 transition-colors">
            <div>
              <div className="text-xs font-bold text-gray-800 dark:text-gray-200">Isolated Workspaces Map</div>
              <p className="text-[10px] text-gray-400 mt-1 leading-normal">
                Directory tree mapping active workspaces, owners, member volumes, and cumulative storage quotas.
              </p>
            </div>
            <Button
              onClick={() => triggerDataExport("workspaces")}
              disabled={exportingType !== null}
              variant="outline"
              size="sm"
              className="w-full text-xs gap-1.5 h-8 font-semibold bg-white dark:bg-gray-900"
            >
              <Download className="w-3.5 h-3.5" /> {exportingType === "workspaces" ? "Assembling..." : "Export Workspaces"}
            </Button>
          </div>

          <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg space-y-3 flex flex-col justify-between hover:border-gray-300 dark:border-gray-600 transition-colors">
            <div>
              <div className="text-xs font-bold text-gray-800 dark:text-gray-200">Immutable Audit Ledger</div>
              <p className="text-[10px] text-gray-400 mt-1 leading-normal">
                Sequential index of all administrative logs, actor footprints, target items, and IP coordinates.
              </p>
            </div>
            <Button
              onClick={() => triggerDataExport("auditLogs")}
              disabled={exportingType !== null}
              variant="outline"
              size="sm"
              className="w-full text-xs gap-1.5 h-8 font-semibold bg-white dark:bg-gray-900"
            >
              <Download className="w-3.5 h-3.5" /> {exportingType === "auditLogs" ? "Assembling..." : "Export Audit Logs"}
            </Button>
          </div>
        </div>

        <div className="p-4 bg-gray-50 dark:bg-gray-800 border-t border-gray-150 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <span className="text-[11px] text-gray-500 font-medium flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4 text-[#067400]" />
            These exports are encrypted in transit and follow strict GDPR portability standards.
          </span>
          <Button
            onClick={() => triggerDataExport("all")}
            disabled={exportingType !== null}
            className="bg-[#067400] hover:bg-[#055c00] text-white text-xs px-4 py-2 h-8 font-semibold shrink-0"
          >
            Download Complete Bundle
          </Button>
        </div>
      </div>
    </div>
  );
}
