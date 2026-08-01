import { useAuth } from "../../contexts/AuthContext";
import { formatAppDate } from "../../lib/dateUtils";
import React, { useState } from "react";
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
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "../../components/ui/dialog";
import { cn } from "../../lib/utils";

function CreateDeliverableModal({ isOpen, onClose, clientId }: { isOpen: boolean; onClose: () => void; clientId: string }) {
  const { addDeliverable } = useClient();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;
    addDeliverable({ clientId, title, description });
    setTitle("");
    setDescription("");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New Deliverable</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="dtitle">Title *</Label>
            <Input id="dtitle" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ddesc">Description</Label>
            <Input id="ddesc" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={!title}>Create Deliverable</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ClientDeliverables({ clientId }: { clientId: string }) {
  const { user } = useAuth();

  const { deliverables, approvals } = useClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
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
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-50">
          Deliverables & Approvals
        </h2>
        <Button onClick={() => setIsModalOpen(true)} className="bg-[#067400] hover:bg-[#055c00] text-white gap-2">
          <Plus className="w-4 h-4" /> New Deliverable
        </Button>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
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
                  className="hover:bg-gray-50 dark:bg-gray-800 transition-colors group"
                >
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg text-gray-500">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900 dark:text-gray-50">
                          {del.title}
                        </h4>
                        <p className="text-xs text-gray-500 mt-0.5 line-clamp-1 max-w-sm">
                          {del.description}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-sm text-gray-600 dark:text-gray-400">
                    {del.dueDate
                      ? formatAppDate(del.dueDate, user)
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
                            : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400",
                      )}
                    >
                      {del.status.replace("_", " ")}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(approval?.status || "DRAFT")}
                      <span className="text-sm text-gray-700 dark:text-gray-300">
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
      <CreateDeliverableModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} clientId={clientId} />
    </div>
  );
}
