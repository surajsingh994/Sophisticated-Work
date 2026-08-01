import React from "react";
import { Bot, Shield, Database, Bell, Keyboard, Sparkles } from "lucide-react";
import { Button } from "../../components/ui/button";

export function AISettings() {
  return (
    <div className="space-y-6 animate-in fade-in duration-300 max-w-4xl">
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-50">AI Preferences</h2>
        <p className="text-sm text-gray-500 mt-1">
          Configure how the Enterprise AI Assistant interacts with your
          workspace.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="col-span-1 space-y-1">
          {[
            { id: "general", label: "General", icon: Bot },
            { id: "privacy", label: "Privacy & Data", icon: Shield },
            { id: "context", label: "Workspace Context", icon: Database },
            { id: "notifications", label: "Notifications", icon: Bell },
            { id: "shortcuts", label: "Shortcuts", icon: Keyboard },
          ].map((tab) => (
            <button
              key={tab.id}
              className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg ${tab.id === "general" ? "bg-primary-50 text-primary-700" : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:bg-gray-800"}`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="col-span-3 space-y-6">
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-50 mb-4 flex items-center gap-2">
              <Bot className="w-5 h-5 text-primary-500" /> Default AI Behavior
            </h3>

            <div className="space-y-6">
              <div>
                <label className="text-sm font-medium text-gray-900 dark:text-gray-50 block mb-1">
                  Tone & Persona
                </label>
                <select className="w-full text-sm border border-gray-300 dark:border-gray-600 rounded-lg p-2 focus:ring-2 focus:ring-primary-500">
                  <option>Professional & Direct (Default)</option>
                  <option>Friendly & Encouraging</option>
                  <option>Concise & Bulleted</option>
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  Adjust how the AI communicates with you.
                </p>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-900 dark:text-gray-50 block mb-1">
                  Suggested Actions
                </label>
                <div className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 mt-2">
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-50">
                      Show inline suggestions
                    </p>
                    <p className="text-xs text-gray-500">
                      AI will proactively suggest actions across the platform.
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      defaultChecked
                    />
                    <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white dark:bg-gray-900 after:border-gray-300 dark:border-gray-600 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary-600"></div>
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-50 mb-4 flex items-center gap-2">
              <Database className="w-5 h-5 text-primary-500" /> Data Context
            </h3>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-50">
                    Global Workspace Search
                  </p>
                  <p className="text-xs text-gray-500">
                    Allow AI to access non-private tasks and projects.
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    defaultChecked
                  />
                  <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white dark:bg-gray-900 after:border-gray-300 dark:border-gray-600 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary-600"></div>
                </label>
              </div>

              <div className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-50">
                    File Analysis
                  </p>
                  <p className="text-xs text-gray-500">
                    Allow AI to read and summarize uploaded documents.
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    defaultChecked
                  />
                  <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white dark:bg-gray-900 after:border-gray-300 dark:border-gray-600 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary-600"></div>
                </label>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <Button className="bg-primary-600 text-white">
                Save Preferences
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
