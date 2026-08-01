import React, { useState } from "react";
import {
  useParams,
  Routes,
  Route,
  useNavigate,
  Navigate,
} from "react-router-dom";
import { useClient } from "../../contexts/ClientContext";
import {
  Building2,
  Globe,
  MapPin,
  Users,
  Calendar,
  ArrowLeft,
  Settings,
  ExternalLink,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { cn } from "../../lib/utils";
import { ClientDashboard } from "./ClientDashboard";
import { ClientContacts } from "./ClientContacts";
import { ClientDeliverables } from "./ClientDeliverables";

export function ClientProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { clients } = useClient();
  const client = clients.find((c) => c.id === id);

  const [activeTab, setActiveTab] = useState("dashboard");

  if (!client) {
    return (
      <div className="p-8 text-center text-gray-500">Client not found</div>
    );
  }

  const tabs = [
    { id: "dashboard", label: "Dashboard", path: "" },
    { id: "contacts", label: "Contacts", path: "contacts" },
    { id: "deliverables", label: "Deliverables", path: "deliverables" },
  ];

  return (
    <div className="flex-1 flex flex-col h-full bg-white dark:bg-gray-900">
      {/* Header Profile Section */}
      <div className="px-8 pt-6 pb-0 border-b border-gray-200 dark:border-gray-700">
        <button
          onClick={() => navigate("/clients")}
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 dark:text-gray-50 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Clients
        </button>

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-8">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center border border-gray-200 dark:border-gray-700 text-3xl font-bold text-gray-600 dark:text-gray-400 shadow-sm">
              {client.logoUrl ? (
                <img
                  src={client.logoUrl || undefined}
                  alt={client.name}
                  className="w-full h-full object-cover rounded-2xl"
                />
              ) : (
                client.name.charAt(0)
              )}
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-50">
                  {client.name}
                </h1>
                <span
                  className={cn(
                    "text-xs font-medium px-2.5 py-1 rounded-md border",
                    client.status === "ACTIVE"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : client.status === "PROSPECTIVE"
                        ? "bg-blue-50 text-blue-700 border-blue-200"
                        : "bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700",
                  )}
                >
                  {client.status.charAt(0) +
                    client.status.slice(1).toLowerCase()}
                </span>
              </div>
              <p className="text-sm text-gray-500 mt-1 max-w-xl line-clamp-2">
                {client.description}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <Button
              variant="outline"
              className="gap-2 w-full md:w-auto"
              onClick={() => navigate(`/portal/${client.id}`)}
            >
              <ExternalLink className="w-4 h-4" /> Client Portal
            </Button>
            <Button variant="outline" size="icon" className="shrink-0">
              <Settings className="w-4 h-4 text-gray-600 dark:text-gray-400" />
            </Button>
          </div>
        </div>

        {/* Quick Meta Info */}
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 mb-8 text-sm text-gray-600 dark:text-gray-400">
          {client.website && (
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-gray-400" />
              <a
                href={client.website}
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#067400] transition-colors"
              >
                {client.website.replace(/^https?:\/\//, "")}
              </a>
            </div>
          )}
          {client.officeAddress && (
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-gray-400" />
              {client.officeAddress}
            </div>
          )}
          {client.industry && (
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-gray-400" />
              {client.industry}
            </div>
          )}
          {client.companySize && (
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-gray-400" />
              {client.companySize} employees
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="flex space-x-6">
          {tabs.map((tab) => {
            const isActive =
              window.location.pathname.endsWith(tab.path) ||
              (tab.id === "dashboard" &&
                window.location.pathname.endsWith(client.id));
            return (
              <button
                key={tab.id}
                onClick={() => navigate(tab.path)}
                className={cn(
                  "pb-4 text-sm font-medium border-b-2 transition-colors",
                  isActive
                    ? "border-[#067400] text-[#067400]"
                    : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:border-gray-600",
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 overflow-auto bg-gray-50 dark:bg-gray-800/30">
        <Routes>
          <Route index element={<ClientDashboard client={client} />} />
          <Route
            path="contacts"
            element={<ClientContacts clientId={client.id} />}
          />
          <Route
            path="deliverables"
            element={<ClientDeliverables clientId={client.id} />}
          />
          <Route path="*" element={<Navigate to="" replace />} />
        </Routes>
      </div>
    </div>
  );
}
