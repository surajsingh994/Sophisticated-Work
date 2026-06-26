import React from "react";
import { useClient } from "../../contexts/ClientContext";
import {
  FileText,
  Plus,
  MessageSquare,
  CheckCircle2,
  Clock,
  XCircle,
  FileEdit,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { cn } from "../../lib/utils";

export function ClientDeliverables({ clientId }: { clientId: string }) {
  const { deliverables, approvals } = useClient();
  const clientDeliverables = deliverables.filter(
    (d) => d.clientId === clientId,
  );

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "APPROVED":
        return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
      case "UNDER_REVIEW":
        return <Clock className="w-4 h-4 text-amber-500" />;
      case "REJECTED":
        return <XCircle className="w-4 h-4 text-red-500" />;
      case "REVISION_REQUESTED":
        return <FileEdit className="w-4 h-4 text-purple-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-gray-900">
          Deliverables & Approvals
        </h2>
        <Button className="bg-[#067400] hover:bg-[#055c00] text-white gap-2">
          <Plus className="w-4 h-4" /> New Deliverable
        </Button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Deliverable
              </th>
              <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Due Date
              </th>
              <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Client Approval
              </th>
              <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {clientDeliverables.map((del) => {
              const approval = approvals.find(
                (a) => a.deliverableId === del.id,
              );
              return (
                <tr
                  key={del.id}
                  className="hover:bg-gray-50 transition-colors group"
                >
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-gray-100 rounded-lg text-gray-500">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">
                          {del.title}
                        </h4>
                        <p className="text-xs text-gray-500 mt-0.5 line-clamp-1 max-w-sm">
                          {del.description}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-sm text-gray-600">
                    {del.dueDate
                      ? new Date(del.dueDate).toLocaleDateString()
                      : "—"}
                  </td>
                  <td className="p-4">
                    <span
                      className={cn(
                        "text-xs font-medium px-2 py-1 rounded-md",
                        del.status === "COMPLETED"
                          ? "bg-emerald-50 text-emerald-700"
                          : del.status === "IN_REVIEW"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-gray-100 text-gray-600",
                      )}
                    >
                      {del.status.replace("_", " ")}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(approval?.status || "DRAFT")}
                      <span className="text-sm text-gray-700">
                        {approval?.status.replace("_", " ") || "Draft"}
                      </span>
                    </div>
                  </td>
                  <td className="p-4 text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-primary-600 hover:text-primary-700 hover:bg-primary-50 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      Review
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
