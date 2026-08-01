const fs = require('fs');

let code = fs.readFileSync('src/App.tsx', 'utf8');

// Replace react-router-dom import
code = code.replace(
  'import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";',
  'import { BrowserRouter, Routes, Route, Navigate, useParams } from "react-router-dom";'
);

// Replace ProjectDetails lazy import with ProjectLayout and all project subpages
const lazyImports = `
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
`;

code = code.replace(
  /const ProjectDirectory = lazyWithRetry.*?\nconst ProjectDetails = lazyWithRetry.*?\n/s,
  lazyImports.trim() + '\n'
);

// Add ProjectRouteWrapper
const useProjectsImport = 'import { useProjects } from "./contexts/ProjectContext";';
// It's already imported at line 14. We can just add the wrapper after imports.
const wrapperCode = `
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
`;

// Insert wrapper before function App()
code = code.replace('export default function App() {', wrapperCode + '\nexport default function App() {');

// Replace the ProjectDetails route
const newRoutes = `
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
`;

code = code.replace(
  /<Route\s*path="\/projects\/:projectId\/\*"\s*element={<ProjectDetails \/>}\s*\/>/s,
  newRoutes.trim()
);

fs.writeFileSync('src/App.tsx', code);
