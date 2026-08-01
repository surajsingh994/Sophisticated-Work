import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useIntegration } from "../../contexts/IntegrationContext";
import {
  Search,
  Filter,
  Star,
  Zap,
  CheckCircle2,
  Download,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { cn } from "../../lib/utils";
import type { IntegrationCategory } from "../../types";

export function AppMarketplace() {
  const { integrations, connectedAccounts } = useIntegration();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<
    IntegrationCategory | "ALL"
  >("ALL");

  const categories: (IntegrationCategory | "ALL")[] = [
    "ALL",
    "Communication",
    "Productivity",
    "Product",
    "Storage",
    "Design",
    "Development",
    "Finance",
    "Automation",
    "AI",
  ];

  const filteredIntegrations = integrations.filter((int) => {
    const matchesSearch =
      int.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      int.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      activeCategory === "ALL" || int.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-gray-50">App Marketplace</h2>
          <p className="text-sm text-gray-500 mt-1">
            Discover and connect tools to your workspace.
          </p>
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search apps..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <Button variant="outline" className="gap-2">
            <Filter className="w-4 h-4" /> Filters
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-2 hide-scrollbar">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={cn(
              "px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors",
              activeCategory === cat
                ? "bg-gray-900 text-white"
                : "bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:bg-gray-800",
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredIntegrations.map((integration) => {
          const isConnected = connectedAccounts.some(
            (ca) => ca.integrationId === integration.id,
          );

          return (
            <div
              key={integration.id}
              onClick={() => navigate(`/integrations/app/${integration.id}`)}
              className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm hover:shadow-md transition-shadow cursor-pointer group flex flex-col h-full relative overflow-hidden"
            >
              {integration.isFeatured && (
                <div className="absolute top-0 right-0 bg-gradient-to-r from-amber-400 to-orange-500 text-white text-[10px] font-bold px-3 py-1 rounded-bl-lg flex items-center gap-1 shadow-sm">
                  <Star className="w-3 h-3 fill-white" /> FEATURED
                </div>
              )}

              <div className="flex items-start gap-4 mb-4">
                <div className="w-14 h-14 rounded-xl bg-gray-50 dark:bg-gray-800 flex items-center justify-center border border-gray-100 shrink-0 text-xl font-bold text-gray-700 dark:text-gray-300">
                  {integration.logoUrl ? (
                    <img
                      src={integration.logoUrl || undefined}
                      alt={integration.name}
                      className="w-full h-full object-cover rounded-xl"
                    />
                  ) : (
                    integration.name.charAt(0)
                  )}
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-gray-50 group-hover:text-[#067400] transition-colors">
                    {integration.name}
                  </h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs font-medium text-gray-500">
                      {integration.category}
                    </span>
                    {integration.isPopular && (
                      <>
                        <span className="text-gray-300">•</span>
                        <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded flex items-center gap-1">
                          <Zap className="w-3 h-3 fill-blue-600" /> POPULAR
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-6 flex-1">
                {integration.description}
              </p>

              <div className="flex items-center justify-between pt-4 border-t border-gray-100 mt-auto">
                {isConnected ? (
                  <div className="flex items-center gap-1.5 text-sm font-medium text-[#067400]">
                    <CheckCircle2 className="w-4 h-4" /> Connected
                  </div>
                ) : integration.isComingSoon ? (
                  <div className="flex items-center gap-1.5 text-sm font-medium text-gray-400">
                    Coming Soon
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5 text-sm font-medium text-gray-600 dark:text-gray-400 group-hover:text-gray-900 dark:text-gray-50">
                    <Download className="w-4 h-4" /> Install App
                  </div>
                )}

                <span className="text-xs text-gray-400">
                  by {integration.developer}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {filteredIntegrations.length === 0 && (
        <div className="text-center py-20 bg-white dark:bg-gray-900 rounded-xl border border-dashed border-gray-300 dark:border-gray-600">
          <div className="w-16 h-16 rounded-full bg-gray-50 dark:bg-gray-800 flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-50">
            No integrations found
          </h3>
          <p className="text-gray-500 mt-1 max-w-sm mx-auto">
            We couldn't find any integrations matching your search or category
            filter.
          </p>
        </div>
      )}
    </div>
  );
}
