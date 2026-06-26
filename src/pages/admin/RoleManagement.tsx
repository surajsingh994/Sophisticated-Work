import React from "react";
import { Key, Plus, Shield, CheckCircle2 } from "lucide-react";
import { Button } from "../../components/ui/button";

export function RoleManagement() {
  const roles = [
    {
      name: "System Admin",
      type: "System",
      users: 3,
      description:
        "Full access to all platform settings, billing, and security.",
    },
    {
      name: "Workspace Admin",
      type: "Workspace",
      users: 12,
      description: "Manage workspace settings, members, and integrations.",
    },
    {
      name: "Project Manager",
      type: "Project",
      users: 45,
      description: "Create and manage projects, tasks, and team assignments.",
    },
    {
      name: "Member",
      type: "System",
      users: 340,
      description: "Standard access to assigned projects and tasks.",
    },
    {
      name: "Guest",
      type: "System",
      users: 85,
      description: "Limited read-only access to specific shared items.",
    },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Roles & Permissions
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Configure access control policies across the organization.
          </p>
        </div>
        <Button className="bg-[#067400] hover:bg-[#055c00] text-white gap-2">
          <Plus className="w-4 h-4" /> Create Custom Role
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-4">
          {roles.map((role) => (
            <button
              key={role.name}
              className="w-full text-left bg-white p-4 rounded-xl border border-gray-200 shadow-sm hover:border-primary-300 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-bold text-gray-900 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-gray-400" />
                  {role.name}
                </h3>
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                  {role.type}
                </span>
              </div>
              <p className="text-xs text-gray-500 mb-3">{role.description}</p>
              <div className="text-xs font-medium text-primary-700 bg-primary-50 px-2 py-1 rounded inline-block">
                {role.users} Users Assigned
              </div>
            </button>
          ))}
        </div>

        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
          <div className="p-6 border-b border-gray-200 bg-gray-50/50">
            <h2 className="text-lg font-bold text-gray-900 mb-1">
              Workspace Admin Permissions
            </h2>
            <p className="text-sm text-gray-500">
              Detailed permission matrix for this role.
            </p>
          </div>

          <div className="flex-1 overflow-y-auto p-0">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="p-4 text-sm font-semibold text-gray-900 bg-gray-50 w-1/3">
                    Resource
                  </th>
                  <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-center">
                    View
                  </th>
                  <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-center">
                    Create
                  </th>
                  <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-center">
                    Edit
                  </th>
                  <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-center">
                    Delete
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {[
                  "Workspaces",
                  "Projects",
                  "Tasks",
                  "Users",
                  "Integrations",
                  "Automations",
                  "Billing",
                ].map((resource) => (
                  <tr key={resource} className="hover:bg-gray-50">
                    <td className="p-4 text-sm font-medium text-gray-700">
                      {resource}
                    </td>
                    <td className="p-4 text-center">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 mx-auto" />
                    </td>
                    <td className="p-4 text-center">
                      {resource !== "Billing" && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 mx-auto" />
                      )}
                    </td>
                    <td className="p-4 text-center">
                      {resource !== "Billing" && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 mx-auto" />
                      )}
                    </td>
                    <td className="p-4 text-center">
                      {!["Billing", "Workspaces"].includes(resource) && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 mx-auto" />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-4 border-t border-gray-200 bg-gray-50 flex justify-end gap-3">
            <Button variant="outline">Discard Changes</Button>
            <Button className="bg-gray-900 text-white hover:bg-gray-800">
              Save Role
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
