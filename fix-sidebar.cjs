const fs = require('fs');
let content = fs.readFileSync('src/layouts/Sidebar.tsx', 'utf-8');

if (!content.includes('"Meetings":')) {
  content = content.replace(
    /"Knowledge Base": { icon: StickyNote, path: "\/tasks\?tab=notes" },/,
    `"Knowledge Base": { icon: StickyNote, path: "/tasks?tab=notes" },
  "Meetings": { icon: Video, path: "/meetings" },`
  );
  
  if (!content.includes('Video,')) {
    content = content.replace(
      /import {([\s\S]*?)} from "lucide-react";/,
      `import { $1, Video } from "lucide-react";`
    );
  }

  fs.writeFileSync('src/layouts/Sidebar.tsx', content);
}
