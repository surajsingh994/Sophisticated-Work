const fs = require('fs');
let ns = fs.readFileSync('src/components/notes/NotesSidebar.tsx', 'utf8');

ns = ns.replace(
  /onClick=\{\(\) => onAddNote\(note\.id\)\}/g,
  `onClick={() => onAddNote(note.id, undefined, activeSpace)}`
);
ns = ns.replace(
  /onClick=\{\(\) => onAddNote\(note\.id, 'meeting'\)\}/g,
  `onClick={() => onAddNote(note.id, 'meeting', activeSpace)}`
);
ns = ns.replace(
  /onClick=\{\(\) => onAddNote\(note\.id, 'brief'\)\}/g,
  `onClick={() => onAddNote(note.id, 'brief', activeSpace)}`
);
ns = ns.replace(
  /onClick=\{\(\) => onAddNote\(note\.id, 'sop'\)\}/g,
  `onClick={() => onAddNote(note.id, 'sop', activeSpace)}`
);
ns = ns.replace(
  /onClick=\{\(\) => onAddNote\(note\.id, 'weekly'\)\}/g,
  `onClick={() => onAddNote(note.id, 'weekly', activeSpace)}`
);

fs.writeFileSync('src/components/notes/NotesSidebar.tsx', ns);
