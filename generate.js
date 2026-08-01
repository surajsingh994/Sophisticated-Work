const fs = require('fs');
fs.writeFileSync('src/pages/projects/ProjectCopilot.tsx', `import React from "react";
export function ProjectCopilot() {
  return (
    <div className="flex flex-col lg:flex-row h-full overflow-hidden">
      <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8 bg-gray-50 dark:bg-gray-900/50">
        <div>Content</div>
      </div>
    </div>
  );
}
`);
