import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export function RouteChangeListener() {
  const location = useLocation();

  useEffect(() => {
    const path = location.pathname;
    let pageName = '';

    if (path === '/' || path === '/dashboard') {
      pageName = '';
    } else if (path.startsWith('/projects')) {
      pageName = 'Projects';
    } else if (path.startsWith('/tasks')) {
      pageName = 'My Tasks';
    } else if (path.startsWith('/teams') || path.startsWith('/people') || path.startsWith('/users')) {
      pageName = 'Teams';
    } else if (path.startsWith('/settings')) {
      pageName = 'Settings';
    } else if (path.startsWith('/inbox')) {
      pageName = 'Inbox';
    } else if (path.startsWith('/files')) {
      pageName = 'Files';
    } else if (path.startsWith('/ai')) {
      pageName = 'AI Workspace';
    } else if (path.startsWith('/automations')) {
      pageName = 'Automations';
    } else if (path.startsWith('/integrations')) {
      pageName = 'Integrations';
    } else if (path.startsWith('/admin')) {
      pageName = 'Admin Center';
    } else if (path.startsWith('/help')) {
      pageName = 'Help Center';
    } else if (path.startsWith('/clients')) {
      pageName = 'Client Center';
    } else if (path.startsWith('/login')) {
      pageName = 'Login';
    } else if (path.startsWith('/signup')) {
      pageName = 'Sign Up';
    }

    if (pageName) {
      document.title = `${pageName} • Sophisticated Work — Built for Modern Marketers`;
    } else {
      document.title = `Sophisticated Work — Built for Modern Marketers`;
    }
  }, [location]);

  return null;
}
