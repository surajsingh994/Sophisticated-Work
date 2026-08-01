import React, { useState } from "react";
import type { Project } from "../../types";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "../../components/ui/card";
import { LayoutDashboard, Plus, Filter, Save } from "lucide-react";
import { Button } from "../../components/ui/button";

interface ProjectCustomViewsProps {
  project: Project;
}

export function ProjectCustomViews({ project }: ProjectCustomViewsProps) {
  const [views, setViews] = useState([
    { id: "1", name: "High Priority Board", type: "Board", filter: "Priority: High" },
    { id: "2", name: "Upcoming Deadlines", type: "List", filter: "Due: Next 7 days" }
  ]);

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500 pb-20">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <LayoutDashboard className="w-5 h-5 text-gray-400" />
          <h2 className="text-xl font-bold text-gray-900 dark:text-gray-50">Custom Views</h2>
        </div>
        <Button className="gap-2">
          <Plus className="w-4 h-4" /> Create View
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {views.map((view) => (
          <Card key={view.id}>
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start">
                <CardTitle className="text-lg">{view.name}</CardTitle>
                <div className="px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 text-xs rounded-md font-medium">
                  {view.type}
                </div>
              </div>
              <CardDescription>Saved filter configuration</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <Filter className="w-4 h-4" />
                <span>{view.filter}</span>
              </div>
              <div className="mt-4 flex gap-2">
                <Button variant="outline" size="sm" className="w-full">Open View</Button>
                <Button variant="outline" size="sm" className="w-full text-danger border-danger/20 hover:bg-danger-50">Delete</Button>
              </div>
            </CardContent>
          </Card>
        ))}
        
        <Card className="border-dashed flex flex-col items-center justify-center p-8 text-center text-gray-500 hover:bg-gray-50 dark:bg-gray-800 hover:text-gray-900 dark:text-gray-50 transition-colors cursor-pointer" onClick={() => import("sonner").then(({ toast }) => toast.info("Coming soon!"))}>
          <Save className="w-8 h-8 mb-4 text-gray-300" />
          <h3 className="font-medium text-gray-900 dark:text-gray-50 mb-1">Save current view</h3>
          <p className="text-sm">Save your current filters, sorting, and view type to access it quickly later.</p>
        </Card>
      </div>
    </div>
  );
}
