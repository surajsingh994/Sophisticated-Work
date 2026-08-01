const fs = require('fs');
let nv = fs.readFileSync('src/components/notes/NotesView.tsx', 'utf8');

nv = nv.replace(
  /onAddNote: \(parentId\?: string, template\?: string\) => void;/,
  `onAddNote: (parentId?: string, template?: string, space?: string) => void;`
);

fs.writeFileSync('src/components/notes/NotesView.tsx', nv);

let pn = fs.readFileSync('src/pages/productivity/PersonalNotes.tsx', 'utf8');
pn = pn.replace(
  /const handleAddNote = \(parentId\?: string, template\?: string\) => \{/,
  `const handleAddNote = (parentId?: string, template?: string, space?: string) => {`
);
pn = pn.replace(
  /parentId: parentId \|\| null,/,
  `parentId: parentId || null,\n      space: space || 'Workspace',`
);
fs.writeFileSync('src/pages/productivity/PersonalNotes.tsx', pn);
