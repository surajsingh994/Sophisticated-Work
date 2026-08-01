const fs = require('fs');
let ns = fs.readFileSync('src/components/notes/NotesSidebar.tsx', 'utf8');

if (!ns.includes('&& n.space === activeSpace')) {
  ns = ns.replace(
    /const rootNotes = notes\.filter\(n => !n\.parentId\);/,
    `const rootNotes = notes.filter(n => !n.parentId && (n.space === activeSpace || (!n.space && activeSpace === 'Workspace')));`
  );

  ns = ns.replace(
    /onClick=\{\(\) => onAddNote\(\)\}/,
    `onClick={() => onAddNote(undefined, undefined, activeSpace)}`
  );
  ns = ns.replace(
    /onClick=\{\(\) => onAddNote\(undefined, 'meeting'\)\}/,
    `onClick={() => onAddNote(undefined, 'meeting', activeSpace)}`
  );
  ns = ns.replace(
    /onClick=\{\(\) => onAddNote\(undefined, 'brief'\)\}/,
    `onClick={() => onAddNote(undefined, 'brief', activeSpace)}`
  );
  ns = ns.replace(
    /onClick=\{\(\) => onAddNote\(undefined, 'sop'\)\}/,
    `onClick={() => onAddNote(undefined, 'sop', activeSpace)}`
  );
  ns = ns.replace(
    /onClick=\{\(\) => onAddNote\(undefined, 'weekly'\)\}/,
    `onClick={() => onAddNote(undefined, 'weekly', activeSpace)}`
  );
}

fs.writeFileSync('src/components/notes/NotesSidebar.tsx', ns);
