import { useAuth } from "../../contexts/AuthContext";
import { formatAppDate } from "../../lib/dateUtils";
import React from "react";
import { useParams } from "react-router-dom";
import { useClient } from "../../contexts/ClientContext";
import {
  CheckCircle2,
  Clock,
  FileText,
  Download,
  MessageSquare,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { cn } from "../../lib/utils";

export function ClientPortalHome() {
  const { user } = useAuth();

  const { clientId } = useParams();
  const { clients, deliverables, approvals } = useClient();

  const client = clients.find((c) => c.id === clientId);
  const clientDeliverables = deliverables.filter(
    (d) => d.clientId === clientId,
  );
  const clientApprovals = approvals.filter((a) => a.clientId === clientId);

  const pendingApprovals = clientApprovals.filter(
    (a) => a.status === "UNDER_REVIEW",
  );

  if (!client) {
    return (
      <div className="p-8 text-center text-gray-500">Loading portal...</div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-50">
          Welcome back, {client.name} team
        </h1>
        <p className="text-gray-500 mt-1">
          Here's an overview of your active projects and deliverables.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
          <h3 className="text-sm font-medium text-gray-500">Active Projects</h3>
          <p className="text-3xl font-bold text-gray-900 dark:text-gray-50 mt-2">2</p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
          <h3 className="text-sm font-medium text-gray-500">
            Pending Approvals
          </h3>
          <p className="text-3xl font-bold text-amber-600 mt-2">
            {pendingApprovals.length}
          </p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
          <h3 className="text-sm font-medium text-gray-500">
            Total Deliverables
          </h3>
          <p className="text-3xl font-bold text-[#067400] mt-2">
            {clientDeliverables.length}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <h2 className="text-lg font-bold text-gray-900 dark:text-gray-50">
            Needs Your Attention
          </h2>
          {pendingApprovals.length === 0 ? (
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl border border-dashed border-gray-300 dark:border-gray-600 p-8 text-center">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-3" />
              <h3 className="text-sm font-medium text-gray-900 dark:text-gray-50">
                You're all caught up!
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                No pending approvals at the moment.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingApprovals.map((approval) => {
                const deliverable = clientDeliverables.find(
                  (d) => d.id === approval.deliverableId,
                );
                return (
                  <div
                    key={approval.id}
                    className="bg-white dark:bg-gray-900 rounded-xl border border-amber-200 p-5 shadow-sm relative overflow-hidden"
                  >
                    <div className="absolute top-0 left-0 w-1 h-full bg-amber-500"></div>
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-2 text-amber-700 text-xs font-medium bg-amber-50 px-2 py-1 rounded">
                        <Clock className="w-3.5 h-3.5" /> Awaiting Review
                      </div>
                      <span className="text-xs text-gray-500">
                        Due in 2 days
                      </span>
                    </div>
                    <h3 className="font-semibold text-gray-900 dark:text-gray-50 mb-1">
                      {deliverable?.title}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                      {deliverable?.description}
                    </p>
                    <div className="flex items-center gap-3">
                      <Button className="bg-[#067400] hover:bg-[#055c00] text-white flex-1">
                        Review & Approve
                      </Button>
                      <Button variant="outline" size="icon">
                        <MessageSquare className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <h2 className="text-lg font-bold text-gray-900 dark:text-gray-50">
            Recent Deliverables
          </h2>
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
            <div className="divide-y divide-gray-100">
              {clientDeliverables.slice(0, 5).map((del) => (
                <div
                  key={del.id}
                  className="p-4 hover:bg-gray-50 dark:bg-gray-800 transition-colors flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg text-gray-500">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-gray-50 text-sm">
                        {del.title}
                      </h4>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {formatAppDate(del.createdAt, user)}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-gray-400 hover:text-[#067400]"
                  >
                    <Download className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
            <div className="p-3 border-t border-gray-100 bg-gray-50 dark:bg-gray-800 text-center">
              <button className="text-sm font-medium text-[#067400] hover:underline">
                View all deliverables
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
