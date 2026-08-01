const fs = require('fs');

let pNotes = fs.readFileSync('src/pages/productivity/PersonalNotes.tsx', 'utf-8');
pNotes = pNotes.replace(
  /const handleAddNote = async \(parentId\?: string \| null, template\?: string\) => {/,
  'const handleAddNote = async (parentId?: string | null, template?: string, spaceId?: string) => {'
);
fs.writeFileSync('src/pages/productivity/PersonalNotes.tsx', pNotes);

let sidebar = fs.readFileSync('src/layouts/Sidebar.tsx', 'utf-8');
if (!sidebar.includes('import { Video } from "lucide-react";')) {
  // Add it explicitly
  sidebar = 'import { Video } from "lucide-react";\n' + sidebar;
  fs.writeFileSync('src/layouts/Sidebar.tsx', sidebar);
}
