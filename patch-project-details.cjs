const fs = require('fs');
let file = 'src/pages/projects/ProjectDetails.tsx';
let content = fs.readFileSync(file, 'utf-8');

// add ProjectMeetings import
if (!content.includes('ProjectMeetings')) {
  content = content.replace(/import { ProjectTasks } from "\.\/ProjectTasks";/, 'import { ProjectTasks } from "./ProjectTasks";\nimport { ProjectMeetings } from "./ProjectMeetings";');
}

// add Video import
if (!content.includes(' Video,')) {
  content = content.replace(/import {([^}]+)} from "lucide-react";/, (match, p1) => {
    return `import { ${p1.trim()}, Video } from "lucide-react";`;
  });
}

// add tab
if (!content.includes('label: "Meetings"')) {
  content = content.replace(/\{ label: "Notes", path: `\/projects\/\$\{project\.id\}\/notes`, icon: FileText, disabled: false \},/, '{ label: "Notes", path: `/projects/${project.id}/notes`, icon: FileText, disabled: false },\n    { label: "Meetings", path: `/projects/${project.id}/meetings`, icon: Video, disabled: false },');
}

// add route
if (!content.includes('path="meetings/*"')) {
  content = content.replace(/<Route\s*path="notes\/\*"\s*element={<ProjectNotes project={project} \/>}\s*\/>/, '<Route\n            path="notes/*"\n            element={<ProjectNotes project={project} />}\n          />\n          <Route\n            path="meetings/*"\n            element={<ProjectMeetings project={project} />}\n          />');
}

fs.writeFileSync(file, content);
