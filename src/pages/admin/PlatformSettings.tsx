import React from "react";
import {
  Settings,
  Globe,
  Palette,
  Bell,
  FileWarning,
  HelpCircle,
} from "lucide-react";
import { Button } from "../../components/ui/button";

export function PlatformSettings() {
  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8 animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Platform Settings
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Configure global platform behavior and defaults.
          </p>
        </div>
        <Button className="bg-[#067400] hover:bg-[#055c00] text-white">
          Save Changes
        </Button>
      </div>

      <div className="space-y-6">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-200 bg-gray-50/50 flex items-center gap-3">
            <Globe className="w-5 h-5 text-gray-400" />
            <h2 className="text-lg font-bold text-gray-900">
              Regional Defaults
            </h2>
          </div>
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Default Language
                </label>
                <select className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500">
                  <option>English (US)</option>
                  <option>English (UK)</option>
                  <option>Spanish</option>
                  <option>French</option>
                  <option>German</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Default Timezone
                </label>
                <select className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500">
                  <option>UTC (Coordinated Universal Time)</option>
                  <option>America/Los_Angeles (PT)</option>
                  <option>America/New_York (ET)</option>
                  <option>Europe/London (GMT)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date Format
                </label>
                <select className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500">
                  <option>MM/DD/YYYY</option>
                  <option>DD/MM/YYYY</option>
                  <option>YYYY-MM-DD</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Time Format
                </label>
                <select className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500">
                  <option>12-hour (1:00 PM)</option>
                  <option>24-hour (13:00)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-200 bg-gray-50/50 flex items-center gap-3">
            <Bell className="w-5 h-5 text-gray-400" />
            <h2 className="text-lg font-bold text-gray-900">
              Notification Policies
            </h2>
          </div>
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-gray-900">
                  Email Notifications
                </div>
                <div className="text-xs text-gray-500">
                  Allow users to receive email digests and alerts.
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  defaultChecked
                />
                <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#067400]"></div>
              </label>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-gray-900">
                  Mobile Push Notifications
                </div>
                <div className="text-xs text-gray-500">
                  Enable push notifications for the mobile app.
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  defaultChecked
                />
                <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#067400]"></div>
              </label>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-red-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-red-100 bg-red-50 flex items-center gap-3">
            <FileWarning className="w-5 h-5 text-red-500" />
            <h2 className="text-lg font-bold text-red-900">Danger Zone</h2>
          </div>
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between p-4 border border-red-100 rounded-lg">
              <div>
                <div className="text-sm font-bold text-gray-900">
                  Maintenance Mode
                </div>
                <div className="text-xs text-gray-500 mt-1 max-w-md">
                  Suspend all non-admin access to the platform. Users will see a
                  maintenance screen.
                </div>
              </div>
              <Button
                variant="outline"
                className="text-red-600 border-red-200 hover:bg-red-50"
              >
                Enable Maintenance
              </Button>
            </div>
            <div className="flex items-center justify-between p-4 border border-red-100 rounded-lg">
              <div>
                <div className="text-sm font-bold text-gray-900">
                  Delete Organization
                </div>
                <div className="text-xs text-gray-500 mt-1 max-w-md">
                  Permanently delete all workspaces, users, and data. This
                  action cannot be undone.
                </div>
              </div>
              <Button
                variant="outline"
                className="text-red-600 border-red-200 hover:bg-red-50 bg-white"
              >
                Delete Organization
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
