import React from "react";
import { KnowledgeSpace } from "../../types";
import { Button } from "../ui/button";
import { Home, Star, Clock, Users, Pin, FileText, Archive, Trash2, Plus, LayoutGrid, Search, Book, Blocks } from "lucide-react";
import { cn } from "../../lib/utils";

interface Props {
  spaces: KnowledgeSpace[];
  activeSpaceId: string | null;
  onSelectSpace: (id: string | null) => void;
  onGoHome: () => void;
  onAddSpace: () => void;
  onSearchClick?: () => void;
}

export function KnowledgeNav({ spaces, activeSpaceId, onSelectSpace, onGoHome, onAddSpace, onSearchClick }: Props) {
  const navItems = [
    { id: "home", label: "Knowledge Hub", icon: Home, onClick: onGoHome },
    { id: "favorites", label: "Favorites", icon: Star },
    { id: "recent", label: "Recently Viewed", icon: Clock },
    { id: "shared", label: "Shared With Me", icon: Users },
    { id: "pinned", label: "Pinned", icon: Pin },
    { id: "drafts", label: "Drafts", icon: FileText },
    { id: "archived", label: "Archived", icon: Archive },
    { id: "trash", label: "Trash", icon: Trash2 },
  ];

  return (
    <div className="flex flex-col h-full py-4">
      <div className="px-4 mb-6">
        <Button variant="outline" className="w-full justify-start text-left bg-white dark:bg-gray-800 shadow-sm border-gray-200 dark:border-gray-700 h-10" onClick={onSearchClick}>
          <Search className="w-4 h-4 mr-2 text-gray-500" />
          <span className="text-gray-500 font-normal">Search knowledge...</span>
          <kbd className="ml-auto pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-1.5 font-mono text-[10px] font-medium text-gray-500">
            <span className="text-xs">⌘</span>K
          </kbd>
        </Button>
      </div>

      <div className="flex-1 px-3" style={{ overflowY: "auto" }}>
        <div className="space-y-1 mb-8">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={item.onClick}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2 text-sm rounded-md transition-colors",
                "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800/50 hover:text-gray-900 dark:hover:text-gray-100",
                item.id === "home" && !activeSpaceId && "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 font-medium"
              )}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </button>
          ))}
        </div>

        <div className="mb-8">
          <div className="flex items-center justify-between px-3 mb-2 group">
            <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Knowledge Spaces
            </h3>
            <Button variant="ghost" size="icon" className="w-5 h-5 opacity-0 group-hover:opacity-100 transition-opacity" onClick={onAddSpace}>
              <Plus className="w-3.5 h-3.5" />
            </Button>
          </div>
          <div className="space-y-1">
            {spaces.map((space) => (
              <button
                key={space.id}
                onClick={() => onSelectSpace(space.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2 text-sm rounded-md transition-colors",
                  "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800/50",
                  activeSpaceId === space.id && "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 font-medium"
                )}
              >
                <div className={cn("w-2 h-2 rounded-full")} style={{ backgroundColor: space.color || '#10b981' }} />
                <span className="truncate">{space.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1">
          <button className="w-full flex items-center gap-3 px-3 py-2 text-sm rounded-md transition-colors text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800/50">
            <LayoutGrid className="w-4 h-4" />
            Templates
          </button>
          <button className="w-full flex items-center gap-3 px-3 py-2 text-sm rounded-md transition-colors text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800/50">
            <Blocks className="w-4 h-4" />
            AI Generated
          </button>
        </div>
      </div>
    </div>
  );
}
