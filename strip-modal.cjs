const fs = require('fs');
let content = fs.readFileSync('src/pages/projects/ProjectCopilot.tsx', 'utf-8');
const modalIndex = content.indexOf('{/* Daily Brief Modal */}');
if (modalIndex !== -1) {
  content = content.substring(0, modalIndex) + '\n    </div>\n  );\n}';
  fs.writeFileSync('src/pages/projects/ProjectCopilot.tsx', content);
}
