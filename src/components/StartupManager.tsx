import React, { useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { useProjects } from '../contexts/ProjectContext';
import { useOrganization } from '../contexts/OrganizationContext';
import { useTasks } from '../contexts/TaskContext';
import { useLocation } from 'react-router-dom';

export function StartupManager({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { currentWorkspace, isLoading: wsLoading } = useWorkspace();
  const { projects } = useProjects();
  const { employees } = useOrganization();
  const { tasks } = useTasks();
  const location = useLocation();

  const logsRef = useRef(new Set<string>());

  useEffect(() => {
    const log = (msg: string) => {
      if (!logsRef.current.has(msg)) {
        console.info(`[Startup] ${msg}`);
        logsRef.current.add(msg);
      }
    };

    if (authLoading === false) {
      if (isAuthenticated && user) {
        // User loaded is already printed by AuthContext, but we can ensure it here
      }
    }

    if (wsLoading === false && currentWorkspace) {
      log("Workspace found");
    }

    if (employees && employees.length > 0) {
      log("Members loaded");
    }

    if (projects && projects.length > 0) {
      log("Projects loaded");
    }

    if (tasks && tasks.length > 0) {
      log("Tasks loaded");
    }

    // Dashboard ready
    if (!authLoading && !wsLoading && isAuthenticated && currentWorkspace) {
      if (location.pathname === '/' || location.pathname === '/dashboard') {
        log("Dashboard ready");
        log("Startup completed");
      }
    }

  }, [authLoading, isAuthenticated, user, wsLoading, currentWorkspace, employees, projects, tasks, location.pathname]);

  return <>{children}</>;
}
