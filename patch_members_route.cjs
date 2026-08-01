const fs = require('fs');
let code = fs.readFileSync('src/pages/projects/ProjectDetails.tsx', 'utf8');

const oldMembersRoute = `<Route
            path="members/*"
            element={<ProjectMembers project={project} />}
          />`;

const newMembersRoute = `<Route
            path="members/*"
            element={<Navigate to="../settings/members" replace />}
          />`;

code = code.replace(oldMembersRoute, newMembersRoute);
fs.writeFileSync('src/pages/projects/ProjectDetails.tsx', code);
