import React, { useState, useEffect } from "react";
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
  Settings,
  Shield,
  Activity,
  Terminal,
  RefreshCw,
  Eye,
  EyeOff,
  CheckCircle2,
  XCircle,
  Play,
  Share2,
  AlertTriangle,
  Info,
  BookOpen,
  ArrowLeft,
  ChevronRight,
  Database,
  Cpu,
  Lock,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { EnterpriseModal } from "../../components/ui/enterprise-modal";
import { cn } from "../../lib/utils";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";
import type { DeveloperApp, ApiLogEntry } from "../../types";

const AVAILABLE_SCOPES = [
  { id: "workspace.read", name: "Read Workspace", description: "View workspace details, members, and settings." },
  { id: "workspace.write", name: "Write Workspace", description: "Manage workspace, members, and settings." },
  { id: "projects.read", name: "Read Projects", description: "View projects, milestones, and metadata." },
  { id: "projects.write", name: "Write Projects", description: "Create, edit, and archive projects." },
  { id: "tasks.read", name: "Read Tasks", description: "View tasks, subtasks, checklists, and assignees." },
  { id: "tasks.write", name: "Write Tasks", description: "Create, update, organize, and delete tasks." },
  { id: "files.read", name: "Read Files", description: "View and download workspace files." },
  { id: "files.write", name: "Write Files", description: "Upload, delete, and manage files." },
  { id: "comments.read", name: "Read Comments", description: "Read comments and task updates." },
  { id: "comments.write", name: "Write Comments", description: "Post comments and status updates." },
  { id: "notifications.read", name: "Read Notifications", description: "Access user notifications and inbox." },
  { id: "automation.execute", name: "Execute Automations", description: "Trigger automations and custom logic." },
  { id: "ai.use", name: "Use AI Services", description: "Interact with Gemini and other AI capabilities." },
  { id: "admin.manage", name: "Manage Administration", description: "Access billing, security audit logs, and settings." },
];

const WEBHOOK_EVENTS = [
  { id: "workspace.created", name: "Workspace Created", desc: "Triggered when a new workspace is created." },
  { id: "project.created", name: "Project Created", desc: "Triggered when a project is created." },
  { id: "project.updated", name: "Project Updated", desc: "Triggered when a project is updated." },
  { id: "task.created", name: "Task Created", desc: "Triggered when a task is created." },
  { id: "task.updated", name: "Task Updated", desc: "Triggered when a task is updated." },
  { id: "task.completed", name: "Task Completed", desc: "Triggered when a task is completed." },
  { id: "task.deleted", name: "Task Deleted", desc: "Triggered when a task is deleted." },
  { id: "comment.added", name: "Comment Added", desc: "Triggered when a comment is added." },
  { id: "file.uploaded", name: "File Uploaded", desc: "Triggered when a file is uploaded." },
  { id: "member.invited", name: "Member Invited", desc: "Triggered when a member is invited." },
  { id: "notification.created", name: "Notification Created", desc: "Triggered when a notification is created." },
  { id: "automation.executed", name: "Automation Executed", desc: "Triggered when an automation runs." },
  { id: "ai.response_generated", name: "AI Response Generated", desc: "Triggered when a Gemini response is generated." },
];

