/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route, Navigate, useParams } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { SidebarProvider } from "./contexts/SidebarContext";
import { ExecutionDelightProvider } from "./contexts/ExecutionDelightContext";
import { TaskCompletionProvider } from "./contexts/TaskCompletionEngine";
import { ExecutionDelightSystem } from "./components/ui/ExecutionDelightSystem";
import { PreferenceProvider } from "./contexts/PreferenceContext";
import { WorkspaceProvider } from "./contexts/WorkspaceContext";
import { ProjectProvider, useProjects } from "./contexts/ProjectContext";
import { TaskProvider } from "./contexts/TaskContext";
import { CollaborationProvider } from "./contexts/CollaborationContext";
import { OrganizationProvider } from "./contexts/OrganizationContext";
import { MemberProvider } from "./contexts/MemberContext";
import { ProductivityProvider } from "./contexts/ProductivityContext";
import { AutomationProvider } from "./contexts/AutomationContext";
import { FileProvider } from "./contexts/FileContext";
import { AIProvider } from "./contexts/AIContext";
import { ClientProvider } from "./contexts/ClientContext";
import { IntegrationProvider } from "./contexts/IntegrationContext";
import { AdminProvider, useAdmin } from "./contexts/AdminContext";
import { ProductGrowthProvider } from "./contexts/ProductGrowthContext";

import { Toaster } from "sonner";
import { AppLayout } from "./layouts/AppLayout";
import { AuthLayout } from "./layouts/AuthLayout";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { NotFound } from "./components/NotFound";
import { RouteChangeListener } from "./components/RouteChangeListener";
import { StartupManager } from "./components/StartupManager";



// Safe lazy loading with retries to handle chunk load errors on custom domains/CDNs
const lazyWithRetry = (componentImport: () => Promise<any>, name: string) =>
  lazy(async () => {
    const pageHasAlreadyBeenForceRefreshed = JSON.parse(
      window.sessionStorage.getItem(`page-has-been-force-refreshed-${name}`) || 'false'
    );
    try {
      // 10 second timeout for chunk loading
      const component = await Promise.race([
        componentImport(),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Chunk load timeout')), 10000))
      ]);
      window.sessionStorage.setItem(`page-has-been-force-refreshed-${name}`, 'false');
      return component as any;
    } catch (error) {
      if (!pageHasAlreadyBeenForceRefreshed) {
        // Assume that the error was caused by an out of date chunk or network issue.
        console.warn(`Retrying chunk load for ${name}...`);
        window.sessionStorage.setItem(`page-has-been-force-refreshed-${name}`, 'true');
        try { window.location.reload(); } catch (e) {}
        // Instead of a promise that never resolves, reject after a short delay if reload doesn't work
        return new Promise<any>((_, reject) => setTimeout(() => reject(new Error(`Failed to load module ${name} (reload failed)`)), 2000));
      }
      throw error;
    }
  });
