import React from "react";
import {
  HardDrive,
  Play,
  Clock,
  Cloud,
  Download,
  RotateCcw,
  CheckCircle2,
} from "lucide-react";
import { Button } from "../../components/ui/button";

export function BackupRestore() {
  const backups = [
    {
      id: "1",
      date: "2026-06-25T00:00:00Z",
      type: "Automated Daily",
      size: "1.2 TB",
      status: "SUCCESS",
    },
    {
      id: "2",
      date: "2026-06-24T00:00:00Z",
      type: "Automated Daily",
      size: "1.18 TB",
      status: "SUCCESS",
    },
    {
      id: "3",
      date: "2026-06-23T00:00:00Z",
      type: "Automated Daily",
      size: "1.15 TB",
      status: "SUCCESS",
    },
    {
      id: "4",
      date: "2026-06-22T14:30:00Z",
      type: "Manual Backup",
      size: "1.15 TB",
      status: "SUCCESS",
    },
  ];

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8 animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Backup & Restore</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage platform snapshots and disaster recovery points.
          </p>
        </div>
        <Button className="bg-[#067400] hover:bg-[#055c00] text-white gap-2">
          <Play className="w-4 h-4" /> Run Manual Backup
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm col-span-2">
          <div className="flex items-center gap-3 mb-6">
            <Cloud className="w-5 h-5 text-blue-500" />
            <h3 className="font-bold text-gray-900">Backup Policy</h3>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
              <div className="text-sm text-gray-500 mb-1">Frequency</div>
              <div className="font-medium text-gray-900">
                Daily at 00:00 UTC
              </div>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
              <div className="text-sm text-gray-500 mb-1">Retention</div>
              <div className="font-medium text-gray-900">30 Days</div>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
              <div className="text-sm text-gray-500 mb-1">Location</div>
              <div className="font-medium text-gray-900">
                Multi-Region (US/EU)
              </div>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
              <div className="text-sm text-gray-500 mb-1">Encryption</div>
              <div className="font-medium text-gray-900">AES-256 (At Rest)</div>
            </div>
          </div>

          <Button variant="outline" className="mt-6 w-full">
            Edit Policy
          </Button>
        </div>

        <div className="bg-[#067400] p-6 rounded-xl shadow-sm text-white flex flex-col justify-center text-center">
          <Shield className="w-10 h-10 text-emerald-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold mb-2">Disaster Recovery</h3>
          <p className="text-emerald-100 text-sm mb-6">
            Your data is replicated across multiple availability zones ensuring
            99.99% durability.
          </p>
          <Button className="bg-white text-[#067400] hover:bg-emerald-50 border-none">
            Test Recovery
          </Button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-200 bg-gray-50/50">
          <h3 className="font-semibold text-gray-900">
            Available Restore Points
          </h3>
        </div>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Date & Time
              </th>
              <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Type
              </th>
              <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Size
              </th>
              <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {backups.map((backup) => (
              <tr
                key={backup.id}
                className="hover:bg-gray-50 transition-colors"
              >
                <td className="p-4">
                  <div className="flex items-center gap-2 text-sm font-medium text-gray-900">
                    <Clock className="w-4 h-4 text-gray-400" />
                    {new Date(backup.date).toLocaleString([], {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </div>
                </td>
                <td className="p-4 text-sm text-gray-600">{backup.type}</td>
                <td className="p-4 text-sm font-mono text-gray-500">
                  {backup.size}
                </td>
                <td className="p-4">
                  <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded w-fit">
                    <CheckCircle2 className="w-3.5 h-3.5" /> {backup.status}
                  </span>
                </td>
                <td className="p-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-gray-500 hover:text-[#067400] gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" /> Download
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700 gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Restore
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Inline import fix
import { Shield } from "lucide-react";
