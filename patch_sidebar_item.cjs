const fs = require('fs');
let content = fs.readFileSync('src/layouts/Sidebar.tsx', 'utf8');

content = content.replace(
  /"Files": \{ icon: FileBox, path: "\/files" \},/,
  '"Files": { icon: FileBox, path: "/files" },\n  "Knowledge Base": { icon: StickyNote, path: "/tasks?tab=notes" },'
);
if (!content.includes('import { StickyNote')) {
    content = content.replace(/import \{/, 'import { StickyNote,');
}

fs.writeFileSync('src/layouts/Sidebar.tsx', content);
