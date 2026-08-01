import React from "react";
import { useAI } from "../../contexts/AIContext";
import {
  Search,
  Sparkles,
  FileText,
  ShieldAlert,
  BarChart,
} from "lucide-react";
import { Button } from "../../components/ui/button";

export function AITemplates() {
  const { templates } = useAI();

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case "FileText":
        return <FileText className="w-6 h-6 text-emerald-500" />;
      case "ShieldAlert":
        return <ShieldAlert className="w-6 h-6 text-red-500" />;
      case "BarChart":
        return <BarChart className="w-6 h-6 text-blue-500" />;
      default:
        return <Sparkles className="w-6 h-6 text-primary-500" />;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-gray-50">AI Templates</h2>
          <p className="text-sm text-gray-500 mt-1">
            Pre-built workflows to automate complex tasks.
          </p>
        </div>
        <div className="relative w-full sm:w-auto">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search templates..."
            className="pl-9 pr-4 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 w-full sm:w-72 bg-white dark:bg-gray-900"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {templates.map((template) => (
          <div
            key={template.id}
            className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-all group flex flex-col h-full cursor-pointer"
          >
            <div className="w-12 h-12 rounded-xl bg-gray-50 dark:bg-gray-800 flex items-center justify-center mb-4 border border-gray-100 group-hover:scale-110 transition-transform">
              {getIcon(template.icon)}
            </div>
            <h3 className="text-base font-bold text-gray-900 dark:text-gray-50 mb-2">
              {template.title}
            </h3>
            <p className="text-sm text-gray-500 mb-6 flex-1 leading-relaxed">
              {template.description}
            </p>
            <div className="flex items-center justify-between mt-auto">
              <span className="text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 px-2 py-1 rounded">
                {template.category}
              </span>
              <Button
                variant="ghost"
                size="sm"
                className="text-primary-600 hover:bg-primary-50"
              >
                Launch <Sparkles className="w-3.5 h-3.5 ml-1.5" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
