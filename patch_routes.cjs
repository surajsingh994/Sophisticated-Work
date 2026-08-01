const fs = require('fs');
let code = fs.readFileSync('src/pages/projects/ProjectSettings.tsx', 'utf8');

const oldRoutes = `<Route path="custom-views" element={<ProjectCustomViews project={project} />} />
          
          <Route path="table" element={
            <div className="h-[800px] -m-8 p-8 overflow-hidden"> 
              <div className="mb-4">
                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-50">Table Settings</h2>
                <p className="text-sm text-gray-500 mt-1">Configure table views and data presentation.</p>
              </div>
              <ProjectTasks project={project} view="table" />
            </div>
          } />`;

const newRoutes = `<Route path="views" element={
            <div className="space-y-8">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-50">Views & Layout</h2>
                <p className="text-sm text-gray-500 mt-1">Configure project views, board layouts, and data presentation.</p>
              </div>
              <ProjectCustomViews project={project} />
            </div>
          } />`;

code = code.replace(/<Route path="custom-views".*?<\/div>\n          } \/>/s, newRoutes);
code = code.replace(/<Route path="automations"/, '<Route path="automation"');

fs.writeFileSync('src/pages/projects/ProjectSettings.tsx', code);