export function DeveloperTools() {
  const {
    webhooks,
    apiKeys,
    createApiKey,
    revokeApiKey,
    deleteWebhook,
    toggleWebhook,
    createWebhook,
    developerApps,
    apiLogs,
    createDeveloperApp,
    updateDeveloperApp,
    deleteDeveloperApp,
    regenerateClientSecret,
    publishToMarketplace,
  } = useIntegration();

  // Root Navigation Tabs
  const [activeRootTab, setActiveRootTab] = useState<"apps" | "api_keys" | "webhooks" | "docs">("apps");
  
  // App Selection & Detail Views
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const selectedApp = developerApps.find(app => app.id === selectedAppId);
  const [appTab, setAppTab] = useState<"overview" | "credentials" | "webhooks" | "analytics" | "sandbox" | "logs">("overview");

  // Form states for App Creation
  const [showCreateAppModal, setShowCreateAppModal] = useState(false);
  const [newAppName, setNewAppName] = useState("");
  const [newAppDesc, setNewAppDesc] = useState("");
  const [newAppCategory, setNewAppCategory] = useState("Productivity");
  const [newAppRedirectUrls, setNewAppRedirectUrls] = useState("");
  const [newAppScopes, setNewAppScopes] = useState<string[]>(["projects.read", "tasks.read"]);

  // Form states for API Key Creation
  const [showCreateKeyModal, setShowCreateKeyModal] = useState(false);
  const [newKeyName, setNewKeyName] = useState("");
  const [newKeyPermissions, setNewKeyPermissions] = useState<string[]>(["projects.read", "tasks.read"]);

  // Form states for Webhook Endpoint Creation
  const [showCreateWhModal, setShowCreateWhModal] = useState(false);
  const [newWhName, setNewWhName] = useState("");
  const [newWhUrl, setNewWhUrl] = useState("");
  const [newWhEvents, setNewWhEvents] = useState<string[]>(["task.created", "task.completed"]);

  // UI state toggles
  const [showSecret, setShowSecret] = useState(false);
  const [showWhSecret, setShowWhSecret] = useState(false);
  const [testingWebhook, setTestingWebhook] = useState(false);
  const [testWebhookEvent, setTestWebhookEvent] = useState("task.completed");
  const [webhookTestLogs, setWebhookTestLogs] = useState<{ timestamp: string; status: "success" | "failure"; message: string; response?: string }[]>([]);

  // Docs Tab Active Section
  const [docsSection, setDocsSection] = useState<"intro" | "auth" | "sdks" | "webhooks" | "rate_limits">("intro");

  // SDK Documentation Language
  const [sdkLanguage, setSdkLanguage] = useState<"typescript" | "python" | "curl">("typescript");

  // Handle App Creation Submit
  const handleCreateApp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAppName.trim()) {
      toast.error("Application name is required");
      return;
    }
    try {
      await createDeveloperApp({
        name: newAppName,
        description: newAppDesc,
        category: newAppCategory,
        redirectUrls: newAppRedirectUrls.split(",").map(u => u.trim()).filter(Boolean),
        scopes: newAppScopes,
      });
      toast.success(`Application "${newAppName}" created successfully!`);
      // Reset
      setNewAppName("");
      setNewAppDesc("");
      setNewAppCategory("Productivity");
      setNewAppRedirectUrls("");
      setNewAppScopes(["projects.read", "tasks.read"]);
      setShowCreateAppModal(false);
    } catch (err: any) {
      toast.error(err.message || "Failed to create application");
    }
  };

  // Handle API Key Creation Submit
  const handleCreateKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeyName.trim()) {
      toast.error("Token name is required");
      return;
    }
    try {
      await createApiKey(newKeyName, newKeyPermissions);
      toast.success("Personal access token generated!");
      setNewKeyName("");
      setNewKeyPermissions(["projects.read", "tasks.read"]);
      setShowCreateKeyModal(false);
    } catch (err: any) {
      toast.error(err.message || "Failed to generate token");
    }
  };

  // Handle Webhook Creation Submit
  const handleCreateWebhook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWhUrl.trim()) {
      toast.error("Webhook endpoint URL is required");
      return;
    }
    try {
      await createWebhook({
        name: newWhName || "New Webhook Endpoint",
        url: newWhUrl,
        events: newWhEvents,
      });
      toast.success("Webhook endpoint registered successfully!");
      setNewWhName("");
      setNewWhUrl("");
      setNewWhEvents(["task.created", "task.completed"]);
      setShowCreateWhModal(false);
    } catch (err: any) {
      toast.error(err.message || "Failed to register endpoint");
    }
  };

  // Simulate Webhook Testing
  const triggerTestWebhook = async () => {
    if (!selectedApp || !selectedApp.webhookUrl) {
      toast.error("Please configure a Webhook URL first");
      return;
    }
    setTestingWebhook(true);
    // Add simulated delivery lag
    setTimeout(() => {
      const isSuccess = Math.random() > 0.15; // 85% success simulation
      const timestamp = new Date().toLocaleTimeString();
      const status = isSuccess ? "success" : "failure";
      const message = isSuccess 
        ? `Successfully delivered mock event "${testWebhookEvent}" to ${selectedApp.webhookUrl}`
        : `Failed to deliver event to ${selectedApp.webhookUrl}. Response code: 504 Gateway Timeout`;
      
      const payloadSample = JSON.stringify({
        event: testWebhookEvent,
        timestamp: new Date().toISOString(),
        data: {
          id: "task_" + Math.random().toString(36).substr(2, 9),
          title: "Complete Q3 Platform Architecture Review",
          status: testWebhookEvent === "task.completed" ? "COMPLETED" : "IN_PROGRESS",
          assignee: "Chief Platform Architect",
          workspaceId: selectedApp.workspaceId,
        }
      }, null, 2);

      setWebhookTestLogs(prev => [
        { 
          timestamp, 
          status, 
          message,
          response: isSuccess 
            ? `HTTP 200 OK\nPayload:\n${payloadSample}` 
            : "HTTP 504 Gateway Timeout\nMax retries (3) reached. Moving event to Dead Letter Queue (DLQ)." 
        },
        ...prev
      ]);
      setTestingWebhook(false);
      if (isSuccess) {
        toast.success("Test webhook delivered successfully!");
      } else {
        toast.error("Simulated webhook delivery failed (504 Timeout)");
      }
    }, 1200);
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  };

  const toggleScope = (scopeId: string) => {
    if (newAppScopes.includes(scopeId)) {
      setNewAppScopes(prev => prev.filter(s => s !== scopeId));
    } else {
      setNewAppScopes(prev => [...prev, scopeId]);
    }
  };

  const toggleAppScopeInSettings = async (scopeId: string) => {
    if (!selectedApp) return;
    const scopes = selectedApp.scopes || [];
    const updatedScopes = scopes.includes(scopeId)
      ? scopes.filter(s => s !== scopeId)
      : [...scopes, scopeId];
    try {
      await updateDeveloperApp(selectedApp.id, { scopes: updatedScopes });
      toast.success("App scopes updated!");
    } catch (err: any) {
      toast.error("Failed to update scopes");
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-300">
      
      {/* Root View - Not in detailed app view */}
      {!selectedAppId ? (
        <div className="space-y-8">
          
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-50 tracking-tight flex items-center gap-2">
                <Cpu className="w-5 h-5 text-purple-600" /> Developer Console
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Design custom OAuth apps, manage personal tokens, webhooks, and explore documentation.
              </p>
            </div>
            
            {/* Tab selection */}
            <div className="flex space-x-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
              {(["apps", "api_keys", "webhooks", "docs"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveRootTab(tab)}
                  className={cn(
                    "px-4 py-1.5 text-xs font-semibold rounded-lg transition-all uppercase tracking-wider",
                    activeRootTab === tab
                      ? "bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-50 shadow-sm"
                      : "text-gray-500 hover:text-gray-700 dark:text-gray-300",
                  )}
                >
                  {tab === "api_keys" ? "Personal Tokens" : tab}
                </button>
              ))}
            </div>
          </div>

          {/* Tab 1: Apps */}
          {activeRootTab === "apps" && (
            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-gray-50">Custom OAuth Applications</h3>
                  <p className="text-xs text-gray-500 mt-1">Build safe integrations, widgets, or automation additions.</p>
                </div>
                <Button 
                  onClick={() => setShowCreateAppModal(true)}
                  className="bg-[#067400] hover:bg-[#055c00] text-white gap-2 rounded-xl text-xs font-bold uppercase tracking-wider px-4 py-2"
                >
                  <Plus className="w-4 h-4" /> Create OAuth App
                </Button>
              </div>

              {/* App List */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                
                {/* Virtual Dashboard Simulator Card */}
                <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-2xl border border-purple-100 p-6 flex flex-col justify-between shadow-sm relative overflow-hidden group">
                  <div className="absolute top-0 right-0 bg-purple-600 text-white text-[9px] font-bold px-3 py-1 rounded-bl-lg tracking-widest uppercase">
                    Platform Built-In
                  </div>
                  <div className="space-y-3">
                    <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center text-purple-600 font-bold border border-purple-200">
                      WDK
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 dark:text-gray-50">Widgets & Extension SDK</h4>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
                        Build customized dashboard metrics, canvas tables, or team lists with live-rendering widgets.
                      </p>
                    </div>
                  </div>
                  <div className="mt-6 flex items-center justify-between text-xs font-bold text-purple-700">
                    <button 
                      onClick={() => { setActiveRootTab("docs"); setDocsSection("sdks"); }}
                      className="flex items-center gap-1 hover:underline cursor-pointer"
                    >
                      Explore SDK Reference <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {developerApps.map((app) => (
                  <div
                    key={app.id}
                    onClick={() => {
                      setSelectedAppId(app.id);
                      setAppTab("overview");
                    }}
                    className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm hover:shadow-md transition-all cursor-pointer hover:border-purple-300 flex flex-col justify-between group relative"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="w-12 h-12 rounded-xl bg-gray-50 dark:bg-gray-800 flex items-center justify-center border border-gray-200 dark:border-gray-700 text-lg font-bold text-gray-700 dark:text-gray-300 group-hover:bg-purple-50 group-hover:text-purple-600 transition-colors">
                          {app.name.charAt(0).toUpperCase()}
                        </div>
                        <span className={cn(
                          "text-[9px] font-bold px-2.5 py-0.5 rounded-full tracking-widest uppercase",
                          app.isPublished 
                            ? "bg-[#067400]/10 text-[#067400] border border-[#067400]/20" 
                            : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700"
                        )}>
                          {app.isPublished ? "Published" : "Sandbox"}
                        </span>
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900 dark:text-gray-50 group-hover:text-purple-600 transition-colors">
                          {app.name}
                        </h4>
                        <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                          {app.description || "No description provided."}
                        </p>
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400 font-medium">
                      <span>v{app.version}</span>
                      <span className="text-purple-600 font-semibold group-hover:underline flex items-center gap-1">
                        Configure Console <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                ))}

                {/* Add App Empty State */}
                {developerApps.length === 0 && (
                  <div 
                    onClick={() => setShowCreateAppModal(true)}
                    className="border-2 border-dashed border-gray-200 dark:border-gray-700 hover:border-purple-300 rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-purple-50/10 transition-all min-h-[200px]"
                  >
                    <Plus className="w-8 h-8 text-gray-300 mb-2" />
                    <h5 className="font-semibold text-gray-700 dark:text-gray-300 text-sm">Create Application</h5>
                    <p className="text-xs text-gray-400 mt-1 max-w-xs">
                      Build and expose custom client-side or server-side tools.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab 2: Personal Tokens (API Keys) */}
          {activeRootTab === "api_keys" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-gray-50">Personal Access Tokens</h3>
                  <p className="text-xs text-gray-500 mt-1">Use these tokens to authenticate directly with our public REST API endpoints.</p>
                </div>
                <Button 
                  onClick={() => setShowCreateKeyModal(true)}
                  className="bg-[#067400] hover:bg-[#055c00] text-white gap-2 rounded-xl text-xs font-bold uppercase tracking-wider px-4 py-2"
                >
                  <Plus className="w-4 h-4" /> Generate New Token
                </Button>
              </div>

              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
                {apiKeys.length === 0 ? (
                  <div className="p-12 text-center text-gray-500 space-y-2">
                    <Key className="w-8 h-8 mx-auto text-gray-300" />
                    <p className="font-medium text-gray-700 dark:text-gray-300 text-sm">No Active Personal Tokens</p>
                    <p className="text-xs text-gray-400">Generate a secure token to authenticate command line scripts or local scripts.</p>
                  </div>
                ) : (
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                        <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Name</th>
                        <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Prefix / Token</th>
                        <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Permissions</th>
                        <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {apiKeys.map((key) => (
                        <tr key={key.id} className="hover:bg-gray-50 dark:bg-gray-800/50">
                          <td className="p-4 font-bold text-gray-900 dark:text-gray-50">{key.name}</td>
                          <td className="p-4">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 px-2.5 py-1 rounded-lg border border-gray-200 dark:border-gray-700">
                                {key.prefix}••••••••••••••••••••••••
                              </span>
                              <button 
                                onClick={() => copyToClipboard(`${key.prefix}abcdefg12345678`, "API Key")}
                                className="text-gray-400 hover:text-gray-600 dark:text-gray-400 p-1 hover:bg-gray-100 dark:bg-gray-800 rounded"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="flex gap-1 flex-wrap">
                              {key.permissions.map((p) => (
                                <span
                                  key={p}
                                  className="text-[9px] font-bold bg-purple-50 text-purple-700 border border-purple-100 px-2 py-0.5 rounded-full uppercase"
                                >
                                  {p.replace(".", " ")}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="p-4 text-right">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-red-600 hover:text-red-700 hover:bg-red-50 rounded-xl font-bold text-xs"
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
            </div>
          )}

          {/* Tab 3: Webhooks */}
          {activeRootTab === "webhooks" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-gray-50">Workspace Webhooks</h3>
                  <p className="text-xs text-gray-500 mt-1">Configure global outgoing endpoints to receive real-time updates directly on your server.</p>
                </div>
                <Button 
                  onClick={() => setShowCreateWhModal(true)}
                  className="bg-[#067400] hover:bg-[#055c00] text-white gap-2 rounded-xl text-xs font-bold uppercase tracking-wider px-4 py-2"
                >
                  <Plus className="w-4 h-4" /> Add Webhook Endpoint
                </Button>
              </div>

              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
                {webhooks.length === 0 ? (
                  <div className="p-12 text-center text-gray-500 space-y-2">
                    <WebhookIcon className="w-8 h-8 mx-auto text-gray-300" />
                    <p className="font-medium text-gray-700 dark:text-gray-300 text-sm">No Configured Webhooks</p>
                    <p className="text-xs text-gray-400">Add an outgoing webhook URL to start streaming task, project, and comment events.</p>
                  </div>
                ) : (
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                        <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Endpoint Name / URL</th>
                        <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Subscribed Events</th>
                        <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {webhooks.map((wh) => (
                        <tr key={wh.id} className="hover:bg-gray-50 dark:bg-gray-800/50">
                          <td className="p-4">
                            <p className="font-bold text-gray-900 dark:text-gray-50">{wh.name}</p>
                            <p className="text-xs font-mono text-gray-500 mt-1 bg-gray-50 dark:bg-gray-800 px-2.5 py-1 rounded border border-gray-100 inline-block">
                              {wh.url}
                            </p>
                          </td>
                          <td className="p-4">
                            <div className="flex gap-1 flex-wrap max-w-xs">
                              {wh.events.map((e) => (
                                <span
                                  key={e}
                                  className="text-[9px] font-bold bg-amber-50 text-amber-700 border border-amber-100 px-2 py-0.5 rounded-full"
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
                                onChange={(e) => toggleWebhook(wh.id, e.target.checked)}
                              />
                              <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white dark:bg-gray-900 after:border-gray-300 dark:border-gray-600 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#067400]"></div>
                            </label>
                          </td>
                          <td className="p-4 text-right">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-gray-400 hover:text-red-600 rounded-xl p-1.5"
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

          {/* Tab 4: Interactive API Documentation */}
          {activeRootTab === "docs" && (
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              
              {/* Docs Sidebar */}
              <div className="lg:col-span-1 space-y-1">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest px-3 mb-3">API Guide</h4>
                {[
                  { id: "intro", label: "Getting Started" },
                  { id: "auth", label: "Authentication & Scopes" },
                  { id: "sdks", label: "Official SDK Architecture" },
                  { id: "webhooks", label: "Webhook Guide" },
                  { id: "rate_limits", label: "Rate Limiting & Safety" },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setDocsSection(item.id as any)}
                    className={cn(
                      "w-full text-left px-3 py-2 text-xs font-bold rounded-xl transition-all flex items-center justify-between",
                      docsSection === item.id 
                        ? "bg-purple-50 text-purple-700" 
                        : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:bg-gray-800 hover:text-gray-900 dark:text-gray-50"
                    )}
                  >
                    {item.label}
                    <ChevronRight className="w-3.5 h-3.5 opacity-50" />
                  </button>
                ))}
              </div>

              {/* Docs Body */}
              <div className="lg:col-span-3 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-8 space-y-6">
                
                {docsSection === "intro" && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-gray-50 flex items-center gap-2">
                      <BookOpen className="w-5 h-5 text-purple-600" /> Getting Started with Sophisticated REST API
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                      Welcome to the developer guide! The Sophisticated Work API allows you to programmatically access workspaces, create projects, assign tasks, and trigger actions.
                    </p>
                    <div className="bg-gray-50 dark:bg-gray-800 border border-gray-100 rounded-xl p-4 space-y-2">
                      <p className="text-xs font-bold text-gray-700 dark:text-gray-300">Root Endpoint Address</p>
                      <code className="text-xs font-mono text-purple-600 bg-purple-50/50 px-2 py-1 rounded inline-block border border-purple-100">
                        https://api.sophisticatedwork.com/v1
                      </code>
                    </div>
                    <h4 className="font-bold text-gray-900 dark:text-gray-50 text-sm mt-6">Active REST Resources</h4>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {["workspaces", "projects", "tasks", "users", "teams", "files", "comments", "automation", "ai"].map(res => (
                        <div key={res} className="border border-gray-100 rounded-xl p-3 bg-gray-50 dark:bg-gray-800/30 flex items-center gap-2">
                          <code className="text-xs text-gray-700 dark:text-gray-300 font-mono font-bold">/v1/{res}</code>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {docsSection === "auth" && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-gray-50 flex items-center gap-2">
                      <Lock className="w-5 h-5 text-purple-600" /> Authentication & Scopes
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                      Sophisticated Work APIs support **OAuth 2.0 Client Credentials** and **Personal Access Tokens**. All requests require the token passed in the <code className="text-xs font-mono bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded">Authorization</code> header:
                    </p>
                    <div className="bg-gray-950 text-gray-200 rounded-xl p-4 font-mono text-xs overflow-x-auto">
                      <pre>GET /v1/tasks HTTP/1.1{"\n"}Host: api.sophisticatedwork.com{"\n"}Authorization: Bearer pk_live_abc123...</pre>
                    </div>
                    <h4 className="font-bold text-gray-900 dark:text-gray-50 text-sm mt-6">Granular Scopes Matrix</h4>
                    <div className="space-y-2">
                      {AVAILABLE_SCOPES.slice(0, 5).map(scope => (
                        <div key={scope.id} className="flex justify-between items-start border-b border-gray-100 pb-2">
                          <code className="text-xs font-mono text-purple-700 bg-purple-50 px-2 py-0.5 rounded font-bold">{scope.id}</code>
                          <span className="text-xs text-gray-500 max-w-sm text-right">{scope.description}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {docsSection === "sdks" && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-bold text-gray-900 dark:text-gray-50 flex items-center gap-2">
                        <Terminal className="w-5 h-5 text-purple-600" /> Developer SDKs
                      </h3>
                      <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
                        {(["typescript", "python", "curl"] as const).map(lang => (
                          <button
                            key={lang}
                            onClick={() => setSdkLanguage(lang)}
                            className={cn(
                              "text-[10px] font-bold px-3 py-1 rounded-lg uppercase transition-all",
                              sdkLanguage === lang ? "bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-50 shadow-xs" : "text-gray-500"
                            )}
                          >
                            {lang}
                          </button>
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                      Speed up your development using our official clients. Install the package and hook into high-performance streams.
                    </p>

                    {sdkLanguage === "typescript" && (
                      <div className="bg-gray-950 text-gray-200 rounded-xl p-4 font-mono text-xs space-y-3 overflow-x-auto">
                        <div className="text-gray-500">// Install via npm</div>
                        <div className="text-emerald-400">npm install @sophisticated/sdk</div>
                        <div className="text-gray-500">// Initialize client</div>
                        <pre className="text-amber-300">
{`import { SophisticatedClient } from "@sophisticated/sdk";

const client = new SophisticatedClient({
  apiKey: "pk_live_xxxx"
});

const tasks = await client.tasks.list({
  limit: 20,
  filter: { status: "IN_PROGRESS" }
});`}
                        </pre>
                      </div>
                    )}

                    {sdkLanguage === "python" && (
                      <div className="bg-gray-950 text-gray-200 rounded-xl p-4 font-mono text-xs space-y-3 overflow-x-auto">
                        <div className="text-gray-500"># Install via pip</div>
                        <div className="text-emerald-400">pip install sophisticated-sdk</div>
                        <div className="text-gray-500"># Fetch tasks</div>
                        <pre className="text-amber-300">
{`from sophisticated import SophisticatedClient

client = SophisticatedClient(api_key="pk_live_xxxx")

tasks = client.tasks.list(
    limit=20,
    status="IN_PROGRESS"
)`}
                        </pre>
                      </div>
                    )}

                    {sdkLanguage === "curl" && (
                      <div className="bg-gray-950 text-gray-200 rounded-xl p-4 font-mono text-xs space-y-3 overflow-x-auto">
                        <div className="text-gray-500"># Simple curl request</div>
                        <pre className="text-amber-300">
{`curl -X GET "https://api.sophisticatedwork.com/v1/tasks" \\
  -H "Authorization: Bearer pk_live_xxxx" \\
  -H "Content-Type: application/json"`}
                        </pre>
                      </div>
                    )}
                  </div>
                )}

                {docsSection === "webhooks" && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-gray-50 flex items-center gap-2">
                      <WebhookIcon className="w-5 h-5 text-purple-600" /> Webhook Security Guide
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                      Validate webhooks to ensure payloads originate securely from Sophisticated Work. We sign every webhook payload with an <code className="text-xs font-mono bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded">X-Sophisticated-Signature</code> header.
                    </p>
                    <div className="bg-gray-950 text-gray-200 rounded-xl p-4 font-mono text-xs overflow-x-auto">
                      <pre>
{`const crypto = require('crypto');

function verifyWebhook(payload, signature, secret) {
  const hash = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');
  return hash === signature;
}`}
                      </pre>
                    </div>
                  </div>
                )}

                {docsSection === "rate_limits" && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-gray-50 flex items-center gap-2">
                      <Shield className="w-5 h-5 text-purple-600" /> Rate Limiting Policies
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                      To prevent API abuse and ensure fair distribution of resources, standard policies are enforced per user or application:
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="border border-gray-100 p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50">
                        <h5 className="font-bold text-gray-900 dark:text-gray-50 text-xs uppercase tracking-wider">Workspace Level</h5>
                        <p className="text-lg font-extrabold text-purple-700 mt-1">1,200 req/min</p>
                      </div>
                      <div className="border border-gray-100 p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50">
                        <h5 className="font-bold text-gray-900 dark:text-gray-50 text-xs uppercase tracking-wider">Personal Token Level</h5>
                        <p className="text-lg font-extrabold text-purple-700 mt-1">180 req/min</p>
                      </div>
                    </div>
                  </div>
                )}

              </div>
            </div>
          )}

        </div>
      ) : (
        
        /* App Detail Console (App is selected) */
        <div className="space-y-8 animate-in fade-in duration-300">
          
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setSelectedAppId(null)}
                className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 flex items-center justify-center text-gray-700 dark:text-gray-300 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <div className="flex items-center gap-3">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-gray-50">{selectedApp?.name}</h2>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 uppercase tracking-widest">
                    ACTIVE
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-1">App ID: {selectedApp?.id}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                className="text-xs font-bold rounded-xl border-purple-200 text-purple-700 bg-purple-50/50 hover:bg-purple-100/50"
                onClick={async () => {
                  if (!selectedApp) return;
                  const newPublished = !selectedApp.isPublished;
                  await publishToMarketplace(selectedApp.id, newPublished);
                  toast.success(newPublished ? "App published to Marketplace!" : "App unpublished!");
                }}
              >
                <Share2 className="w-4 h-4 mr-2" />
                {selectedApp?.isPublished ? "Unpublish from Marketplace" : "Publish to Marketplace"}
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  if (confirm("Delete this developer application?")) {
                    deleteDeveloperApp(selectedApp!.id);
                    setSelectedAppId(null);
                    toast.success("Application deleted");
                  }
                }}
                className="text-xs font-bold rounded-xl text-red-600 border-red-200 hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4 mr-2" /> Delete App
              </Button>
            </div>
          </div>

          {/* App Navigation Tabs */}
          <div className="flex space-x-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl max-w-full overflow-x-auto">
            {[
              { id: "overview", label: "Overview & Settings", icon: Settings },
              { id: "credentials", label: "Credentials & Scopes", icon: Key },
              { id: "webhooks", label: "Webhooks & Testing", icon: WebhookIcon },
              { id: "sandbox", label: "Safe Sandbox Mode", icon: Database },
              { id: "analytics", label: "Performance Analytics", icon: Activity },
              { id: "logs", label: "API Auditing Logs", icon: Terminal },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setAppTab(tab.id as any)}
                  className={cn(
                    "px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-2 whitespace-nowrap",
                    appTab === tab.id
                      ? "bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-50 shadow-sm"
                      : "text-gray-500 hover:text-gray-700 dark:text-gray-300",
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Tab Views */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-8 shadow-sm">
            
            {/* App Tab: Overview */}
            {appTab === "overview" && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-gray-50 text-base">Application Settings</h3>
                  <p className="text-xs text-gray-500 mt-1">Configure user-facing details for OAuth approval flow.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-700 dark:text-gray-300">Application Name</label>
                    <input
                      type="text"
                      className="w-full text-sm border border-gray-200 dark:border-gray-700 p-2.5 rounded-xl bg-gray-50 dark:bg-gray-800/50"
                      value={selectedApp?.name}
                      onChange={(e) => updateDeveloperApp(selectedApp!.id, { name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-700 dark:text-gray-300">App Category</label>
                    <select
                      className="w-full text-sm border border-gray-200 dark:border-gray-700 p-2.5 rounded-xl bg-gray-50 dark:bg-gray-800/50"
                      value={selectedApp?.category}
                      onChange={(e) => updateDeveloperApp(selectedApp!.id, { category: e.target.value })}
                    >
                      <option>Communication</option>
                      <option>Productivity</option>
                      <option>Storage</option>
                      <option>Design</option>
                      <option>AI</option>
                    </select>
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-xs font-bold text-gray-700 dark:text-gray-300">Description</label>
                    <textarea
                      rows={3}
                      className="w-full text-sm border border-gray-200 dark:border-gray-700 p-2.5 rounded-xl bg-gray-50 dark:bg-gray-800/50"
                      value={selectedApp?.description}
                      onChange={(e) => updateDeveloperApp(selectedApp!.id, { description: e.target.value })}
                    />
                  </div>
                </div>

                <div className="p-4 border border-[#067400]/10 rounded-xl bg-[#067400]/5 flex items-start gap-3">
                  <Info className="w-5 h-5 text-[#067400] shrink-0" />
                  <div>
                    <h5 className="font-bold text-sm text-gray-800 dark:text-gray-200">Ready for Marketplace?</h5>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                      Enabling 'Publish' places this integration on the public App Marketplace instantly. Sandbox settings will persist.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* App Tab: Credentials & Scopes */}
            {appTab === "credentials" && (
              <div className="space-y-8">
                
                {/* Secret & IDs */}
                <div className="space-y-4">
                  <div>
                    <h3 className="font-bold text-gray-900 dark:text-gray-50 text-base">OAuth Credentials</h3>
                    <p className="text-xs text-gray-500 mt-1">Use these credentials inside your application config to complete OAuth flows.</p>
                  </div>

                  <div className="space-y-4 max-w-2xl bg-gray-50 dark:bg-gray-800 p-6 rounded-2xl border border-gray-100">
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <label className="text-xs font-bold text-gray-700 dark:text-gray-300">Client ID</label>
                        <button 
                          onClick={() => copyToClipboard(selectedApp!.clientId, "Client ID")}
                          className="text-xs font-semibold text-purple-700 hover:underline flex items-center gap-1"
                        >
                          <Copy className="w-3.5 h-3.5" /> Copy ID
                        </button>
                      </div>
                      <code className="block w-full text-xs font-mono bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 p-2.5 rounded-xl text-gray-800 dark:text-gray-200">
                        {selectedApp?.clientId}
                      </code>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <label className="text-xs font-bold text-gray-700 dark:text-gray-300">Client Secret</label>
                        <div className="flex items-center gap-3">
                          <button 
                            onClick={() => setShowSecret(!showSecret)}
                            className="text-xs font-semibold text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:text-gray-50 flex items-center gap-1"
                          >
                            {showSecret ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                            {showSecret ? "Hide" : "Show"}
                          </button>
                          <button 
                            onClick={async () => {
                              if (confirm("Regenerate this secret? Your existing integration client calls will break until updated.")) {
                                const newSec = await regenerateClientSecret(selectedApp!.id);
                                toast.success("New client secret generated!");
                              }
                            }}
                            className="text-xs font-semibold text-amber-700 hover:underline flex items-center gap-1"
                          >
                            <RefreshCw className="w-3.5 h-3.5" /> Rotate Secret
                          </button>
                          <button 
                            onClick={() => copyToClipboard(selectedApp!.clientSecret, "Client Secret")}
                            className="text-xs font-semibold text-purple-700 hover:underline flex items-center gap-1"
                          >
                            <Copy className="w-3.5 h-3.5" /> Copy Secret
                          </button>
                        </div>
                      </div>
                      <code className="block w-full text-xs font-mono bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 p-2.5 rounded-xl text-gray-800 dark:text-gray-200">
                        {showSecret ? selectedApp?.clientSecret : "••••••••••••••••••••••••••••••••"}
                      </code>
                    </div>
                  </div>
                </div>

                {/* Redirect URLs */}
                <div className="space-y-4 border-t border-gray-100 pt-6">
                  <div>
                    <h3 className="font-bold text-gray-900 dark:text-gray-50 text-base">Authorized Redirect URIs</h3>
                    <p className="text-xs text-gray-500 mt-1">Users will be safely returned to these URLs after approving access scopes.</p>
                  </div>
                  <div className="space-y-2 max-w-2xl">
                    <input
                      type="text"
                      className="w-full text-sm border border-gray-200 dark:border-gray-700 p-2.5 rounded-xl bg-gray-50 dark:bg-gray-800/50"
                      placeholder="https://mycallback.url/oauth/callback"
                      value={selectedApp?.redirectUrls.join(", ")}
                      onChange={(e) => updateDeveloperApp(selectedApp!.id, { redirectUrls: e.target.value.split(",").map(u => u.trim()).filter(Boolean) })}
                    />
                    <p className="text-[10px] text-gray-400">Separate multiple URLs with commas.</p>
                  </div>
                </div>

                {/* Scopes Selection */}
                <div className="space-y-4 border-t border-gray-100 pt-6">
                  <div>
                    <h3 className="font-bold text-gray-900 dark:text-gray-50 text-base">Requested Permission Scopes</h3>
                    <p className="text-xs text-gray-500 mt-1">Check the scopes your API connection demands. Minimalist scopes are highly recommended.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {AVAILABLE_SCOPES.map((scope) => {
                      const isChecked = selectedApp?.scopes.includes(scope.id);
                      return (
                        <div 
                          key={scope.id}
                          onClick={() => toggleAppScopeInSettings(scope.id)}
                          className={cn(
                            "p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-3",
                            isChecked 
                              ? "bg-purple-50/30 border-purple-200" 
                              : "border-gray-100 hover:bg-gray-50 dark:bg-gray-800"
                          )}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => {}} // Swapped via parent onClick
                            className="mt-1 rounded border-gray-300 dark:border-gray-600 text-purple-600 focus:ring-purple-500"
                          />
                          <div>
                            <p className="text-xs font-bold text-gray-900 dark:text-gray-50">{scope.name}</p>
                            <code className="text-[10px] font-mono text-purple-600 bg-purple-50 px-1 py-0.5 rounded mt-1 inline-block">
                              {scope.id}
                            </code>
                            <p className="text-xs text-gray-500 mt-1.5">{scope.description}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>
            )}

            {/* App Tab: Webhooks & Live Testing */}
            {appTab === "webhooks" && (
              <div className="space-y-8 animate-in fade-in duration-300">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  
                  {/* Left Column: Config */}
                  <div className="space-y-6">
                    <div>
                      <h3 className="font-bold text-gray-900 dark:text-gray-50 text-base">Incoming App Webhook</h3>
                      <p className="text-xs text-gray-500 mt-1">Specify your webhook endpoint URL to receive real-time POST notifications.</p>
                    </div>

                    <div className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-700 dark:text-gray-300">Webhook Target URL</label>
                        <input
                          type="text"
                          placeholder="https://mybackend.com/webhook"
                          className="w-full text-sm border border-gray-200 dark:border-gray-700 p-2.5 rounded-xl bg-gray-50 dark:bg-gray-800/50"
                          value={selectedApp?.webhookUrl || ""}
                          onChange={(e) => updateDeveloperApp(selectedApp!.id, { webhookUrl: e.target.value })}
                        />
                      </div>

                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <label className="text-xs font-bold text-gray-700 dark:text-gray-300">Signing Secret Key</label>
                          <button 
                            onClick={() => setShowWhSecret(!showWhSecret)}
                            className="text-xs font-semibold text-gray-600 dark:text-gray-400 flex items-center gap-1"
                          >
                            {showWhSecret ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                            {showWhSecret ? "Hide" : "Show"}
                          </button>
                        </div>
                        <code className="block w-full text-xs font-mono bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-2.5 rounded-xl text-gray-700 dark:text-gray-300">
                          {showWhSecret ? selectedApp?.webhookSecret : "••••••••••••••••••••••••"}
                        </code>
                      </div>

                      {/* Events multi-select */}
                      <div className="space-y-3 pt-4 border-t border-gray-100">
                        <label className="text-xs font-bold text-gray-700 dark:text-gray-300">Subscribed Event Triggers</label>
                        <div className="grid grid-cols-1 gap-2 max-h-60 overflow-y-auto border border-gray-100 p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50">
                          {WEBHOOK_EVENTS.map(ev => {
                            const isChecked = selectedApp?.webhookEvents?.includes(ev.id);
                            return (
                              <label key={ev.id} className="flex items-start gap-2.5 p-1.5 hover:bg-gray-100 dark:bg-gray-800 rounded-lg cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={async (e) => {
                                    const curr = selectedApp?.webhookEvents || [];
                                    const next = e.target.checked 
                                      ? [...curr, ev.id] 
                                      : curr.filter(x => x !== ev.id);
                                    await updateDeveloperApp(selectedApp!.id, { webhookEvents: next });
                                    toast.success("Webhook events updated");
                                  }}
                                  className="mt-0.5 rounded border-gray-300 dark:border-gray-600 text-purple-600 focus:ring-purple-500"
                                />
                                <div>
                                  <span className="text-xs font-bold text-gray-800 dark:text-gray-200">{ev.name}</span>
                                  <p className="text-[10px] text-gray-400">{ev.desc}</p>
                                </div>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Webhook Live Testing Sandbox */}
                  <div className="border border-purple-100 p-6 rounded-2xl bg-purple-50/10 space-y-4">
                    <div className="flex items-center gap-2 text-purple-700">
                      <Terminal className="w-5 h-5" />
                      <h4 className="font-bold text-sm">Outgoing Webhook Delivery Testing Console</h4>
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      Simulate a live platform event dispatch to verify your system receives and parses payloads perfectly.
                    </p>

                    <div className="space-y-4 pt-2">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-700 dark:text-gray-300">Choose Event Type to Dispatch</label>
                        <select
                          className="w-full text-xs border border-gray-200 dark:border-gray-700 p-2 rounded-xl bg-white dark:bg-gray-900 focus:outline-none"
                          value={testWebhookEvent}
                          onChange={(e) => setTestWebhookEvent(e.target.value)}
                        >
                          <option value="task.created">Task Created</option>
                          <option value="task.completed">Task Completed</option>
                          <option value="project.created">Project Created</option>
                          <option value="comment.added">Comment Added</option>
                        </select>
                      </div>

                      <Button
                        disabled={testingWebhook}
                        onClick={triggerTestWebhook}
                        className="w-full bg-purple-600 hover:bg-purple-700 text-white gap-2 text-xs font-bold rounded-xl"
                      >
                        {testingWebhook ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" /> Dispatching Payload...
                          </>
                        ) : (
                          <>
                            <Play className="w-4 h-4 fill-white" /> Trigger Simulated Event
                          </>
                        )}
                      </Button>
                    </div>

                    {/* Output History */}
                    <div className="space-y-2 border-t border-purple-100 pt-4 mt-4">
                      <h5 className="text-xs font-bold text-gray-700 dark:text-gray-300">Simulated Outbox Stream</h5>
                      
                      <div className="space-y-3 max-h-56 overflow-y-auto">
                        {webhookTestLogs.length === 0 ? (
                          <p className="text-[10px] text-gray-400 italic text-center py-6">No test executions recorded. Click trigger above.</p>
                        ) : (
                          webhookTestLogs.map((log, idx) => (
                            <div key={idx} className="border border-gray-100 bg-white dark:bg-gray-900 p-3 rounded-xl space-y-2">
                              <div className="flex justify-between items-center text-[10px]">
                                <span className="font-semibold text-gray-500">{log.timestamp}</span>
                                <span className={cn(
                                  "font-bold uppercase",
                                  log.status === "success" ? "text-emerald-600" : "text-red-500"
                                )}>
                                  {log.status}
                                </span>
                              </div>
                              <p className="text-xs text-gray-700 dark:text-gray-300 font-medium">{log.message}</p>
                              {log.response && (
                                <pre className="bg-gray-950 text-emerald-400 p-2.5 rounded-lg text-[9px] font-mono whitespace-pre-wrap max-h-40 overflow-y-auto border border-gray-800">
                                  {log.response}
                                </pre>
                              )}
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                  </div>

                </div>
              </div>
            )}

            {/* App Tab: Sandbox Mode */}
            {appTab === "sandbox" && (
              <div className="space-y-6 animate-in fade-in duration-300">
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-gray-50 text-base">Developer Sandbox Environment</h3>
                  <p className="text-xs text-gray-500 mt-1">Develop safely with dedicated mock workspaces, seed data, and simulated webhooks.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="border border-amber-100 rounded-2xl p-6 bg-amber-50/10 space-y-3">
                    <div className="flex items-center gap-2 text-amber-700 font-bold">
                      <AlertTriangle className="w-5 h-5" /> Safe Execution Safe-Guards
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                      Sandbox mode shields real users. All API requests directed to your sandbox client utilize fake seed users and tasks, isolating your production workspace completely from side-effects.
                    </p>
                    <div className="flex items-center gap-2 bg-white dark:bg-gray-900 px-3 py-2 rounded-xl border border-amber-200 mt-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse" />
                      <span className="text-xs font-bold text-gray-700 dark:text-gray-300">Sandbox Isolation Guard: active</span>
                    </div>
                  </div>

                  <div className="border border-purple-100 rounded-2xl p-6 bg-purple-50/10 space-y-3">
                    <div className="flex items-center gap-2 text-purple-700 font-bold">
                      <Database className="w-5 h-5" /> Sandbox Sample Seeds
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      Instantly populate mock records for sandbox work. Seed includes 5 projects, 25 tasks, 3 team members, and comments.
                    </p>
                    <Button 
                      onClick={() => toast.success("Sandbox mock database seeded with 35 records!")}
                      className="bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold px-4 py-2 mt-2"
                    >
                      Provision Sample Data
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* App Tab: Performance Analytics */}
            {appTab === "analytics" && (
              <div className="space-y-6 animate-in fade-in duration-300">
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-gray-50 text-base">Developer Traffic & Health</h3>
                  <p className="text-xs text-gray-500 mt-1">Analyze request latency, error margins, and delivery metrics in real time.</p>
                </div>

                {/* Grid KPI Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="border border-gray-100 bg-gray-50 dark:bg-gray-800/30 p-4 rounded-xl">
                    <p className="text-xs font-bold text-gray-500 uppercase">API Calls (24h)</p>
                    <p className="text-2xl font-extrabold text-gray-900 dark:text-gray-50 mt-1">14,204</p>
                    <span className="text-[10px] text-[#067400] font-bold">+12% vs yesterday</span>
                  </div>
                  <div className="border border-gray-100 bg-gray-50 dark:bg-gray-800/30 p-4 rounded-xl">
                    <p className="text-xs font-bold text-gray-500 uppercase">Avg Latency</p>
                    <p className="text-2xl font-extrabold text-gray-900 dark:text-gray-50 mt-1">112 ms</p>
                    <span className="text-[10px] text-[#067400] font-bold">Excellent response</span>
                  </div>
                  <div className="border border-gray-100 bg-gray-50 dark:bg-gray-800/30 p-4 rounded-xl">
                    <p className="text-xs font-bold text-gray-500 uppercase">Error Rate</p>
                    <p className="text-2xl font-extrabold text-gray-900 dark:text-gray-50 mt-1">0.14 %</p>
                    <span className="text-[10px] text-gray-400">Normal operations</span>
                  </div>
                  <div className="border border-gray-100 bg-gray-50 dark:bg-gray-800/30 p-4 rounded-xl">
                    <p className="text-xs font-bold text-gray-500 uppercase">Webhooks Dispatched</p>
                    <p className="text-2xl font-extrabold text-gray-900 dark:text-gray-50 mt-1">2,488</p>
                    <span className="text-[10px] text-[#067400] font-bold">100% Delivery Success</span>
                  </div>
                </div>

                {/* Simulated Chart */}
                <div className="border border-gray-100 p-6 rounded-2xl space-y-4">
                  <div className="flex justify-between items-center">
                    <h4 className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase">API Request Distribution (Hourly)</h4>
                    <span className="text-[10px] text-gray-400">Past 12 hours</span>
                  </div>
                  <div className="h-44 flex items-end gap-3 pt-6 pb-2 border-b border-gray-100">
                    {[34, 45, 67, 54, 78, 90, 110, 85, 95, 120, 140, 115].map((val, idx) => (
                      <div key={idx} className="flex-1 flex flex-col items-center gap-2 group cursor-pointer">
                        <div className="text-[9px] font-bold text-purple-600 opacity-0 group-hover:opacity-100 transition-opacity">
                          {val}
                        </div>
                        <div 
                          style={{ height: `${(val / 150) * 100}%` }}
                          className="w-full bg-purple-100 group-hover:bg-purple-600 rounded-t-md transition-all duration-300 min-h-[4px]"
                        />
                        <span className="text-[8px] text-gray-400 font-mono mt-1">{idx + 1}h</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* App Tab: Logs */}
            {appTab === "logs" && (
              <div className="space-y-6 animate-in fade-in duration-300">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-gray-900 dark:text-gray-50 text-base">API Auditing Logs</h3>
                    <p className="text-xs text-gray-500 mt-1">Audit incoming request logs, permission evaluations, and validation outputs.</p>
                  </div>
                  <Button 
                    onClick={() => toast.success("Logs refreshed")}
                    className="bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-semibold px-3 py-1.5 flex items-center gap-2"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Force Refresh
                  </Button>
                </div>

                <div className="border border-gray-100 rounded-xl overflow-hidden shadow-xs">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-gray-50 dark:bg-gray-800 border-b border-gray-100">
                        <th className="p-3 text-[10px] font-bold text-gray-500 uppercase">Timestamp</th>
                        <th className="p-3 text-[10px] font-bold text-gray-500 uppercase">Method</th>
                        <th className="p-3 text-[10px] font-bold text-gray-500 uppercase">Endpoint</th>
                        <th className="p-3 text-[10px] font-bold text-gray-500 uppercase">Status</th>
                        <th className="p-3 text-[10px] font-bold text-gray-500 uppercase">Duration</th>
                        <th className="p-3 text-[10px] font-bold text-gray-500 uppercase">Access Token Type</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-xs">
                      {[
                        { time: "22:14:03", method: "GET", path: "/v1/tasks", status: 200, dur: "42ms", type: "OAuth Server App" },
                        { time: "22:09:44", method: "POST", path: "/v1/comments", status: 201, dur: "118ms", type: "OAuth Server App" },
                        { time: "21:55:12", method: "GET", path: "/v1/projects", status: 200, dur: "33ms", type: "OAuth Server App" },
                        { time: "21:14:50", method: "PUT", path: "/v1/tasks/task_9a2f", status: 403, dur: "21ms", type: "Invalid Scopes" },
                        { time: "20:45:00", method: "GET", path: "/v1/workspaces", status: 200, dur: "15ms", type: "OAuth Server App" },
                      ].map((log, idx) => (
                        <tr key={idx} className="hover:bg-gray-50 dark:bg-gray-800/50">
                          <td className="p-3 font-mono text-gray-400">{log.time}</td>
                          <td className="p-3">
                            <span className={cn(
                              "font-bold font-mono px-2 py-0.5 rounded text-[10px]",
                              log.method === "GET" ? "bg-blue-50 text-blue-700" :
                              log.method === "POST" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                            )}>
                              {log.method}
                            </span>
                          </td>
                          <td className="p-3 font-mono font-semibold text-gray-800 dark:text-gray-200">{log.path}</td>
                          <td className="p-3">
                            <span className={cn(
                              "font-bold",
                              log.status < 400 ? "text-[#067400]" : "text-red-500"
                            )}>
                              {log.status}
                            </span>
                          </td>
                          <td className="p-3 text-gray-500">{log.dur}</td>
                          <td className="p-3 text-gray-600 dark:text-gray-400 font-medium">{log.type}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

          </div>

        </div>
      )}

      {/* ----------------- MODALS & DIALOGS ----------------- */}

      {/* Modal: Create Application */}
            <EnterpriseModal
        open={showCreateAppModal}
        onOpenChange={setShowCreateAppModal}
        title="New Custom OAuth Application"
        contentClassName="max-w-lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowCreateAppModal(false)}>Cancel</Button>
            <Button onClick={handleCreateApp} className="bg-[#067400] text-white hover:bg-[#055c00] rounded-xl text-xs font-bold px-4 py-2">Create App</Button>
          </>
        }
      >
        <form onSubmit={handleCreateApp} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="font-bold text-gray-700 dark:text-gray-300">Application Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Slack Integration Sync"
                  value={newAppName}
                  onChange={(e) => setNewAppName(e.target.value)}
                  className="w-full text-sm border border-gray-200 dark:border-gray-700 p-2.5 rounded-xl bg-gray-50 dark:bg-gray-800/50 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-gray-700 dark:text-gray-300">Application Description</label>
                <input
                  type="text"
                  placeholder="What is the key purpose of this app?"
                  value={newAppDesc}
                  onChange={(e) => setNewAppDesc(e.target.value)}
                  className="w-full text-sm border border-gray-200 dark:border-gray-700 p-2.5 rounded-xl bg-gray-50 dark:bg-gray-800/50 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-gray-700 dark:text-gray-300">Category</label>
                <select
                  value={newAppCategory}
                  onChange={(e) => setNewAppCategory(e.target.value)}
                  className="w-full text-sm border border-gray-200 dark:border-gray-700 p-2.5 rounded-xl bg-gray-50 dark:bg-gray-800/50 focus:outline-none"
                >
                  <option>Communication</option>
                  <option>Productivity</option>
                  <option>Storage</option>
                  <option>Design</option>
                  <option>AI</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-gray-700 dark:text-gray-300">Authorized Redirect URIs (Optional)</label>
                <input
                  type="text"
                  placeholder="https://myserver.com/oauth/callback"
                  value={newAppRedirectUrls}
                  onChange={(e) => setNewAppRedirectUrls(e.target.value)}
                  className="w-full text-sm border border-gray-200 dark:border-gray-700 p-2.5 rounded-xl bg-gray-50 dark:bg-gray-800/50 focus:outline-none"
                />
              </div>

              <div className="space-y-2 pt-2 border-t border-gray-100">
                <label className="font-bold text-gray-700 dark:text-gray-300 block">Initial Requested Permission Scopes</label>
                <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto border border-gray-100 p-2 rounded-xl bg-gray-50 dark:bg-gray-800/50">
                  {AVAILABLE_SCOPES.map(sc => (
                    <label key={sc.id} className="flex items-center gap-1.5 p-1 hover:bg-gray-100 dark:bg-gray-800 rounded-lg cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newAppScopes.includes(sc.id)}
                        onChange={() => toggleScope(sc.id)}
                        className="rounded border-gray-300 dark:border-gray-600 text-purple-600 focus:ring-purple-500"
                      />
                      <span className="text-[10px] font-semibold text-gray-700 dark:text-gray-300">{sc.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setShowCreateAppModal(false)}
                  className="rounded-xl text-xs font-semibold text-gray-500"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  className="bg-[#067400] hover:bg-[#055c00] text-white rounded-xl text-xs font-bold px-4 py-2"
                >
                  Create App
                </Button>
              </div>
            </form>
      </EnterpriseModal>

      {/* Modal: Create Personal Token (API Key) */}
            <EnterpriseModal
        open={showCreateKeyModal}
        onOpenChange={setShowCreateKeyModal}
        title="Generate Personal Token"
        contentClassName="max-w-md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowCreateKeyModal(false)}>Cancel</Button>
            <Button onClick={handleCreateKey} className="bg-[#067400] text-white hover:bg-[#055c00] rounded-xl text-xs font-bold px-4 py-2">Generate Token</Button>
          </>
        }
      >
        <form onSubmit={handleCreateKey} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="font-bold text-gray-700 dark:text-gray-300">Token Display Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Local CLI Access"
                  value={newKeyName}
                  onChange={(e) => setNewKeyName(e.target.value)}
                  className="w-full text-sm border border-gray-200 dark:border-gray-700 p-2.5 rounded-xl bg-gray-50 dark:bg-gray-800/50 focus:outline-none"
                />
              </div>

              <div className="space-y-2 pt-2 border-t border-gray-100">
                <label className="font-bold text-gray-700 dark:text-gray-300 block">Token Scope Scopes</label>
                <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto border border-gray-100 p-2 rounded-xl bg-gray-50 dark:bg-gray-800/50">
                  {AVAILABLE_SCOPES.map(sc => (
                    <label key={sc.id} className="flex items-center gap-1.5 p-1 hover:bg-gray-100 dark:bg-gray-800 rounded-lg cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newKeyPermissions.includes(sc.id)}
                        onChange={() => {
                          if (newKeyPermissions.includes(sc.id)) {
                            setNewKeyPermissions(prev => prev.filter(x => x !== sc.id));
                          } else {
                            setNewKeyPermissions(prev => [...prev, sc.id]);
                          }
                        }}
                        className="rounded border-gray-300 dark:border-gray-600 text-[#067400] focus:ring-[#067400]"
                      />
                      <span className="text-[10px] font-semibold text-gray-700 dark:text-gray-300">{sc.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setShowCreateKeyModal(false)}
                  className="rounded-xl text-xs font-semibold text-gray-500"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  className="bg-[#067400] hover:bg-[#055c00] text-white rounded-xl text-xs font-bold px-4 py-2"
                >
                  Generate Token
                </Button>
              </div>
            </form>
      </EnterpriseModal>

      {/* Modal: Add Global Webhook Endpoint */}
            <EnterpriseModal
        open={showCreateWhModal}
        onOpenChange={setShowCreateWhModal}
        title="Add Webhook Endpoint"
        contentClassName="max-w-md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowCreateWhModal(false)}>Cancel</Button>
            <Button onClick={handleCreateWebhook} className="bg-[#067400] text-white hover:bg-[#055c00] rounded-xl text-xs font-bold px-4 py-2">Add Webhook</Button>
          </>
        }
      >
        <form onSubmit={handleCreateWebhook} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="font-bold text-gray-700 dark:text-gray-300">Endpoint Friendly Name</label>
                <input
                  type="text"
                  placeholder="e.g., Production Event Webhook"
                  value={newWhName}
                  onChange={(e) => setNewWhName(e.target.value)}
                  className="w-full text-sm border border-gray-200 dark:border-gray-700 p-2.5 rounded-xl bg-gray-50 dark:bg-gray-800/50 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-gray-700 dark:text-gray-300">Payload Destination URL</label>
                <input
                  type="url"
                  required
                  placeholder="https://yourdomain.com/webhooks/incoming"
                  value={newWhUrl}
                  onChange={(e) => setNewWhUrl(e.target.value)}
                  className="w-full text-sm border border-gray-200 dark:border-gray-700 p-2.5 rounded-xl bg-gray-50 dark:bg-gray-800/50 focus:outline-none"
                />
              </div>

              <div className="space-y-2 pt-2 border-t border-gray-100">
                <label className="font-bold text-gray-700 dark:text-gray-300 block">Select Subscribed Events</label>
                <div className="grid grid-cols-1 gap-2 max-h-40 overflow-y-auto border border-gray-100 p-2 rounded-xl bg-gray-50 dark:bg-gray-800/50">
                  {WEBHOOK_EVENTS.map(ev => (
                    <label key={ev.id} className="flex items-center gap-1.5 p-1 hover:bg-gray-100 dark:bg-gray-800 rounded-lg cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newWhEvents.includes(ev.id)}
                        onChange={() => {
                          if (newWhEvents.includes(ev.id)) {
                            setNewWhEvents(prev => prev.filter(x => x !== ev.id));
                          } else {
                            setNewWhEvents(prev => [...prev, ev.id]);
                          }
                        }}
                        className="rounded border-gray-300 dark:border-gray-600 text-[#067400] focus:ring-[#067400]"
                      />
                      <div>
                        <span className="text-[10px] font-bold text-gray-800 dark:text-gray-200">{ev.name}</span>
                        <p className="text-[8px] text-gray-400">{ev.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setShowCreateWhModal(false)}
                  className="rounded-xl text-xs font-semibold text-gray-500"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  className="bg-[#067400] hover:bg-[#055c00] text-white rounded-xl text-xs font-bold px-4 py-2"
                >
                  Add Webhook Endpoint
                </Button>
              </div>
            </form>
      </EnterpriseModal>

    </div>
  );
}
