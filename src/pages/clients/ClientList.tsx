import React, { useState } from "react";
import { useClient } from "../../contexts/ClientContext";
import {
  Search,
  Plus,
  Filter,
  Users,
  Building,
  MoreVertical,
  Globe,
  Building2,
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
import { useNavigate } from "react-router-dom";
import { cn } from "../../lib/utils";

function CreateClientModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { addClient } = useClient();
  const [name, setName] = useState("");
  const [industry, setIndustry] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    addClient({ name, industry });
    setName("");
    setIndustry("");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Client</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="name">Client Name *</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="industry">Industry</Label>
            <Input id="industry" value={industry} onChange={(e) => setIndustry(e.target.value)} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={!name}>Create Client</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ClientList() {
  const { clients, deliverables, approvals } = useClient();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const filteredClients = clients.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.industry?.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === "ALL" || c.status === filter;
    return matchesSearch && matchesFilter;
  });

  const activeClients = clients.filter((c) => c.status === "ACTIVE").length;
  const pendingApprovals = approvals.filter(
    (a) => a.status === "UNDER_REVIEW",
  ).length;
  const activeDeliverables = deliverables.filter(
    (d) => d.status === "IN_PROGRESS" || d.status === "IN_REVIEW",
  ).length;

  return (
    <div className="flex-1 flex flex-col h-full bg-gray-50 dark:bg-gray-800/50">
      <div className="px-8 py-6 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 flex flex-col gap-4 sm:flex-row sm:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-50">Clients</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage agencies, accounts, and prospective clients.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="gap-2 bg-white dark:bg-gray-900 hidden sm:flex">
            <Filter className="w-4 h-4" /> Filter
          </Button>
          <Button onClick={() => setIsCreateModalOpen(true)} className="bg-[#067400] hover:bg-[#055c00] text-white gap-2">
            <Plus className="w-4 h-4" /> Add Client
          </Button>
        </div>
      </div>

      <div className="px-8 py-6 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-xl border border-gray-100">
            <h3 className="text-sm font-medium text-gray-500">Total Clients</h3>
            <p className="text-2xl font-bold text-gray-900 dark:text-gray-50 mt-1">
              {clients.length}
            </p>
          </div>
          <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100">
            <h3 className="text-sm font-medium text-emerald-700">
              Active Clients
            </h3>
            <p className="text-2xl font-bold text-emerald-900 mt-1">
              {activeClients}
            </p>
          </div>
          <div className="bg-amber-50 p-4 rounded-xl border border-amber-100">
            <h3 className="text-sm font-medium text-amber-700">
              Pending Approvals
            </h3>
            <p className="text-2xl font-bold text-amber-900 mt-1">
              {pendingApprovals}
            </p>
          </div>
          <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
            <h3 className="text-sm font-medium text-blue-700">
              Active Deliverables
            </h3>
            <p className="text-2xl font-bold text-blue-900 mt-1">
              {activeDeliverables}
            </p>
          </div>
        </div>
      </div>

      <div className="px-8 py-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 flex items-center justify-between">
        <div className="flex items-center gap-1 overflow-x-auto hide-scrollbar">
          {["ALL", "ACTIVE", "PROSPECTIVE", "INACTIVE", "ARCHIVED"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "px-3 py-1.5 text-sm font-medium rounded-md whitespace-nowrap transition-colors",
                filter === f
                  ? "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-50"
                  : "text-gray-500 hover:text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:bg-gray-800",
              )}
            >
              {f.charAt(0) + f.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
        <div className="relative w-64 hidden sm:block">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search clients..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-4 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#067400] w-full bg-gray-50 dark:bg-gray-800"
          />
        </div>
      </div>

      <div className="flex-1 overflow-auto p-8">
        {filteredClients.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-4">
              <Building2 className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-50">
              No clients found
            </h3>
            <p className="text-gray-500 text-sm mt-1 max-w-sm">
              Try adjusting your filters or search query to find what you're
              looking for.
            </p>
            <Button onClick={() => { setSearch(""); setFilter("ALL"); }} className="mt-4 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:bg-gray-800">
              Clear Filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredClients.map((client) => (
              <div
                key={client.id}
                onClick={() => navigate(`/clients/${client.id}`)}
                className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-5 hover:shadow-md hover:border-gray-300 dark:border-gray-600 transition-all cursor-pointer group flex flex-col h-full"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="w-12 h-12 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center border border-gray-200 dark:border-gray-700 text-xl font-bold text-gray-600 dark:text-gray-400">
                    {client.logoUrl ? (
                      <img
                        src={client.logoUrl || undefined}
                        alt={client.name}
                        className="w-full h-full object-cover rounded-xl"
                      />
                    ) : (
                      client.name.charAt(0)
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <MoreVertical className="w-4 h-4" />
                  </Button>
                </div>

                <h3 className="font-semibold text-gray-900 dark:text-gray-50 mb-1">
                  {client.name}
                </h3>

                <div className="flex items-center gap-2 text-xs text-gray-500 mb-4">
                  {client.industry && (
                    <span className="flex items-center gap-1">
                      <Building className="w-3.5 h-3.5" />
                      {client.industry}
                    </span>
                  )}
                  {client.country && (
                    <span className="flex items-center gap-1">
                      <Globe className="w-3.5 h-3.5" />
                      {client.country}
                    </span>
                  )}
                </div>

                <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-4 flex-1">
                  {client.description || "No description provided."}
                </p>

                <div className="flex items-center justify-between pt-4 border-t border-gray-100 mt-auto">
                  <div className="flex -space-x-2">
                    {[1, 2, 3].map((_, i) => (
                      <div
                        key={i}
                        className="w-6 h-6 rounded-full bg-gray-200 border-2 border-white"
                      />
                    ))}
                  </div>
                  <span
                    className={cn(
                      "text-xs font-medium px-2 py-1 rounded-md",
                      client.status === "ACTIVE"
                        ? "bg-emerald-50 text-emerald-700"
                        : client.status === "PROSPECTIVE"
                          ? "bg-blue-50 text-blue-700"
                          : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400",
                    )}
                  >
                    {client.status.charAt(0) +
                      client.status.slice(1).toLowerCase()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <CreateClientModal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} />
    </div>
  );
}
