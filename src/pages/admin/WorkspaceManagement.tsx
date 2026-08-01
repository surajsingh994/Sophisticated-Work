import React from "react";
import { useAdmin } from "../../contexts/AdminContext";
import {
  Layout,
  Plus,
  Search,
  Filter,
  MoreHorizontal,
  Shield,
  Settings,
  Trash2,
} from "lucide-react";
import { Button } from "../../components/ui/button";

export function WorkspaceManagement() {
  const { workspaces, users, hasPermission } = useAdmin();

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-50">Workspaces</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage all isolated environments within the organization.
          </p>
        </div>
        {hasPermission("workspaces", "create") && (
        <Button className="bg-[#067400] hover:bg-[#055c00] text-white gap-2">
          <Plus className="w-4 h-4" /> Create Workspace
        </Button>
        )}
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row justify-between items-center gap-4 bg-gray-50 dark:bg-gray-800/50">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search workspaces..."
              className="w-full pl-9 pr-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-900"
            />
          </div>
          <Button variant="outline" className="gap-2 shrink-0 bg-white dark:bg-gray-900">
            <Filter className="w-4 h-4" /> Filter
          </Button>
        </div>

        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
              <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Workspace Name
              </th>
              <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Owner
              </th>
              <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Members
              </th>
              <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Storage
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
            {workspaces.map((ws) => {
              const owner = users.find((u) => u.id === ws.ownerId);
              return (
                <tr key={ws.id} className="hover:bg-gray-50 dark:bg-gray-800 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-md bg-purple-100 flex items-center justify-center text-purple-600 font-bold shrink-0">
                        {ws.name.charAt(0)}
                      </div>
                      <span className="font-medium text-gray-900 dark:text-gray-50">
                        {ws.name}
                      </span>
                    </div>
                  </td>
                  <td className="p-4 text-sm text-gray-600 dark:text-gray-400">
                    {owner?.name || "Unknown"}
                  </td>
                  <td className="p-4 text-sm text-gray-600 dark:text-gray-400">
                    {ws.userCount} users
                  </td>
                  <td className="p-4 text-sm text-gray-600 dark:text-gray-400">
                    {(ws.storageUsed / (1024 * 1024 * 1024)).toFixed(1)} GB
                  </td>
                  <td className="p-4">
                    <span className="text-xs font-medium bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full border border-emerald-100">
                      Active
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-gray-400 hover:text-gray-900 dark:text-gray-50"
                    >
                      <MoreHorizontal className="w-4 h-4" />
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