// Lazy Loaded Pages
const Login = lazyWithRetry(() => import("./pages/auth/Login").then((m) => ({ default: m.Login })), "Login");
const Signup = lazyWithRetry(() => import("./pages/auth/Signup").then((m) => ({ default: m.Signup })), "Signup");
const ForgotPassword = lazyWithRetry(() => import("./pages/auth/ForgotPassword").then((m) => ({ default: m.ForgotPassword })), "ForgotPassword");
const ResetPassword = lazyWithRetry(() => import("./pages/auth/ResetPassword").then((m) => ({ default: m.ResetPassword })), "ResetPassword");
const ForcePasswordChange = lazyWithRetry(() => import("./pages/auth/ForcePasswordChange").then((m) => ({ default: m.ForcePasswordChange })), "ForcePasswordChange");
const AcceptInvitation = lazyWithRetry(() => import("./pages/auth/AcceptInvitation").then((m) => ({ default: m.AcceptInvitation })), "AcceptInvitation");
const Onboarding = lazyWithRetry(() => import("./pages/auth/Onboarding").then((m) => ({ default: m.Onboarding })), "Onboarding");
const Dashboard = lazyWithRetry(() => import("./pages/Dashboard").then((m) => ({ default: m.Dashboard })), "Dashboard");
const Settings = lazyWithRetry(() => import("./pages/Settings").then((m) => ({ default: m.Settings })), "Settings");
const ProjectDirectory = lazyWithRetry(() => import("./pages/projects/ProjectDirectory").then((m) => ({ default: m.ProjectDirectory })), "ProjectDirectory");
const ProjectLayout = lazyWithRetry(() => import("./pages/projects/ProjectLayout").then((m) => ({ default: m.ProjectLayout })), "ProjectLayout");
const ProjectOverview = lazyWithRetry(() => import("./pages/projects/ProjectOverview").then((m) => ({ default: m.ProjectOverview })), "ProjectOverview");
const ProjectCopilot = lazyWithRetry(() => import("./pages/projects/ProjectCopilot").then((m) => ({ default: m.ProjectCopilot })), "ProjectCopilot");
const ProjectTasks = lazyWithRetry(() => import("./pages/projects/ProjectTasks").then((m) => ({ default: m.ProjectTasks })), "ProjectTasks");
const ProjectNotes = lazyWithRetry(() => import("./pages/projects/ProjectNotes").then((m) => ({ default: m.ProjectNotes })), "ProjectNotes");
const ProjectMeetings = lazyWithRetry(() => import("./pages/projects/ProjectMeetings").then((m) => ({ default: m.ProjectMeetings })), "ProjectMeetings");
const ProjectSettings = lazyWithRetry(() => import("./pages/projects/ProjectSettings").then((m) => ({ default: m.ProjectSettings })), "ProjectSettings");
const ProjectActivity = lazyWithRetry(() => import("./pages/projects/ProjectActivity").then((m) => ({ default: m.ProjectActivity })), "ProjectActivity");
const ProjectDiscussions = lazyWithRetry(() => import("./pages/projects/ProjectDiscussions").then((m) => ({ default: m.ProjectDiscussions })), "ProjectDiscussions");
const ProjectFiles = lazyWithRetry(() => import("./pages/projects/ProjectFiles").then((m) => ({ default: m.ProjectFiles })), "ProjectFiles");
const Inbox = lazyWithRetry(() => import("./pages/inbox/Inbox").then((m) => ({ default: m.Inbox })), "Inbox");
const TeamsDirectory = lazyWithRetry(() => import("./pages/teams/TeamsDirectory").then((m) => ({ default: m.TeamsDirectory })), "TeamsDirectory");
const TeamDashboard = lazyWithRetry(() => import("./pages/teams/TeamDashboard").then((m) => ({ default: m.TeamDashboard })), "TeamDashboard");
const EmployeeProfile = lazyWithRetry(() => import("./pages/teams/EmployeeProfile").then((m) => ({ default: m.EmployeeProfile })), "EmployeeProfile");
const MyWorkspace = lazyWithRetry(() => import("./pages/productivity/MyWorkspace").then((m) => ({ default: m.MyWorkspace })), "MyWorkspace");
const AutomationsList = lazyWithRetry(() => import("./pages/automations/AutomationsList").then((m) => ({ default: m.AutomationsList })), "AutomationsList");
const AutomationBuilder = lazyWithRetry(() => import("./pages/automations/AutomationBuilder").then((m) => ({ default: m.AutomationBuilder })), "AutomationBuilder");
const FileManagementCenter = lazyWithRetry(() => import("./pages/files/FileManagementCenter").then((m) => ({ default: m.FileManagementCenter })), "FileManagementCenter");
const MeetingsDirectory = lazyWithRetry(() => import("./pages/meetings/MeetingsDirectory").then((m) => ({ default: m.MeetingsDirectory })), "MeetingsDirectory");
const NewMeeting = lazyWithRetry(() => import("./pages/meetings/NewMeeting").then((m) => ({ default: m.NewMeeting })), "NewMeeting");
const MeetingView = lazyWithRetry(() => import("./pages/meetings/MeetingView").then((m) => ({ default: m.MeetingView })), "MeetingView");
const AIWorkspace = lazyWithRetry(() => import("./pages/ai/AIWorkspace").then((m) => ({ default: m.AIWorkspace })), "AIWorkspace");
const ClientCenter = lazyWithRetry(() => import("./pages/clients/ClientCenter").then((m) => ({ default: m.ClientCenter })), "ClientCenter");
const ClientPortalLayout = lazyWithRetry(() => import("./layouts/ClientPortalLayout").then((m) => ({ default: m.ClientPortalLayout })), "ClientPortalLayout");
const ClientPortalHome = lazyWithRetry(() => import("./pages/portal/ClientPortalHome").then((m) => ({ default: m.ClientPortalHome })), "ClientPortalHome");
const IntegrationCenter = lazyWithRetry(() => import("./pages/integrations/IntegrationCenter").then((m) => ({ default: m.IntegrationCenter })), "IntegrationCenter");
const AdminCenter = lazyWithRetry(() => import("./pages/admin/AdminCenter").then((m) => ({ default: m.AdminCenter })), "AdminCenter");
const HelpCenter = lazyWithRetry(() => import("./pages/help/HelpCenter").then((m) => ({ default: m.HelpCenter })), "HelpCenter");
const Support = lazyWithRetry(() => import("./pages/help/Support").then((m) => ({ default: m.Support })), "Support");
const Roadmap = lazyWithRetry(() => import("./pages/growth/Roadmap").then((m) => ({ default: m.Roadmap })), "Roadmap");
const ReleaseNotes = lazyWithRetry(() => import("./pages/growth/ReleaseNotes").then((m) => ({ default: m.ReleaseNotes })), "ReleaseNotes");
const Feedback = lazyWithRetry(() => import("./pages/growth/Feedback").then((m) => ({ default: m.Feedback })), "Feedback");
const ProductHealth = lazyWithRetry(() => import("./pages/growth/ProductHealth").then((m) => ({ default: m.ProductHealth })), "ProductHealth");
const DataTools = lazyWithRetry(() => import("./pages/growth/DataTools").then((m) => ({ default: m.DataTools })), "DataTools");
const ProductAnalytics = lazyWithRetry(() => import("./pages/growth/ProductAnalytics").then((m) => ({ default: m.ProductAnalytics })), "ProductAnalytics");
const MobileMenu = lazyWithRetry(() => import("./pages/MobileMenu").then((m) => ({ default: m.MobileMenu })), "MobileMenu");

