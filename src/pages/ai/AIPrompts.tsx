import React, { useState } from "react";
import { Search, Plus, Star, Folder, MoreVertical, Copy } from "lucide-react";
import { Button } from "../../components/ui/button";
import { useAI } from "../../contexts/AIContext";
import { cn } from "../../lib/utils";

export function AIPrompts() {
  const { prompts } = useAI();
  const [filter, setFilter] = useState("all");

  const categories = [
    "All",
    "Summaries",
    "Project Management",
    "Writing",
    "Ideation",
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-gray-50">Prompt Library</h2>
          <p className="text-sm text-gray-500 mt-1">
            Reusable templates for your most common AI requests.
          </p>
        </div>
        <Button className="bg-primary-600 hover:bg-primary-700 text-white gap-2">
          <Plus className="w-4 h-4" /> New Prompt
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        <div className="flex space-x-2 overflow-x-auto pb-2 sm:pb-0 hide-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat.toLowerCase())}
              className={cn(
                "px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors",
                filter === cat.toLowerCase() ||
                  (filter === "all" && cat === "All")
                  ? "bg-gray-900 text-white"
                  : "bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:bg-gray-800",
              )}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search prompts..."
            className="pl-9 pr-4 py-1.5 text-sm border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 w-full sm:w-64"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {prompts.map((prompt) => (
          <div
            key={prompt.id}
            className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow group flex flex-col h-full"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2 text-xs font-medium text-gray-500 bg-gray-100 dark:bg-gray-800 px-2.5 py-1 rounded-md">
                <Folder className="w-3.5 h-3.5" />
                {prompt.category}
              </div>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-gray-400 hover:text-amber-500"
                >
                  <Star
                    className={cn(
                      "w-4 h-4",
                      prompt.isFavorite && "fill-amber-400 text-amber-500",
                    )}
                  />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-gray-400"
                >
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <h3 className="font-semibold text-gray-900 dark:text-gray-50 mb-2">{prompt.title}</h3>
            <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg text-sm text-gray-600 dark:text-gray-400 font-mono mb-4 flex-1 break-words relative group/copy">
              {prompt.content}
              <Button
                variant="secondary"
                size="icon"
                className="absolute top-2 right-2 h-6 w-6 opacity-0 group-hover/copy:opacity-100 bg-white dark:bg-gray-900 shadow-sm transition-opacity"
              >
                <Copy className="w-3 h-3 text-gray-500" />
              </Button>
            </div>

            <Button
              variant="outline"
              className="w-full bg-white dark:bg-gray-900 text-primary-600 hover:bg-primary-50 border-primary-100"
            >
              Use Prompt
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
