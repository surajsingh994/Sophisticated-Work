import React, { useState } from "react";
import {
  LayoutDashboard,
  CheckSquare,
  Clock,
  Target,
  StickyNote,
  Play,
  Search,
  Filter,
  Plus,
} from "lucide-react";
import { cn } from "../../lib/utils";
import { Button } from "../../components/ui/button";
import { PersonalDashboard } from "./PersonalDashboard";
import { MyTasks } from "./MyTasks";
import { DailyPlanner } from "./DailyPlanner";
import { FocusMode } from "./FocusMode";
import { Goals } from "./Goals";
import { PersonalNotes } from "./PersonalNotes";
import { ProductivityInsights } from "./ProductivityInsights";

type TabView =
  | "dashboard"
  | "tasks"
  | "planner"
  | "focus"
  | "goals"
  | "notes"
  | "insights";

export function MyWorkspace() {
  const [activeTab, setActiveTab] = useState<TabView>("dashboard");
  const [searchQuery, setSearchQuery] = useState("");

  const tabs: { id: TabView; label: string; icon: any }[] = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "tasks", label: "My Tasks", icon: CheckSquare },
    { id: "planner", label: "Daily Planner", icon: Clock },
    { id: "focus", label: "Focus Mode", icon: Play },
    { id: "goals", label: "Goals", icon: Target },
    { id: "notes", label: "Notes", icon: StickyNote },
    { id: "insights", label: "Insights", icon: null }, // Or bar chart
  ];

  return (
    <div className="flex flex-col h-full bg-white animate-in fade-in duration-300">
      <div className="flex-none px-6 py-6 border-b border-gray-200">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">
              My Workspace
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Organize your work, prioritize tasks, and manage your time.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button className="bg-primary-600 hover:bg-primary-700 text-white gap-2">
              <Plus className="w-4 h-4" /> New Task
            </Button>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6 overflow-x-auto no-scrollbar">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "pb-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap flex items-center gap-2",
                  activeTab === tab.id
                    ? "border-primary-500 text-primary-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300",
                )}
              >
                {tab.icon && <tab.icon className="w-4 h-4" />}
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 mb-2 ml-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search my work..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-64 pl-9 pr-4 py-1.5 text-sm rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              className="h-[34px] px-3 text-gray-600"
            >
              <Filter className="w-4 h-4 mr-2" /> Filter
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto bg-gray-50/50 p-6">
        {activeTab === "dashboard" && <PersonalDashboard />}
        {activeTab === "tasks" && <MyTasks searchQuery={searchQuery} />}
        {activeTab === "planner" && <DailyPlanner />}
        {activeTab === "focus" && <FocusMode />}
        {activeTab === "goals" && <Goals searchQuery={searchQuery} />}
        {activeTab === "notes" && <PersonalNotes searchQuery={searchQuery} />}
        {activeTab === "insights" && <ProductivityInsights />}
      </div>
    </div>
  );
}
