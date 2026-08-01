import React from "react";
import { Shield, Key, Users } from "lucide-react";
import { useOrganization } from "../../contexts/OrganizationContext";
import { useAdmin } from "../../contexts/AdminContext";

const ROLES = [
  {
    id: "owner",
    name: "Workspace Owner",
    description: "Full control over the workspace, billing, and all settings.",
    permissions: ["All Permissions"],
    color: "bg-red-100 text-red-700",
  },
  {
    id: "admin",
    name: "Admin",
    description: "Can manage teams, members, and most workspace settings.",
    permissions: ["Manage Members", "Manage Teams", "Manage Projects"],
    color: "bg-orange-100 text-orange-700",
  },
  {
    id: "manager",
    name: "Manager",
    description: "Can manage projects, tasks, and team members.",
    permissions: ["Manage Projects", "Manage Tasks", "View Analytics"],
    color: "bg-blue-100 text-blue-700",
  },
  {
    id: "lead",
    name: "Team Lead",
    description: "Can manage specific teams and their projects.",
    permissions: ["Manage Team Tasks", "View Team Analytics"],
    color: "bg-indigo-100 text-indigo-700",
  },
  {
    id: "member",
    name: "Member",
    description: "Standard access to assigned projects and tasks.",
    permissions: ["Create Tasks", "Comment", "Upload Files"],
    color: "bg-green-100 text-green-700",
  },
  {
    id: "guest",
    name: "Guest",
    description: "Limited access to specific shared items.",
    permissions: ["View Assigned Items", "Comment"],
    color: "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300",
  },
  {
    id: "viewer",
    name: "Viewer",
    description: "Read-only access to shared projects.",
    permissions: ["View Only"],
    color: "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300",
  },
];

export function RolesPermissions() {
  const { roles } = useAdmin();
  const { employees } = useOrganization();

  const getRoleCount = (roleId: string) => {
    // In a real app we'd map this from the employee's role or designation
    if (roleId === "member") return employees.length;
    return 0;
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-50 flex items-center gap-2">
            <Shield className="w-5 h-5 text-gray-500" /> Default Roles
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            Manage permissions and access levels across the workspace.
          </p>
        </div>
        <div className="divide-y divide-gray-200 dark:divide-gray-700">
          {roles.map((role) => (
            <div key={role.id} className="p-6 hover:bg-gray-50 dark:bg-gray-800 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-50">{role.name}</h4>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium $`}>
                      {role.name}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 mb-4">{role.description}</p>
                  <div className="flex flex-wrap gap-2">
                      {Object.entries(role.permissions || {}).map(([resource, actions]) => (
                        Object.values(actions).some(v => v) ? (
                          <span
                            key={resource}
                            className="inline-flex items-center px-2 py-1 rounded bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs text-gray-600 dark:text-gray-400"
                          >
                            {resource}: {Object.entries(actions).filter(([_, v]) => v).map(([k]) => k).join(', ')}
                          </span>
                        ) : null
                      ))}
                    </div>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-500 bg-gray-50 dark:bg-gray-800 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700">
                  <Users className="w-4 h-4" />
                  <span>{getRoleCount(role.id)} users</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
