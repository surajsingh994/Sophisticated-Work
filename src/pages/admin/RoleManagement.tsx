import React, { useState } from "react";
import { useAdmin, CustomRole } from "../../contexts/AdminContext";
import {
  Shield,
  Plus,
  CheckCircle2,
  XCircle,
  Copy,
  Trash2,
  Check,
  Info,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { EnterpriseModal } from "../../components/ui/enterprise-modal";
import { Input } from "../../components/ui/input";
import { toast } from "sonner";

export function RoleManagement() {
  const { roles, createCustomRole, updateRole, deleteRole } = useAdmin();
  const [selectedRoleId, setSelectedRoleId] = useState<string>("owner");
  const [isCreating, setIsCreating] = useState(false);
  const [newRoleName, setNewRoleName] = useState("");
  const [newRoleDesc, setNewRoleDesc] = useState("");
  const [newRoleType, setNewRoleType] = useState<"System" | "Workspace" | "Project" | "Custom">("Custom");

  const [savingMsg, setSavingMsg] = useState("");

  const selectedRole = roles.find((r) => r.id === selectedRoleId) || roles[0];

  const handleTogglePermission = async (resource: string, action: "view" | "create" | "edit" | "delete") => {
    if (!selectedRole) return;
    const updatedPermissions = {
      ...selectedRole.permissions,
      [resource]: {
        ...selectedRole.permissions[resource],
        [action]: !selectedRole.permissions[resource]?.[action],
      },
    };

    setSavingMsg("Saving permissions...");
    try {
      await updateRole({
        ...selectedRole,
        permissions: updatedPermissions,
      });
      setSavingMsg("Permissions updated successfully!");
      setTimeout(() => setSavingMsg(""), 2000);
    } catch (err) {
      console.error(err);
      setSavingMsg("Failed to update.");
    }
  };

  const handleCreateRoleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoleName) return;

    // Default template permissions
    const defaultPermissions = {
      workspaces: { view: true, create: false, edit: false, delete: false },
      projects: { view: true, create: true, edit: true, delete: false },
      tasks: { view: true, create: true, edit: true, delete: true },
      users: { view: false, create: false, edit: false, delete: false },
      integrations: { view: false, create: false, edit: false, delete: false },
      automations: { view: false, create: false, edit: false, delete: false },
      billing: { view: false, create: false, edit: false, delete: false },
    };

    try {
      await createCustomRole({
        name: newRoleName,
        description: newRoleDesc,
        type: newRoleType,
        permissions: defaultPermissions,
        usersCount: 0,
      });
      setIsCreating(false);
      setNewRoleName("");
      setNewRoleDesc("");
      setSelectedRoleId(newRoleName.toLowerCase().replace(/\s+/g, "-"));
    } catch (err) {
      console.error(err);
    }
  };

  const handleCloneRole = async (roleToClone: CustomRole) => {
    try {
      const clonedName = `${roleToClone.name} (Cloned)`;
      await createCustomRole({
        name: clonedName,
        description: `Clone of ${roleToClone.name}. ${roleToClone.description}`,
        type: "Custom",
        permissions: roleToClone.permissions,
        usersCount: 0,
      });
      toast.success(`Role successfully cloned as: "${clonedName}"`);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteRole = async (roleId: string) => {
    if (confirm("Are you sure you want to delete this custom role?")) {
      try {
        await deleteRole(roleId);
        setSelectedRoleId("owner");
      } catch (err) {
        console.error(err);
      }
    }
  };

  const resources = [
    "workspaces",
    "projects",
    "tasks",
    "users",
    "integrations",
    "automations",
    "billing",
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-50 flex items-center gap-2">
            <Shield className="w-6 h-6 text-gray-800 dark:text-gray-200" />
            Roles & Permissions
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Configure granular Role-Based Access Control (RBAC) policies across systems.
          </p>
        </div>
        <Button
          onClick={() => setIsCreating(true)}
          className="bg-[#067400] hover:bg-[#055c00] text-white gap-2 text-xs"
        >
          <Plus className="w-4 h-4" /> Create Custom Role
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Sidebar roles listing */}
        <div className="lg:col-span-1 space-y-4">
          <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
            System & Custom Roles
          </div>
          {roles.map((role) => (
            <div
              key={role.id}
              className={`w-full text-left bg-white dark:bg-gray-900 p-4 rounded-xl border transition-all cursor-pointer relative group ${
                selectedRoleId === role.id
                  ? "border-[#067400] ring-2 ring-[#067400]/15"
                  : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:border-gray-600"
              }`}
              onClick={() => setSelectedRoleId(role.id)}
            >
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-bold text-gray-900 dark:text-gray-50 flex items-center gap-2 text-sm">
                  <Shield className={`w-4 h-4 ${selectedRoleId === role.id ? "text-[#067400]" : "text-gray-400"}`} />
                  {role.name}
                </h3>
                <span className="text-[9px] font-bold uppercase tracking-wider text-gray-500 bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded">
                  {role.type}
                </span>
              </div>
              <p className="text-xs text-gray-500 mb-3 line-clamp-2">{role.description}</p>
              
              <div className="flex items-center justify-between">
                <div className="text-[10px] font-medium text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 px-2 py-0.5 rounded border border-gray-150">
                  {role.usersCount || 0} Users Assigned
                </div>
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCloneRole(role);
                    }}
                    className="p-1 text-gray-400 hover:text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:bg-gray-800 rounded"
                    title="Clone Role"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  {role.type === "Custom" && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteRole(role.id);
                      }}
                      className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
                      title="Delete Custom Role"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Permissions Grid Display & Edit */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden flex flex-col">
          {selectedRole ? (
            <>
              <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 flex justify-between items-center">
                <div>
                  <h2 className="text-lg font-bold text-gray-900 dark:text-gray-50 flex items-center gap-2">
                    {selectedRole.name} Permissions
                  </h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Configure resource capability constraints for this role level.
                  </p>
                </div>
                {savingMsg && (
                  <span className="text-xs text-[#067400] font-medium flex items-center gap-1 bg-emerald-50 px-2 py-1 rounded border border-emerald-150 animate-pulse">
                    <Check className="w-3.5 h-3.5" /> {savingMsg}
                  </span>
                )}
              </div>

              <div className="flex-1 overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50 dark:bg-gray-800/50 w-2/5">
                        System Resource Area
                      </th>
                      <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-center bg-gray-50 dark:bg-gray-800/50">
                        View
                      </th>
                      <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-center bg-gray-50 dark:bg-gray-800/50">
                        Create
                      </th>
                      <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-center bg-gray-50 dark:bg-gray-800/50">
                        Edit
                      </th>
                      <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-center bg-gray-50 dark:bg-gray-800/50">
                        Delete
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {resources.map((res) => {
                      const perm = selectedRole.permissions?.[res] || {
                        view: false,
                        create: false,
                        edit: false,
                        delete: false,
                      };
                      return (
                        <tr key={res} className="hover:bg-gray-50 dark:bg-gray-800/50 transition-colors">
                          <td className="p-4">
                            <div className="text-sm font-semibold text-gray-800 dark:text-gray-200 capitalize">
                              {res}
                            </div>
                            <div className="text-xs text-gray-400 mt-0.5">
                              System capabilities mapping for {res} module.
                            </div>
                          </td>
                          <td className="p-4 text-center">
                            <button
                              onClick={() => handleTogglePermission(res, "view")}
                              className="focus:outline-none focus:ring-2 focus:ring-[#067400]/30 rounded-full"
                            >
                              {perm.view ? (
                                <CheckCircle2 className="w-5 h-5 text-[#067400] mx-auto hover:scale-105 transition-transform" />
                              ) : (
                                <XCircle className="w-5 h-5 text-gray-300 mx-auto hover:scale-105 transition-transform" />
                              )}
                            </button>
                          </td>
                          <td className="p-4 text-center">
                            <button
                              onClick={() => handleTogglePermission(res, "create")}
                              className="focus:outline-none focus:ring-2 focus:ring-[#067400]/30 rounded-full"
                            >
                              {perm.create ? (
                                <CheckCircle2 className="w-5 h-5 text-[#067400] mx-auto hover:scale-105 transition-transform" />
                              ) : (
                                <XCircle className="w-5 h-5 text-gray-300 mx-auto hover:scale-105 transition-transform" />
                              )}
                            </button>
                          </td>
                          <td className="p-4 text-center">
                            <button
                              onClick={() => handleTogglePermission(res, "edit")}
                              className="focus:outline-none focus:ring-2 focus:ring-[#067400]/30 rounded-full"
                            >
                              {perm.edit ? (
                                <CheckCircle2 className="w-5 h-5 text-[#067400] mx-auto hover:scale-105 transition-transform" />
                              ) : (
                                <XCircle className="w-5 h-5 text-gray-300 mx-auto hover:scale-105 transition-transform" />
                              )}
                            </button>
                          </td>
                          <td className="p-4 text-center">
                            <button
                              onClick={() => handleTogglePermission(res, "delete")}
                              className="focus:outline-none focus:ring-2 focus:ring-[#067400]/30 rounded-full"
                            >
                              {perm.delete ? (
                                <CheckCircle2 className="w-5 h-5 text-[#067400] mx-auto hover:scale-105 transition-transform" />
                              ) : (
                                <XCircle className="w-5 h-5 text-gray-300 mx-auto hover:scale-105 transition-transform" />
                              )}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-gray-800 border-t border-gray-150 flex justify-between items-center text-xs text-gray-500">
                <span className="flex items-center gap-1.5 font-medium">
                  <Info className="w-4 h-4 text-gray-400" />
                  Toggle checkmarks above to commit security updates in real-time.
                </span>
                <span className="font-semibold text-gray-700 dark:text-gray-300">
                  Role ID: {selectedRole.id}
                </span>
              </div>
            </>
          ) : (
            <div className="p-8 text-center text-gray-500 my-auto">
              Select a system role to audit and configure its active permissions.
            </div>
          )}
        </div>
      </div>

            {/* CREATE CUSTOM ROLE MODAL */}
      <EnterpriseModal
        open={isCreating}
        onOpenChange={setIsCreating}
        title="Create Custom Role"
        contentClassName="max-w-md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsCreating(false)}>Cancel</Button>
            <Button onClick={handleCreateRoleSubmit} className="bg-[#067400] text-white hover:bg-[#055c00]">
              Create & Configure
            </Button>
          </>
        }
      >
        <form onSubmit={handleCreateRoleSubmit} className="space-y-4" id="roleForm">
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Role Name
            </label>
            <Input
              type="text"
              required
              placeholder="e.g. Compliance Auditor"
              value={newRoleName}
              onChange={(e) => setNewRoleName(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Description
            </label>
            <textarea
              placeholder="Summarize authorization scope..."
              value={newRoleDesc}
              onChange={(e) => setNewRoleDesc(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-[#067400]/30 h-20 resize-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Role Scope
            </label>
            <select
              value={newRoleType}
              onChange={(e) => setNewRoleType(e.target.value as any)}
              className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-[#067400]/30"
            >
              <option value="Custom">Custom Scope</option>
              <option value="Workspace">Workspace Scope</option>
              <option value="Project">Project Scope</option>
              <option value="System">System-Wide Scope</option>
            </select>
          </div>
        </form>
      </EnterpriseModal>
    </div>
  );
}
