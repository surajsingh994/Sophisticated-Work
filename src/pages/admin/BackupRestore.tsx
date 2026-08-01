import React, { useState } from "react";
import { useAdmin } from "../../contexts/AdminContext";
import {
  HardDrive,
  Play,
  Clock,
  Cloud,
  Download,
  RotateCcw,
  CheckCircle2,
  Shield,
  Check,
  Info,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { toast } from "sonner";
import { cn } from "../../lib/utils";

export function BackupRestore() {
  const { backups, runManualBackup, restoreBackup } = useAdmin();
  const [successMsg, setSuccessMsg] = useState("");
  const [isBackingUp, setIsBackingUp] = useState(false);

  const handleRunBackup = async () => {
    setIsBackingUp(true);
    try {
      await runManualBackup();
      showNotification("Manual platform database snapshot successfully generated and encrypted.");
    } catch (err: any) {
      toast.error("Backup failed: " + err.message);
    } finally {
      setIsBackingUp(false);
    }
  };

  const handleRestore = async (id: string, timestamp: string) => {
    if (
      confirm(
        `DANGER: Are you sure you want to restore the entire platform database to recovery snapshot: ${new Date(
          timestamp
        ).toLocaleString()}? Existing documents written after this snapshot will be rolled back.`
      )
    ) {
      try {
        await restoreBackup(id);
        showNotification("Platform database recovery snapshot successfully restored.");
      } catch (err: any) {
        toast.error("Restoration failed: " + err.message);
      }
    }
  };

  const showNotification = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8 animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-50 flex items-center gap-2">
            <HardDrive className="w-6 h-6 text-gray-800 dark:text-gray-200" />
            Backup & Restore
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage cold platform storage backups, manually capture database states, and trigger point-in-time recoveries.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {successMsg && (
            <span className="text-xs text-[#067400] bg-emerald-50 border border-emerald-150 px-3 py-1.5 rounded-lg font-medium animate-pulse">
              {successMsg}
            </span>
          )}
          <Button
            onClick={handleRunBackup}
            disabled={isBackingUp}
            className="bg-[#067400] hover:bg-[#055c00] text-white gap-2 text-xs font-semibold"
          >
            <Play className="w-4 h-4" /> {isBackingUp ? "Backing Up..." : "Run Manual Backup"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm col-span-2 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-6">
              <Cloud className="w-5 h-5 text-blue-500" />
              <h3 className="font-bold text-gray-900 dark:text-gray-50 text-sm">Disaster Recovery & Backup Policies</h3>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-100">
                <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">
                  Automated Frequency
                </div>
                <div className="font-semibold text-gray-800 dark:text-gray-200 text-sm">Daily at 00:00 UTC</div>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-100">
                <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">
                  Retention Window
                </div>
                <div className="font-semibold text-gray-800 dark:text-gray-200 text-sm">30 Rolling Days</div>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-100">
                <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">
                  Redundancy Location
                </div>
                <div className="font-semibold text-gray-800 dark:text-gray-200 text-sm">Multi-Region (US/EU)</div>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-100">
                <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">
                  Encryption Layer
                </div>
                <div className="font-semibold text-gray-800 dark:text-gray-200 text-sm">AES-256 (Cloud KMS)</div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-1.5 text-xs text-gray-400">
            <Info className="w-4 h-4 shrink-0" />
            Automatic recovery checkpoints are tested weekly.
          </div>
        </div>

        <div className="bg-[#067400] p-6 rounded-xl shadow-sm text-white flex flex-col justify-center text-center">
          <Shield className="w-10 h-10 text-emerald-300 mx-auto mb-4" />
          <h3 className="text-base font-bold mb-2">99.999% Data Durability</h3>
          <p className="text-emerald-100 text-xs leading-relaxed">
            All databases are hot-replicated to distinct availability zones in real-time, facilitating fast failover capabilities.
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
          <h3 className="font-bold text-gray-900 dark:text-gray-50 text-sm">System Restore Points & Snapshots</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white dark:bg-gray-900 border-b border-gray-150">
                <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Timestamp
                </th>
                <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Snapshot Type
                </th>
                <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Data Size
                </th>
                <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">
                  Restore / Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {backups.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-gray-400">
                    No snapshot records found. Click "Run Manual Backup" to create one.
                  </td>
                </tr>
              ) : (
                backups.map((snap) => (
                  <tr key={snap.id} className="hover:bg-gray-50 dark:bg-gray-800/50 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-2 text-sm text-gray-800 dark:text-gray-200 font-semibold">
                        <Clock className="w-4 h-4 text-gray-400" />
                        {new Date(snap.timestamp).toLocaleString([], {
                          dateStyle: "medium",
                          timeStyle: "medium",
                        })}
                      </div>
                      <div className="text-[10px] text-gray-400 font-mono mt-0.5 truncate max-w-sm">
                        {snap.storageLocation}
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="text-[10px] font-bold text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded border">
                        {snap.type}
                      </span>
                    </td>
                    <td className="p-4 text-xs font-medium text-gray-600 dark:text-gray-400">
                      {snap.size}
                    </td>
                    <td className="p-4">
                      <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded border border-emerald-200 uppercase tracking-wider">
                        {snap.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            toast.info(`Downloading snapshot: ${snap.id}`);
                          }}
                          className="text-gray-500 hover:text-gray-900 dark:text-gray-50 p-1.5 h-8 rounded border border-transparent hover:border-gray-200 dark:border-gray-700"
                          title="Download Snapshot"
                        >
                          <Download className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleRestore(snap.id, snap.timestamp)}
                          className="text-red-700 hover:bg-red-50 hover:text-red-800 border-red-200 text-xs px-2.5 py-1 h-8 font-semibold"
                        >
                          <RotateCcw className="w-3.5 h-3.5 mr-1" /> Restore Point
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
