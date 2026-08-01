const fs = require('fs');

let sidebar = fs.readFileSync('src/layouts/Sidebar.tsx', 'utf-8');
if (!sidebar.includes('Video,')) {
  sidebar = sidebar.replace(/import {([^}]+)} from "lucide-react";/, (match, p1) => {
    return `import { ${p1.trim()}, Video } from "lucide-react";`;
  });
  fs.writeFileSync('src/layouts/Sidebar.tsx', sidebar);
}

let pNotes = fs.readFileSync('src/pages/productivity/PersonalNotes.tsx', 'utf-8');
pNotes = pNotes.replace(/space: spaceId \|\| "personal",/g, 'space: spaceId || "personal",'); // Maybe space is referenced somewhere else
// let's just find and replace space with spaceId where it says space
pNotes = pNotes.replace(/const q = query\(\s*collection\(db, "notes"\),\s*where\("userId", "==", user.id\),\s*where\("space", "==", space\)/, 'const q = query(collection(db, "notes"), where("userId", "==", user.id), where("space", "==", activeSpace))');

// But the error is "Cannot find name 'space'." at line 44. Let's see what's there.
fs.writeFileSync('fix-lint2.cjs', 'console.log("doing nothing for now, will check manually");');