const LoadingSpinner = () => (
  <div className="w-full h-[100dvh] flex items-center justify-center">
    <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin"></div>
  </div>
);

function RequireAdmin({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { currentUserRole } = useAdmin();
  const isAdmin = user?.isSystemAdmin || currentUserRole?.id === "owner" || currentUserRole?.id === "admin";
  
  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
}


const ProjectRouteWrapper = ({ Component, ...props }: { Component: React.ElementType, [key: string]: any }) => {
  const { projectId } = useParams<{ projectId: string }>();
  const { getProject } = useProjects();
  const project = getProject(projectId || "");
  
  if (!project) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50 dark:bg-gray-800 h-full">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-50 mb-2">Project Not Found</h2>
          <p className="text-gray-500 dark:text-gray-400">This project may have been deleted or you don't have access.</p>
        </div>
      </div>
    );
  }
  
  return <Component project={project} {...props} />;
};

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
                <PreferenceProvider>
        <WorkspaceProvider>
          <MemberProvider>
          <CollaborationProvider>
            <OrganizationProvider>
              <FileProvider>
                <AIProvider>
                  <ClientProvider>
                    <IntegrationProvider>
                      <AdminProvider>
                        <ProductGrowthProvider>
                          <AutomationProvider>
                          <ProductivityProvider>
                            <ProjectProvider>
                              <TaskProvider>
