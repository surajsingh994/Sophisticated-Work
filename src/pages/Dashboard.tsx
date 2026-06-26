import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Plus, CheckCircle2, Clock, Pin, MoreHorizontal } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useWorkspace } from "../contexts/WorkspaceContext";

import { useNavigate } from "react-router-dom";

export function Dashboard() {
  const { user } = useAuth();
  const { currentWorkspace } = useWorkspace();
  const navigate = useNavigate();

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-20 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 mb-1">
            {greeting()}, {user?.name?.split(" ")[0]}
          </h1>
          <p className="text-gray-500 text-sm">
            Here's what's happening in {currentWorkspace?.name}.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button onClick={() => navigate("/projects")} className="shadow-sm">
            <Plus className="w-4 h-4 mr-2" />
            New Project
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-8 space-y-6">
          <section>
            <h2 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-primary-500" />
              Getting Started
            </h2>
            <Card className="bg-gradient-to-br from-primary-500 to-primary-700 text-white border-0 shadow-md">
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                  <div>
                    <div className="mb-4">
                      <img
                        src="https://sm-agency.in/Sophisticated_Logo.png"
                        alt="Sophisticated"
                        className="h-8 w-auto object-contain bg-white/90 p-1 rounded-md"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCI+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0iI2YxZjVmOSIvPjwvc3ZnPg==";
                        }}
                      />
                    </div>
                    <h3 className="text-xl font-bold mb-2 text-white">
                      Welcome
                    </h3>
                    <p className="text-primary-100 text-sm max-w-lg leading-relaxed">
                      Your new command center for managing projects, tasks, and
                      teams. Let's get your workspace set up for success.
                    </p>
                  </div>
                  <div className="shrink-0 bg-white/10 rounded-lg p-4 w-full md:w-auto text-sm">
                    <div className="flex items-center gap-3 mb-2 opacity-100">
                      <CheckCircle2 className="w-4 h-4 fill-white text-primary-600" />
                      <span>Create workspace</span>
                    </div>
                    <div className="flex items-center gap-3 mb-2 opacity-70">
                      <div className="w-4 h-4 rounded-full border-2 border-primary-200" />
                      <span>Invite team members</span>
                    </div>
                    <div className="flex items-center gap-3 opacity-70">
                      <div className="w-4 h-4 rounded-full border-2 border-primary-200" />
                      <span>Create first project</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <section>
            <h2 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Pin className="w-4 h-4 text-gray-500" />
              Pinned Projects
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="group relative bg-white border border-dashed border-gray-200 rounded-xl p-6 flex flex-col items-center justify-center text-center hover:border-solid hover:border-gray-300 hover:shadow-sm transition-all cursor-pointer h-32"
                >
                  <Plus className="w-6 h-6 text-gray-400 group-hover:text-primary-500 transition-colors mb-2" />
                  <span className="text-sm font-medium text-gray-500 group-hover:text-gray-900">
                    Pin a project
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="md:col-span-4 space-y-6">
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-gray-900">My Tasks</h2>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 text-xs text-gray-500"
                onClick={() => navigate("/tasks")}
              >
                View All
              </Button>
            </div>
            <Card className="shadow-sm">
              <CardContent className="p-0">
                <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                  <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mb-3">
                    <CheckSquare className="w-5 h-5 text-gray-400" />
                  </div>
                  <h3 className="text-sm font-semibold text-gray-900">
                    You're all caught up!
                  </h3>
                  <p className="text-xs text-gray-500 mt-1 mb-4">
                    No tasks due soon.
                  </p>
                  <Button variant="outline" size="sm" className="shadow-sm" onClick={() => navigate("/tasks")}>
                    Go to My Tasks
                  </Button>
                </div>
              </CardContent>
            </Card>
          </section>
        </div>
      </div>
    </div>
  );
}

// Temporary inline check square icon to avoid adding another import
function CheckSquare(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="9 11 12 14 22 4" />
      <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
    </svg>
  );
}
