import React from "react";
import type { Client } from "../../types";
import { useClient } from "../../contexts/ClientContext";
import {
  FolderKanban,
  CheckCircle2,
  Clock,
  Activity,
  FileText,
} from "lucide-react";

export function ClientDashboard({ client }: { client: Client }) {
  const { deliverables, approvals } = useClient();

  const clientDeliverables = deliverables.filter(
    (d) => d.clientId === client.id,
  );
  const pendingApprovals = approvals.filter(
    (a) => a.clientId === client.id && a.status === "UNDER_REVIEW",
  );

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="flex items-center gap-3 text-gray-500 mb-2">
            <FolderKanban className="w-5 h-5 text-blue-500" />
            <span className="text-sm font-medium">Active Projects</span>
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-50">3</p>
        </div>
        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="flex items-center gap-3 text-gray-500 mb-2">
            <FileText className="w-5 h-5 text-purple-500" />
            <span className="text-sm font-medium">Deliverables</span>
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-50">
            {clientDeliverables.length}
          </p>
        </div>
        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="flex items-center gap-3 text-gray-500 mb-2">
            <Clock className="w-5 h-5 text-amber-500" />
            <span className="text-sm font-medium">Pending Approvals</span>
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-50">
            {pendingApprovals.length}
          </p>
        </div>
        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="flex items-center gap-3 text-gray-500 mb-2">
            <Activity className="w-5 h-5 text-emerald-500" />
            <span className="text-sm font-medium">Health Score</span>
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-50">98%</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm p-6">
          <h3 className="text-base font-semibold text-gray-900 dark:text-gray-50 mb-4">
            Recent Activity
          </h3>
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-4 h-4 text-blue-500" />
              </div>
              <div>
                <p className="text-sm text-gray-900 dark:text-gray-50">
                  Project <span className="font-medium">Website Redesign</span>{" "}
                  marked as completed.
                </p>
                <p className="text-xs text-gray-500 mt-0.5">2 hours ago</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-amber-50 flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4 text-amber-500" />
              </div>
              <div>
                <p className="text-sm text-gray-900 dark:text-gray-50">
                  Client requested revision on{" "}
                  <span className="font-medium">Q3 Product Strategy</span>.
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  Yesterday at 4:30 PM
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm p-6">
          <h3 className="text-base font-semibold text-gray-900 dark:text-gray-50 mb-4">
            Assigned Team
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gray-200"></div>
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-50">
                    Sarah Jenkins
                  </p>
                  <p className="text-xs text-gray-500">Account Manager</p>
                </div>
              </div>
              <span className="text-xs font-medium text-[#067400] bg-green-50 px-2 py-1 rounded">
                Lead
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gray-200"></div>
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-50">
                    David Chen
                  </p>
                  <p className="text-xs text-gray-500">Lead Designer</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