<SidebarProvider>
<ExecutionDelightProvider>
<TaskCompletionProvider>
<ExecutionDelightSystem />
<BrowserRouter>
                                  <RouteChangeListener />
                                  <StartupManager>
                                  <Suspense fallback={<LoadingSpinner />}>
                                    <Toaster position="top-right" />
                                    <Routes>
                                      <Route element={<AuthLayout />}>
                                        <Route
                                          path="/login"
                                          element={<Login />}
                                        />
                                        <Route
                                          path="/signup"
                                          element={<Signup />}
                                        />
                                        <Route
                                          path="/forgot-password"
                                          element={<ForgotPassword />}
                                        />
                                        <Route
                                          path="/reset-password"
                                          element={<ResetPassword />}
                                        />
<Route
                                          path="/force-password-change"
                                          element={<ForcePasswordChange />}
                                        />
                                        <Route
                                          path="/accept-invitation"
                                          element={<AcceptInvitation />}
                                        />
                                      </Route>

                                      <Route
                                        path="/onboarding"
                                        element={<Onboarding />}
                                      />

                                      <Route
                                        path="/portal/:clientId"
                                        element={<ClientPortalLayout />}
                                      >
                                        <Route
                                          index
                                          element={<ClientPortalHome />}
                                        />
                                        {/* Add more portal routes here later */}
                                      </Route>

                                      <Route element={<AppLayout />}>
                                        <Route
                                          path="/"
                                          element={<Dashboard />}
                                        />
                                        <Route
                                          path="/inbox"
                                          element={<Inbox />}
                                        />
                                        <Route
                                          path="/ai/*"
                                          element={<AIWorkspace />}
                                        />
                                        <Route
                                          path="/clients/*"
                                          element={<ClientCenter />}
                                        />
                                        <Route
                                          path="/settings/*"
                                          element={<Settings />}
                                        />
                                        <Route
                                          path="/meetings"
                                          element={<MeetingsDirectory />}
                                        />
                                        <Route
                                          path="/meetings/new"
                                          element={<NewMeeting />}
                                        />
                                        <Route
                                          path="/meetings/:meetingId"
                                          element={<MeetingView />}
                                        />
                                        <Route
                                          path="/projects"
                                          element={<ProjectDirectory />}
                                        />
                                        <Route path="/projects/:projectId" element={<ProjectLayout />}>
                                          <Route index element={<ProjectRouteWrapper Component={ProjectOverview} />} />
                                          <Route path="copilot/*" element={<ProjectRouteWrapper Component={ProjectCopilot} />} />
                                          <Route path="list/*" element={<ProjectRouteWrapper Component={ProjectTasks} view="list" />} />
                                          <Route path="board/*" element={<ProjectRouteWrapper Component={ProjectTasks} view="board" />} />
                                          <Route path="calendar/*" element={<ProjectRouteWrapper Component={ProjectTasks} view="calendar" />} />
                                          <Route path="timeline/*" element={<ProjectRouteWrapper Component={ProjectTasks} view="timeline" />} />
                                          <Route path="table/*" element={<ProjectRouteWrapper Component={ProjectTasks} view="table" />} />
                                          <Route path="notes/*" element={<ProjectRouteWrapper Component={ProjectNotes} />} />
                                          <Route path="meetings/*" element={<ProjectRouteWrapper Component={ProjectMeetings} />} />
                                          <Route path="settings/*" element={<ProjectRouteWrapper Component={ProjectSettings} />} />
                                          <Route path="activity/*" element={<ProjectRouteWrapper Component={ProjectActivity} />} />
                                          <Route path="members/*" element={<Navigate to="../settings/members" replace />} />
                                          <Route path="discussions/*" element={<ProjectRouteWrapper Component={ProjectDiscussions} />} />
                                          <Route path="files/*" element={<ProjectRouteWrapper Component={ProjectFiles} />} />
                                          <Route path="*" element={<Navigate to="" replace />} />
                                        </Route>
                                        <Route
                                          path="/tasks/*"
                                          element={<MyWorkspace />}
                                        />
                                        <Route
                                          path="/teams"
                                          element={<TeamsDirectory />}
                                        />
                                        <Route
                                          path="/teams/all"
                                          element={<TeamsDirectory />}
                                        />
                                        <Route
                                          path="/teams/members"
                                          element={<TeamsDirectory />}
                                        />
                                        <Route
                                          path="/teams/invitations"
                                          element={<TeamsDirectory />}
                                        />
                                        <Route
                                          path="/teams/settings"
                                          element={<TeamsDirectory />}
                                        />
                                        <Route
                                          path="/teams/roles"
                                          element={<TeamsDirectory />}
                                        />
                                        <Route
                                          path="/teams/workload"
                                          element={<TeamsDirectory />}
                                        />
                                        <Route
                                          path="/teams/activity"
                                          element={<TeamsDirectory />}
                                        />
                                        <Route
                                          path="/teams/:teamId"
                                          element={<TeamDashboard />}
                                        />
                                        <Route
                                          path="/people"
                                          element={<Navigate to="/teams" replace />}
                                        />
                                        <Route
                                          path="/member-directory"
                                          element={<Navigate to="/teams" replace />}
                                        />
                                        <Route
                                          path="/users"
                                          element={<Navigate to="/teams" replace />}
                                        />
                                        <Route
                                          path="/teams/employee/:employeeId"
                                          element={<EmployeeProfile />}
                                        />
                                        <Route
                                          path="/files/*"
                                          element={<FileManagementCenter />}
                                        />
                                        <Route
                                          path="/automations"
                                          element={<AutomationsList />}
                                        />
                                        <Route
                                          path="/automations/builder/:id"
                                          element={<AutomationBuilder />}
                                        />
                                        <Route
                                          path="/automations/builder/new"
                                          element={<AutomationBuilder />}
                                        />
                                        <Route
                                          path="/integrations/*"
                                          element={<IntegrationCenter />}
                                        />
                                        <Route
                                          path="/admin/*"
                                          element={<RequireAdmin><AdminCenter /></RequireAdmin>}
                                        />
                                        <Route
                                          path="/help/*"
                                          element={<HelpCenter />}
                                        />
                                        <Route
                                          path="/support"
                                          element={<Support />}
                                        />
                                        <Route
                                          path="/roadmap"
                                          element={<Roadmap />}
                                        />
                                        <Route
                                          path="/releases"
                                          element={<ReleaseNotes />}
                                        />
                                        <Route
                                          path="/feedback"
                                          element={<Feedback />}
                                        />
                                        <Route
                                          path="/health"
                                          element={<ProductHealth />}
                                        />
                                        <Route
                                          path="/data"
                                          element={<DataTools />}
                                        />
                                        <Route
                                          path="/analytics"
                                          element={<ProductAnalytics />}
                                        />
                                        <Route
                                          path="/menu"
                                          element={<MobileMenu />}
                                        />
                                        <Route
                                          path="*"
                                          element={<NotFound />}
                                        />
                                      </Route>
                                    </Routes>
                                  </Suspense>
                                  </StartupManager>
                                </BrowserRouter>
</TaskCompletionProvider>
</ExecutionDelightProvider>
</SidebarProvider>
</TaskProvider>
                            </ProjectProvider>
                          </ProductivityProvider>
                        </AutomationProvider>
                      </ProductGrowthProvider>
                    </AdminProvider>
                    </IntegrationProvider>
                  </ClientProvider>
                </AIProvider>
              </FileProvider>
            </OrganizationProvider>
          </CollaborationProvider>
          </MemberProvider>
        </WorkspaceProvider>
        </PreferenceProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
