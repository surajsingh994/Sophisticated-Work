const fs = require('fs');

let content = fs.readFileSync('src/components/notes/NotesView.tsx', 'utf-8');
content = content.replace(
  /import {([^}]+)} from "lucide-react";/,
  (match, p1) => {
    let imports = p1.split(',').map(s => s.trim());
    if (!imports.includes('ChevronRight')) imports.push('ChevronRight');
    if (!imports.includes('FileText')) imports.push('FileText');
    return `import { ${imports.join(', ')} } from "lucide-react";`;
  }
);
fs.writeFileSync('src/components/notes/NotesView.tsx', content);

let pNotes = fs.readFileSync('src/pages/productivity/PersonalNotes.tsx', 'utf-8');
// Error: `PersonalNotes.tsx(44,14): error TS2304: Cannot find name 'space'.`
pNotes = pNotes.replace(/space: space \|\| "personal",/g, 'space: spaceId || "personal",');
pNotes = pNotes.replace(/const handleAddNote = async \(parentId\?: string, template\?: string\) => {/g, 'const handleAddNote = async (parentId?: string, template?: string, spaceId?: string) => {');
fs.writeFileSync('src/pages/productivity/PersonalNotes.tsx', pNotes);

