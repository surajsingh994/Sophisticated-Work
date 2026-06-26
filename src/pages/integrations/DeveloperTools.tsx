import React, { useState } from "react";
import { useIntegration } from "../../contexts/IntegrationContext";
import {
  Key,
  Webhook as WebhookIcon,
  Plus,
  Copy,
  Trash2,
  ShieldAlert,
  FileJson,
  ExternalLink,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { cn } from "../../lib/utils";

export function DeveloperTools() {
  const {
    webhooks,
    apiKeys,
    createApiKey,
    revokeApiKey,
    deleteWebhook,
    toggleWebhook,
  } = useIntegration();
  const [activeTab, setActiveTab] = useState<"api" | "webhooks">("api");

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-lg font-bold text-gray-900">Developer Tools</h2>
          <p className="text-sm text-gray-500 mt-1">
            Manage API keys, webhooks, and custom integrations.
          </p>
        </div>
        <div className="flex space-x-2 bg-gray-100 p-1 rounded-lg">
          <button
            onClick={() => setActiveTab("api")}
            className={cn(
              "px-4 py-1.5 text-sm font-medium rounded-md transition-colors",
              activeTab === "api"
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-500 hover:text-gray-700",
            )}
          >
            API Keys
          </button>
          <button
            onClick={() => setActiveTab("webhooks")}
            className={cn(
              "px-4 py-1.5 text-sm font-medium rounded-md transition-colors",
              activeTab === "webhooks"
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-500 hover:text-gray-700",
            )}
          >
            Webhooks
          </button>
        </div>
      </div>

      {activeTab === "api" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">
              Personal Access Tokens
            </h3>
            <Button className="bg-[#067400] hover:bg-[#055c00] text-white gap-2">
              <Plus className="w-4 h-4" /> Generate New Key
            </Button>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            {apiKeys.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                No API keys generated.
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Token Prefix
                    </th>
                    <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Permissions
                    </th>
                    <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Last Used
                    </th>
                    <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {apiKeys.map((key) => (
                    <tr key={key.id} className="hover:bg-gray-50">
                      <td className="p-4 font-medium text-gray-900">
                        {key.name}
                      </td>
                      <td className="p-4 text-sm font-mono text-gray-500 flex items-center gap-2">
                        {key.prefix}••••••••
                        <button className="text-gray-400 hover:text-gray-600">
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </td>
                      <td className="p-4">
                        <div className="flex gap-1 flex-wrap">
                          {key.permissions.map((p) => (
                            <span
                              key={p}
                              className="text-[10px] font-medium bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded border border-gray-200"
                            >
                              {p}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="p-4 text-sm text-gray-500">
                        {key.lastUsedAt
                          ? new Date(key.lastUsedAt).toLocaleDateString()
                          : "Never"}
                      </td>
                      <td className="p-4 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          onClick={() => revokeApiKey(key.id)}
                        >
                          Revoke
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="bg-blue-50 rounded-xl border border-blue-100 p-6 flex items-start gap-4">
            <FileJson className="w-6 h-6 text-blue-600 shrink-0" />
            <div>
              <h4 className="font-semibold text-blue-900">API Documentation</h4>
              <p className="text-sm text-blue-800 mt-1 mb-3">
                Explore our REST API documentation to learn how to interact with
                Sophisticated Product programmatically.
              </p>
              <Button
                variant="outline"
                className="bg-white text-blue-700 border-blue-200 hover:bg-blue-50 gap-2"
              >
                View API Docs <ExternalLink className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {activeTab === "webhooks" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">Webhook Endpoints</h3>
            <Button className="bg-[#067400] hover:bg-[#055c00] text-white gap-2">
              <Plus className="w-4 h-4" /> Add Endpoint
            </Button>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            {webhooks.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                No webhooks configured.
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Name / URL
                    </th>
                    <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Events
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
                  {webhooks.map((wh) => (
                    <tr key={wh.id} className="hover:bg-gray-50">
                      <td className="p-4">
                        <p className="font-medium text-gray-900">{wh.name}</p>
                        <p className="text-xs font-mono text-gray-500 mt-0.5">
                          {wh.url}
                        </p>
                      </td>
                      <td className="p-4">
                        <div className="flex gap-1 flex-wrap max-w-xs">
                          {wh.events.map((e) => (
                            <span
                              key={e}
                              className="text-[10px] font-medium bg-purple-50 text-purple-700 border border-purple-100 px-1.5 py-0.5 rounded"
                            >
                              {e}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="p-4">
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            className="sr-only peer"
                            checked={wh.isActive}
                            onChange={(e) =>
                              toggleWebhook(wh.id, e.target.checked)
                            }
                          />
                          <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#067400]"></div>
                        </label>
                      </td>
                      <td className="p-4 text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-gray-400 hover:text-red-600"
                          onClick={() => deleteWebhook(wh.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
