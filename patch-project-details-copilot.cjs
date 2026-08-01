const fs = require('fs');
let file = 'src/pages/projects/ProjectDetails.tsx';
let content = fs.readFileSync(file, 'utf-8');

// Add Bot icon
if (!content.includes(' Bot,')) {
  content = content.replace(/import {([^}]+)} from "lucide-react";/, (match, p1) => {
    return `import { ${p1.trim()}, Bot } from "lucide-react";`;
  });
}

// Add ProjectCopilot import
if (!content.includes('ProjectCopilot')) {
  content = content.replace(/import { ProjectMeetings } from "\.\/ProjectMeetings";/, 'import { ProjectMeetings } from "./ProjectMeetings";\nimport { ProjectCopilot } from "./ProjectCopilot";');
}

// Add tab
if (!content.includes('label: "Copilot"')) {
  content = content.replace(/\{ label: "Overview", path: `\/projects\/\$\{project\.id\}`, icon: Layout, exact: true \},/, '{ label: "Overview", path: `/projects/${project.id}`, icon: Layout, exact: true },\n    { label: "Copilot", path: `/projects/${project.id}/copilot`, icon: Bot, disabled: false },');
}

// Add route
if (!content.includes('path="copilot/*"')) {
  content = content.replace(/<Route path="\/" element={<ProjectOverview project={project} \/>} \/>/, '<Route path="/" element={<ProjectOverview project={project} />} />\n          <Route path="copilot/*" element={<ProjectCopilot project={project} />} />');
}

fs.writeFileSync(file, content);
