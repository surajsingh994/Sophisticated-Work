import React, { useState } from "react";
import { Outlet, Navigate, useLocation } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { MobileNav } from "./MobileNav";
import { useAuth } from "../contexts/AuthContext";
import { usePreferences } from "../contexts/PreferenceContext";
import { useWorkspace } from "../contexts/WorkspaceContext";
import { CollaborationPanel } from "../components/collaboration/CollaborationPanel";
import { AISidebar } from "../components/ai/AISidebar";
import { ProductTour } from "../components/growth/ProductTour";
import { AnnouncementCenter, AnnouncementFloat } from "../components/growth/AnnouncementCenter";
import { OfflineIndicator } from "../components/OfflineIndicator";
import { PWAStatus } from "../components/PWAStatus";
import { Button } from "../components/ui/button";
import { sendEmailVerification } from "firebase/auth";
import { auth } from "../lib/firebase";
import { toast } from "sonner";
import { AlertCircle } from "lucide-react";

import { UploadManager } from "../pages/files/UploadManager";
export function AppLayout() {
  const location = useLocation();
  const isProjectDetails = location.pathname.startsWith("/projects");
  const { user, isAuthenticated, isLoading: authLoading, isEmailVerified, error: authError, retryAuth } = useAuth();
  const { preferences } = usePreferences();
  const { isLoading: workspaceLoading, error: workspaceError, retryWorkspaces } = useWorkspace();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(preferences.sidebarBehavior === "collapsed" || preferences.sidebarBehavior === "hover");

  React.useEffect(() => {
    if (preferences.sidebarBehavior) {
      setSidebarCollapsed(preferences.sidebarBehavior === "collapsed" || preferences.sidebarBehavior === "hover");
    }
  }, [preferences.sidebarBehavior]);
  const [rightPanelOpen, setRightPanelOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false); // To handle the /menu state later if needed
  const [sendingVerification, setSendingVerification] = useState(false);

  const handleResendVerification = async () => {
    if (!auth.currentUser) return;
    setSendingVerification(true);
    try {
      await sendEmailVerification(auth.currentUser);
      toast.success("Verification email sent! Please check your inbox.");
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/too-many-requests') {
        toast.error("Too many requests. Please try again later.");
      } else {
        toast.error("Failed to send verification email.");
      }
    } finally {
      setSendingVerification(false);
    }
  };

  if (authError) {
    return (
      <div className="min-h-[100dvh] flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-800 p-4 text-center">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center text-red-600 mb-4">
          <AlertCircle size={32} />
        </div>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-50 mb-2">Authentication Issue</h2>
        <p className="text-gray-500 mb-6 max-w-md">
          {authError.message || "We're having trouble connecting to the server. Please check your internet connection."}
        </p>
        <Button onClick={retryAuth} className="bg-primary-600 hover:bg-primary-700 text-white">
          Try Again
        </Button>
      </div>
    );
  }

  if (authLoading) {
    return (
      <div className="min-h-[100dvh] flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-800">
        <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin mb-4"></div>
        <p className="text-sm font-medium text-gray-500">Authenticating...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user && (user as any).requiresPasswordChange) {
    return <Navigate to="/force-password-change" replace />;
  }

  if (user && user.onboardingCompleted === false) {
    return <Navigate to="/onboarding" replace />;
  }

  return (
    <div className="min-h-[100dvh] bg-gray-50 dark:bg-gray-800 flex flex-col font-sans text-gray-900 dark:text-gray-50 overflow-hidden relative">
      <AnnouncementCenter />
      <div className="flex flex-1 overflow-hidden relative">
        <ProductTour />
        <AnnouncementFloat />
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
        {!isEmailVerified && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4 text-sm text-amber-900 shrink-0">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Please verify your email address to access all features.</span>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="h-7 text-xs bg-white dark:bg-gray-900 border-amber-200 hover:bg-amber-100 hover:text-amber-900"
              onClick={handleResendVerification}
              disabled={sendingVerification}
            >
              {sendingVerification ? "Sending..." : "Resend Email"}
            </Button>
          </div>
        )}
        <Header
          rightPanelOpen={rightPanelOpen}
          setRightPanelOpen={setRightPanelOpen}
        />

        <div className="flex-1 flex min-h-0 overflow-hidden relative">
          <main className={`flex-1 overflow-y-auto overflow-x-hidden outline-none pb-safe ${isProjectDetails ? "" : "p-4 md:p-8"}`}>
            {workspaceError ? (
              <div className="w-full h-full flex flex-col items-center justify-center text-center">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center text-red-600 mb-4">
                  <AlertCircle size={24} />
                </div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-50 mb-2">Unable to load workspace.</h3>
                <p className="text-gray-500 mb-4 max-w-sm">
                  {workspaceError.message || "Failed to load workspace data."}
                </p>
                <Button onClick={retryWorkspaces} variant="outline">
                  Retry
                </Button>
              </div>
            ) : workspaceLoading ? (
              <div className="w-full h-full flex flex-col items-center justify-center">
                <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin mb-4"></div>
                <p className="text-sm text-gray-500 font-medium">Loading workspace...</p>
              </div>
            ) : (
              <React.Suspense
                fallback={
                  <div className="w-full h-full flex items-center justify-center">
                    <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin"></div>
                  </div>
                }
              >
                <Outlet />
              </React.Suspense>
            )}
          </main>

          {/* Right Utility Panel - Hidden on small screens by default */}
          {rightPanelOpen && (
            <div className="hidden md:block">
              <CollaborationPanel onClose={() => setRightPanelOpen(false)} />
            </div>
          )}

          {/* AI Global Sidebar */}
          <AISidebar />
          <UploadManager />
        </div>
      </div>

      <MobileNav />
      </div>
    </div>
  );
}
