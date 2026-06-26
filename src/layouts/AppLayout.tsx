import React, { useState } from "react";
import { Outlet, Navigate } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { MobileNav } from "./MobileNav";
import { useAuth } from "../contexts/AuthContext";
import { CollaborationPanel } from "../components/collaboration/CollaborationPanel";
import { AISidebar } from "../components/ai/AISidebar";
import { OfflineIndicator } from "../components/OfflineIndicator";
import { PWAStatus } from "../components/PWAStatus";

export function AppLayout() {
  const { isAuthenticated, isLoading } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [rightPanelOpen, setRightPanelOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false); // To handle the /menu state later if needed

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-[100dvh] bg-gray-50 flex font-sans text-gray-900 overflow-hidden relative">
      <OfflineIndicator />
      <PWAStatus />

      {/* Desktop Sidebar */}
      <div className="hidden md:flex">
        <Sidebar
          collapsed={sidebarCollapsed}
          setCollapsed={setSidebarCollapsed}
        />
      </div>

      <div className="flex-1 flex flex-col min-w-0 h-[100dvh] overflow-hidden relative pb-16 md:pb-0">
        <Header
          rightPanelOpen={rightPanelOpen}
          setRightPanelOpen={setRightPanelOpen}
        />

        <div className="flex-1 flex min-h-0 overflow-hidden relative">
          <main className="flex-1 overflow-y-auto overflow-x-hidden p-4 md:p-8 outline-none pb-safe">
            <React.Suspense
              fallback={
                <div className="w-full h-full flex items-center justify-center">
                  <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin"></div>
                </div>
              }
            >
              <Outlet />
            </React.Suspense>
          </main>

          {/* Right Utility Panel - Hidden on small screens by default */}
          {rightPanelOpen && (
            <div className="hidden md:block">
              <CollaborationPanel onClose={() => setRightPanelOpen(false)} />
            </div>
          )}

          {/* AI Global Sidebar */}
          <AISidebar />
        </div>
      </div>

      <MobileNav />
    </div>
  );
}
