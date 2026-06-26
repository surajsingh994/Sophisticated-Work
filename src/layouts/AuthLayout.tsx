import React from "react";
import { Outlet, Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { Grid } from "lucide-react";

export function AuthLayout() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex font-sans text-gray-900 selection:bg-primary-100 selection:text-primary-900">
      <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-20 xl:px-24">
        <div className="mx-auto w-full max-w-sm lg:w-96">
          <div className="flex items-center mb-8">
            <img
              src="https://sm-agency.in/Sophisticated_Logo.png"
              alt="Sophisticated"
              className="h-7 md:h-8 lg:h-9 w-auto object-contain"
              onError={(e) => {
                (e.target as HTMLImageElement).src =
                  "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCI+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0iI2YxZjVmOSIvPjwvc3ZnPg==";
              }}
            />
          </div>

          <Outlet />
        </div>
      </div>

      {/* Decorative Right Side */}
      <div className="hidden lg:block relative w-0 flex-1 bg-gray-900">
        <div className="absolute inset-0 flex items-center justify-center p-12">
          <div className="max-w-md space-y-6 text-white">
            <h2 className="text-4xl font-bold tracking-tight">
              The Intelligent Project Operating System.
            </h2>
            <p className="text-lg text-gray-400">
              Manage projects, teams, tasks, and everything in between with
              a beautiful, fast, and premium workspace.
            </p>
            <div className="pt-8">
              <div className="flex -space-x-3">
                <div className="w-10 h-10 rounded-full border-2 border-gray-900 bg-gray-200"></div>
                <div className="w-10 h-10 rounded-full border-2 border-gray-900 bg-primary-500 flex items-center justify-center text-white text-xs font-bold">
                  JD
                </div>
                <div className="w-10 h-10 rounded-full border-2 border-gray-900 bg-blue-100"></div>
                <div className="w-10 h-10 rounded-full border-2 border-gray-900 bg-white flex items-center justify-center text-gray-900 text-[10px] font-bold">
                  10k+
                </div>
              </div>
              <p className="mt-4 text-sm text-gray-500 font-medium">
                Join over 10,000 forward-thinking teams
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
