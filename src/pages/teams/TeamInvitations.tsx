import React, { useState } from "react";
import { Mail, Clock, CheckCircle2, XCircle, Search, RefreshCw, Trash2 } from "lucide-react";
import { Button } from "../../components/ui/button";
import { useOrganization } from "../../contexts/OrganizationContext";
import { format } from "date-fns";

export function TeamInvitations() {
  const [searchQuery, setSearchQuery] = useState("");
  const { invitations, cancelInvitation } = useOrganization();

  const filteredInvitations = invitations.filter(inv => 
    inv.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search invitations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm rounded-md border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
          />
        </div>
        <Button className="bg-primary-600 hover:bg-primary-700 text-white gap-2 shadow-sm">
          <Mail className="w-4 h-4" /> Invite via Email
        </Button>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
        {filteredInvitations.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <Mail className="w-6 h-6 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-50 mb-1">No invitations found</h3>
            <p className="text-sm text-gray-500 max-w-sm mx-auto">
              Invite members to your workspace to start collaborating on projects and tasks.
            </p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Email</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Role</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Sent Date</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {filteredInvitations.map((inv) => (
                <tr key={inv.id} className="hover:bg-gray-50 dark:bg-gray-800 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-semibold text-xs">
                        {inv.email.charAt(0).toUpperCase()}
                      </div>
                      <span className="text-sm font-medium text-gray-900 dark:text-gray-50">{inv.email}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-600 dark:text-gray-400 capitalize">{inv.role}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium
                      ${inv.status === "PENDING" ? "bg-orange-100 text-orange-700" : ""}
                      ${inv.status === "ACCEPTED" ? "bg-green-100 text-green-700" : ""}
                      ${inv.status === "DECLINED" ? "bg-red-100 text-red-700" : ""}
                      ${inv.status === "EXPIRED" ? "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300" : ""}
                    `}>
                      {inv.status === "PENDING" && <Clock className="w-3 h-3" />}
                      {inv.status === "ACCEPTED" && <CheckCircle2 className="w-3 h-3" />}
                      {inv.status === "DECLINED" && <XCircle className="w-3 h-3" />}
                      {inv.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {format(new Date(inv.createdAt), "MMM d, yyyy")}
                  </td>
                  <td className="px-6 py-4 text-right">
                    {inv.status === "PENDING" && (
                      <div className="flex justify-end gap-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                          onClick={() => cancelInvitation(inv.id)}
                        >
                          <Trash2 className="w-4 h-4 mr-1" /> Cancel
                        </Button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
