const fs = require('fs');
let content = fs.readFileSync('src/pages/productivity/MyWorkspace.tsx', 'utf8');

content = content.replace(
  /\{ id: "notes", label: "Notes", icon: StickyNote \}/,
  '{ id: "notes", label: "Knowledge Base", icon: StickyNote }'
);

fs.writeFileSync('src/pages/productivity/MyWorkspace.tsx', content);
