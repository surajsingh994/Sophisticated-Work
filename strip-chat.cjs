const fs = require('fs');
let content = fs.readFileSync('src/pages/projects/ProjectCopilot.tsx', 'utf-8');
const chatIndex = content.indexOf('{/* Side Chat Panel */}');
if (chatIndex !== -1) {
  content = content.substring(0, chatIndex) + '\n    </div>\n  );\n}';
  fs.writeFileSync('src/pages/projects/ProjectCopilot.tsx', content);
}
