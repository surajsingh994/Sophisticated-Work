const fs = require('fs');
let code = fs.readFileSync('src/pages/projects/ProjectDetails.tsx', 'utf8');

const targetStr = 'const isOwner = user?.id === project?.ownerId;';
const newVars = `
  const isOwner = user?.id === project?.ownerId;
  const owner = getMember ? getMember(project?.ownerId || "") : undefined;
  const overdueTasksCount = projectTasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== "COMPLETED" && t.status !== "DELETED").length;
  const blockedTasksCount = projectTasks.filter(t => t.status === "BLOCKED").length;
`;

code = code.replace(targetStr, newVars);
fs.writeFileSync('src/pages/projects/ProjectDetails.tsx', code);
