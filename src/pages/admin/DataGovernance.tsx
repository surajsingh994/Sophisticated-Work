import React from "react";
import {
  Database,
  Archive,
  Clock,
  FileWarning,
  Shield,
  Scale,
} from "lucide-react";
import { Button } from "../../components/ui/button";

export function DataGovernance() {
  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8 animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Data Governance & Compliance
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage data retention policies, classification, and privacy
            controls.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
              <Clock className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Data Retention</h3>
              <p className="text-xs text-gray-500">Global retention policies</p>
            </div>
          </div>
          <div className="space-y-4 flex-1">
            <div className="flex items-center justify-between p-3 border border-gray-100 rounded-lg bg-gray-50">
              <div>
                <div className="text-sm font-medium text-gray-900">
                  Audit Logs
                </div>
                <div className="text-xs text-gray-500">
                  Record of all activities
                </div>
              </div>
              <span className="text-sm font-medium text-gray-900 bg-white border border-gray-200 px-3 py-1 rounded-md shadow-sm">
                3 Years
              </span>
            </div>
            <div className="flex items-center justify-between p-3 border border-gray-100 rounded-lg bg-gray-50">
              <div>
                <div className="text-sm font-medium text-gray-900">
                  Archived Projects
                </div>
                <div className="text-xs text-gray-500">Inactive workspaces</div>
              </div>
              <span className="text-sm font-medium text-gray-900 bg-white border border-gray-200 px-3 py-1 rounded-md shadow-sm">
                7 Years
              </span>
            </div>
            <div className="flex items-center justify-between p-3 border border-gray-100 rounded-lg bg-gray-50">
              <div>
                <div className="text-sm font-medium text-gray-900">
                  Deleted Files
                </div>
                <div className="text-xs text-gray-500">
                  Trash bin recovery window
                </div>
              </div>
              <span className="text-sm font-medium text-gray-900 bg-white border border-gray-200 px-3 py-1 rounded-md shadow-sm">
                30 Days
              </span>
            </div>
          </div>
          <Button variant="outline" className="mt-6 w-full text-sm">
            Configure Retention
          </Button>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center">
              <Scale className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Compliance Frameworks</h3>
              <p className="text-xs text-gray-500">
                Active compliance standards
              </p>
            </div>
          </div>
          <div className="space-y-4 flex-1">
            <div className="p-4 border border-emerald-200 bg-emerald-50 rounded-lg flex items-start gap-3">
              <Shield className="w-5 h-5 text-emerald-600 shrink-0" />
              <div>
                <h4 className="text-sm font-bold text-emerald-900">
                  SOC 2 Type II
                </h4>
                <p className="text-xs text-emerald-700 mt-1">
                  Continuous monitoring active. Last audit completed on Oct 15,
                  2025.
                </p>
                <button className="text-xs font-medium text-emerald-800 mt-2 underline">
                  View Report
                </button>
              </div>
            </div>
            <div className="p-4 border border-blue-200 bg-blue-50 rounded-lg flex items-start gap-3">
              <Shield className="w-5 h-5 text-blue-600 shrink-0" />
              <div>
                <h4 className="text-sm font-bold text-blue-900">GDPR Ready</h4>
                <p className="text-xs text-blue-700 mt-1">
                  Data processing agreements and consent management active.
                </p>
                <button className="text-xs font-medium text-blue-800 mt-2 underline">
                  Manage DPA
                </button>
              </div>
            </div>
          </div>
          <Button variant="outline" className="mt-6 w-full text-sm">
            Compliance Center
          </Button>
        </div>

        <div className="md:col-span-2 bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Archive className="w-5 h-5 text-gray-400" /> Data Subject Requests
            (DSR)
          </h3>
          <p className="text-sm text-gray-500 mb-6 max-w-2xl">
            Manage GDPR/CCPA requests for data access, export, or deletion.
            Requests are automatically logged and tracked for compliance
            purposes.
          </p>

          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="p-3 text-xs font-semibold text-gray-500 uppercase">
                    Request Type
                  </th>
                  <th className="p-3 text-xs font-semibold text-gray-500 uppercase">
                    Subject Email
                  </th>
                  <th className="p-3 text-xs font-semibold text-gray-500 uppercase">
                    Date Received
                  </th>
                  <th className="p-3 text-xs font-semibold text-gray-500 uppercase">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                <tr>
                  <td
                    colSpan={4}
                    className="p-8 text-center text-gray-500 text-sm"
                  >
                    <FileWarning className="w-8 h-8 text-gray-300 mx-auto mb-3" />
                    No pending data subject requests.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
