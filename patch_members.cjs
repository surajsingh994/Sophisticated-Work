const fs = require('fs');
let code = fs.readFileSync('src/pages/projects/ProjectSettings.tsx', 'utf8');

const newMembers = `<Route path="members" element={
            <div className="space-y-8">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-50">Members & Permissions</h2>
                <p className="text-sm text-gray-500 mt-1">Manage project members, roles, and access levels.</p>
              </div>
              <ProjectMembers project={project} />
            </div>
          } />`;

const oldMembers = `<Route path="members" element={<ProjectMembersPermissions project={project} />} />`;

code = code.replace(newMembers, oldMembers);

fs.writeFileSync('src/pages/projects/ProjectSettings.tsx', code);
