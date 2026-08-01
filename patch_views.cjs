const fs = require('fs');
let code = fs.readFileSync('src/pages/projects/ProjectSettings.tsx', 'utf8');

const oldViews = `<Route path="views" element={
            <div className="space-y-8">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-50">Views & Layout</h2>
                <p className="text-sm text-gray-500 mt-1">Configure project views, board layouts, and data presentation.</p>
              </div>
              <ProjectCustomViews project={project} />
            </div>
          } />`;

const newViews = `<Route path="views" element={
            <div className="space-y-8">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-50">Views & Layout</h2>
                <p className="text-sm text-gray-500 mt-1">Configure project views, board layouts, and data presentation.</p>
              </div>
              <ProjectCustomViews project={project} />
              <div className="h-[800px] overflow-hidden border border-gray-200 dark:border-gray-800 rounded-xl bg-white dark:bg-gray-950">
                <div className="p-4 border-b border-gray-200 dark:border-gray-800">
                  <h3 className="font-semibold text-gray-900 dark:text-white">Table Settings</h3>
                  <p className="text-sm text-gray-500">Configure table views and data presentation.</p>
                </div>
                <div className="p-4 h-full">
                  <ProjectTasks project={project} view="table" />
                </div>
              </div>
            </div>
          } />`;

code = code.replace(oldViews, newViews);
fs.writeFileSync('src/pages/projects/ProjectSettings.tsx', code);
