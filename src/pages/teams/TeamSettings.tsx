import React, { useState, useEffect } from "react";
import { Settings, Save, AlertTriangle } from "lucide-react";
import { Button } from "../../components/ui/button";
import { useWorkspace } from "../../contexts/WorkspaceContext";

export function TeamSettings() {
  const { currentWorkspace, updateWorkspace } = useWorkspace();
  const [name, setName] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (currentWorkspace) {
      setName(currentWorkspace.name);
    }
  }, [currentWorkspace]);

  const handleSave = async () => {
    if (!currentWorkspace || !name.trim()) return;
    setIsSaving(true);
    try {
      await updateWorkspace(currentWorkspace.id, { name: name.trim() });
    } catch (e) {
      console.error(e);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-50 flex items-center gap-2">
            <Settings className="w-5 h-5 text-gray-500" /> Workspace Settings
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            Manage global settings for your organization workspace.
          </p>
        </div>
        
        <div className="p-6 space-y-6 max-w-2xl">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Workspace Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-primary-500 focus:border-primary-500"
            />
          </div>
          
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Department (Optional)</label>
            <input
              type="text"
              placeholder="e.g. Engineering, Marketing"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-primary-500 focus:border-primary-500"
            />
          </div>
          
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Default Member Permissions</label>
            <select
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-primary-500 focus:border-primary-500"
            >
              <option>Member</option>
              <option>Guest</option>
              <option>Viewer</option>
            </select>
            <p className="text-xs text-gray-500">The default role assigned to new users joining via invite link.</p>
          </div>
          
          <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
            <Button 
              className="bg-primary-600 hover:bg-primary-700 text-white gap-2 shadow-sm"
              onClick={handleSave}
              disabled={isSaving || !name.trim()}
            >
              <Save className="w-4 h-4" /> {isSaving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </div>
      </div>
      
      <div className="bg-red-50 rounded-xl border border-red-200 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-red-200 bg-red-100/50">
          <h3 className="text-lg font-medium text-red-900 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-600" /> Danger Zone
          </h3>
        </div>
        <div className="p-6 flex items-center justify-between">
          <div>
            <h4 className="text-sm font-medium text-gray-900 dark:text-gray-50">Delete Workspace</h4>
            <p className="text-sm text-gray-500 mt-1">
              Permanently remove this workspace and all of its data. This cannot be undone.
            </p>
          </div>
          <Button variant="outline" className="text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700">
            Delete Workspace
          </Button>
        </div>
      </div>
    </div>
  );
}
