import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useIntegration } from "../../contexts/IntegrationContext";
import {
  ArrowLeft,
  CheckCircle2,
  ShieldAlert,
  Globe,
  Clock,
  Server,
  BookOpen,
  Download,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { cn } from "../../lib/utils";

export function IntegrationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { integrations, connectedAccounts, connectIntegration } =
    useIntegration();
  const [isConnecting, setIsConnecting] = useState(false);

  const integration = integrations.find((i) => i.id === id);
  const connectedAccount = connectedAccounts.find(
    (ca) => ca.integrationId === id,
  );

  if (!integration) {
    return (
      <div className="p-8 text-center text-gray-500">Integration not found</div>
    );
  }

  const handleConnect = () => {
    setIsConnecting(true);
    setTimeout(() => {
      connectIntegration(integration.id);
      setIsConnecting(false);
    }, 1500);
  };

  return (
    <div className="flex-1 overflow-auto bg-gray-50 dark:bg-gray-800/50">
      <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-5xl mx-auto px-8 py-8">
          <button
            onClick={() => navigate("/integrations")}
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 dark:text-gray-50 mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Marketplace
          </button>

          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-6">
              <div className="w-24 h-24 rounded-2xl bg-gray-50 dark:bg-gray-800 border border-gray-100 flex items-center justify-center shadow-sm text-3xl font-bold text-gray-700 dark:text-gray-300">
                {integration.logoUrl ? (
                  <img
                    src={integration.logoUrl || undefined}
                    alt={integration.name}
                    className="w-full h-full object-cover rounded-2xl"
                  />
                ) : (
                  integration.name.charAt(0)
                )}
              </div>
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-50">
                    {integration.name}
                  </h1>
                  <span className="bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 text-xs font-semibold px-2 py-1 rounded">
                    {integration.category}
                  </span>
                </div>
                <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl">
                  {integration.description}
                </p>
                <div className="flex items-center gap-4 mt-3 text-sm text-gray-500">
                  <span>
                    By{" "}
                    <span className="font-medium text-gray-900 dark:text-gray-50">
                      {integration.developer}
                    </span>
                  </span>
                  <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                  <span>Version {integration.version}</span>
                </div>
              </div>
            </div>

            <div className="w-full md:w-auto">
              {connectedAccount ? (
                <Button className="w-full md:w-auto bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:bg-gray-800 gap-2">
                  <Settings className="w-4 h-4" /> Manage Connection
                </Button>
              ) : integration.isComingSoon ? (
                <Button
                  disabled
                  className="w-full md:w-auto bg-gray-100 dark:bg-gray-800 text-gray-400"
                >
                  Coming Soon
                </Button>
              ) : (
                <Button
                  className="w-full md:w-auto bg-[#067400] hover:bg-[#055c00] text-white gap-2"
                  onClick={handleConnect}
                  disabled={isConnecting}
                >
                  {isConnecting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                      Connecting...
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" /> Install Integration
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-8 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white dark:bg-gray-900 p-8 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900 dark:text-gray-50 mb-4">Overview</h2>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6">
              Connect {integration.name} to Sophisticated Product to
              streamline your workflows and keep your team in sync. This
              integration allows you to leverage the power of {integration.name}{" "}
              directly within your projects and tasks.
            </p>
            <h3 className="font-semibold text-gray-900 dark:text-gray-50 mb-3">Key Features</h3>
            <ul className="space-y-2">
              {integration.features.map((feature, i) => (
                <li key={i} className="flex items-start gap-2 text-gray-600 dark:text-gray-400">
                  <CheckCircle2 className="w-5 h-5 text-[#067400] shrink-0 mt-0.5" />
                  <span>{feature}</span>
                </li>
              ))}
              <li className="flex items-start gap-2 text-gray-600 dark:text-gray-400">
                <CheckCircle2 className="w-5 h-5 text-[#067400] shrink-0 mt-0.5" />
                <span>Seamless authentication and secure connection</span>
              </li>
            </ul>
          </div>

          <div className="bg-white dark:bg-gray-900 p-8 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900 dark:text-gray-50 mb-4">
              Screenshots
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="aspect-video bg-gray-100 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 flex items-center justify-center text-gray-400">
                UI Preview 1
              </div>
              <div className="aspect-video bg-gray-100 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 flex items-center justify-center text-gray-400">
                UI Preview 2
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
            <h3 className="font-semibold text-gray-900 dark:text-gray-50 mb-4 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-gray-400" /> Permissions
              Required
            </h3>
            {integration.permissionsRequired.length > 0 ? (
              <ul className="space-y-3">
                {integration.permissionsRequired.map((perm, i) => (
                  <li key={i} className="text-sm flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-gray-300 shrink-0 mt-1.5" />
                    <span className="text-gray-600 dark:text-gray-400 font-mono text-xs mt-0.5">
                      {perm}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-gray-500">
                No special permissions required.
              </p>
            )}
          </div>

          <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
            <h3 className="font-semibold text-gray-900 dark:text-gray-50 mb-4">Resources</h3>
            <div className="space-y-3">
              <a
                href="#"
                className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400 hover:text-[#067400] group"
              >
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-gray-400 group-hover:text-[#067400]" />{" "}
                  Documentation
                </div>
                <Globe className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
              </a>
              <a
                href="#"
                className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400 hover:text-[#067400] group"
              >
                <div className="flex items-center gap-2">
                  <Server className="w-4 h-4 text-gray-400 group-hover:text-[#067400]" />{" "}
                  API Status
                </div>
                <Globe className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Temporary inline import for missing icon
import { Settings } from "lucide-react";
