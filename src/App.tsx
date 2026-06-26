/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { WorkspaceProvider } from "./contexts/WorkspaceContext";
import { ProjectProvider } from "./contexts/ProjectContext";
import { TaskProvider } from "./contexts/TaskContext";
import { CollaborationProvider } from "./contexts/CollaborationContext";
import { OrganizationProvider } from "./contexts/OrganizationContext";
import { ProductivityProvider } from "./contexts/ProductivityContext";
import { AutomationProvider } from "./contexts/AutomationContext";
import { FileProvider } from "./contexts/FileContext";
import { AIProvider } from "./contexts/AIContext";
import { ClientProvider } from "./contexts/ClientContext";
import { IntegrationProvider } from "./contexts/IntegrationContext";
import { AdminProvider } from "./contexts/AdminContext";

import { AppLayout } from "./layouts/AppLayout";
import { AuthLayout } from "./layouts/AuthLayout";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { NotFound } from "./components/NotFound";

// Lazy Loaded Pages
const Login = lazy(() =>
  import("./pages/auth/Login").then((m) => ({ default: m.Login })),
);
const Signup = lazy(() =>
  import("./pages/auth/Signup").then((m) => ({ default: m.Signup })),
);
const ForgotPassword = lazy(() =>
  import("./pages/auth/ForgotPassword").then((m) => ({
    default: m.ForgotPassword,
  })),
);
const Dashboard = lazy(() =>
  import("./pages/Dashboard").then((m) => ({ default: m.Dashboard })),
);
const Settings = lazy(() =>
  import("./pages/Settings").then((m) => ({ default: m.Settings })),
);
const ProjectDirectory = lazy(() =>
  import("./pages/projects/ProjectDirectory").then((m) => ({
    default: m.ProjectDirectory,
  })),
);
const ProjectDetails = lazy(() =>
  import("./pages/projects/ProjectDetails").then((m) => ({
    default: m.ProjectDetails,
  })),
);
const Inbox = lazy(() =>
  import("./pages/inbox/Inbox").then((m) => ({ default: m.Inbox })),
);
const TeamsDirectory = lazy(() =>
  import("./pages/teams/TeamsDirectory").then((m) => ({
    default: m.TeamsDirectory,
  })),
);
const EmployeeProfile = lazy(() =>
  import("./pages/teams/EmployeeProfile").then((m) => ({
    default: m.EmployeeProfile,
  })),
);
const MyWorkspace = lazy(() =>
  import("./pages/productivity/MyWorkspace").then((m) => ({
    default: m.MyWorkspace,
  })),
);
const AutomationsList = lazy(() =>
  import("./pages/automations/AutomationsList").then((m) => ({
    default: m.AutomationsList,
  })),
);
const AutomationBuilder = lazy(() =>
  import("./pages/automations/AutomationBuilder").then((m) => ({
    default: m.AutomationBuilder,
  })),
);
const FileManagementCenter = lazy(() =>
  import("./pages/files/FileManagementCenter").then((m) => ({
    default: m.FileManagementCenter,
  })),
);
const AIWorkspace = lazy(() =>
  import("./pages/ai/AIWorkspace").then((m) => ({ default: m.AIWorkspace })),
);
const ClientCenter = lazy(() =>
  import("./pages/clients/ClientCenter").then((m) => ({
    default: m.ClientCenter,
  })),
);
const ClientPortalLayout = lazy(() =>
  import("./layouts/ClientPortalLayout").then((m) => ({
    default: m.ClientPortalLayout,
  })),
);
const ClientPortalHome = lazy(() =>
  import("./pages/portal/ClientPortalHome").then((m) => ({
    default: m.ClientPortalHome,
  })),
);
const IntegrationCenter = lazy(() =>
  import("./pages/integrations/IntegrationCenter").then((m) => ({
    default: m.IntegrationCenter,
  })),
);
const AdminCenter = lazy(() =>
  import("./pages/admin/AdminCenter").then((m) => ({ default: m.AdminCenter })),
);
const MobileMenu = lazy(() =>
  import("./pages/MobileMenu").then((m) => ({ default: m.MobileMenu })),
);

const LoadingSpinner = () => (
  <div className="w-full h-[100dvh] flex items-center justify-center">
    <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin"></div>
  </div>
);

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <WorkspaceProvider>
          <OrganizationProvider>
            <FileProvider>
              <AIProvider>
                <ClientProvider>
                  <IntegrationProvider>
                    <AdminProvider>
                      <AutomationProvider>
                        <ProductivityProvider>
                          <ProjectProvider>
                            <TaskProvider>
                              <CollaborationProvider>
                                <BrowserRouter>
                                  <Suspense fallback={<LoadingSpinner />}>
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
                                      </Route>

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
                                          path="/projects"
                                          element={<ProjectDirectory />}
                                        />
                                        <Route
                                          path="/projects/:projectId/*"
                                          element={<ProjectDetails />}
                                        />
                                        <Route
                                          path="/tasks/*"
                                          element={<MyWorkspace />}
                                        />
                                        <Route
                                          path="/teams/*"
                                          element={<TeamsDirectory />}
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
                                          element={<AdminCenter />}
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
                                </BrowserRouter>
                              </CollaborationProvider>
                            </TaskProvider>
                          </ProjectProvider>
                        </ProductivityProvider>
                      </AutomationProvider>
                    </AdminProvider>
                  </IntegrationProvider>
                </ClientProvider>
              </AIProvider>
            </FileProvider>
          </OrganizationProvider>
        </WorkspaceProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
