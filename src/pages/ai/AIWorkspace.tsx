import React from "react";
import {
  Routes,
  Route,
  NavLink,
  Navigate,
  useLocation,
} from "react-router-dom";
import { cn } from "../../lib/utils";
import {
  Bot,
  MessageSquare,
  ListTodo,
  Settings,
  Search,
  History,
  LayoutTemplate,
  Star,
  FileText,
} from "lucide-react";
import { AIHome } from "./AIHome";
import { AIChat } from "./AIChat";
import { AIPrompts } from "./AIPrompts";
import { AITemplates } from "./AITemplates";
import { AIHistory } from "./AIHistory";
import { AISettings } from "./AISettings";
import { AIReports } from "./AIReports";
import { useAI } from "../../contexts/AIContext";

const tabs = [
  { id: "home", label: "AI Home", path: "/ai/home", icon: Bot },
  { id: "chat", label: "AI Chat", path: "/ai/chat", icon: MessageSquare },
  { id: "prompts", label: "Prompts", path: "/ai/prompts", icon: ListTodo },
  { id: "reports", label: "Reports", path: "/ai/reports", icon: FileText },
  {
    id: "templates",
    label: "Templates",
    path: "/ai/templates",
    icon: LayoutTemplate,
  },
  { id: "history", label: "History", path: "/ai/history", icon: History },
  { id: "settings", label: "Settings", path: "/ai/settings", icon: Settings },
];

export function AIWorkspace() {
  const location = useLocation();

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-900 animate-in fade-in duration-300">
      <div className="flex-none px-6 pt-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-50 flex items-center gap-3">
              <div className="p-2 bg-primary-50 rounded-lg text-primary-600">
                <Bot className="w-6 h-6" />
              </div>
              Enterprise AI Workspace
            </h1>
            <p className="text-gray-500 mt-1">
              Your intelligent companion for project management and productivity.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search AI workspace..."
                className="pl-9 pr-4 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent w-64 bg-gray-50 dark:bg-gray-800"
              />
            </div>
          </div>
        </div>

        <nav className="flex space-x-1">
          {tabs.map((tab) => (
            <NavLink
              key={tab.id}
              to={tab.path}
              className={({ isActive }) =>
                cn(
                  "px-4 py-2 text-sm font-medium border-b-2 transition-colors flex items-center gap-2",
                  isActive
                    ? "border-primary-600 text-primary-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:border-gray-600",
                )
              }
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="flex-1 overflow-auto bg-gray-50 dark:bg-gray-800">
        <div className="p-6 max-w-7xl mx-auto">
          <Routes>
            <Route path="home" element={<AIHome />} />
            <Route path="chat" element={<AIChat />} />
            <Route path="prompts" element={<AIPrompts />} />
            <Route path="reports" element={<AIReports />} />
            <Route path="templates" element={<AITemplates />} />
            <Route path="history" element={<AIHistory />} />
            <Route path="settings" element={<AISettings />} />
            <Route path="" element={<Navigate to="home" replace />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}
