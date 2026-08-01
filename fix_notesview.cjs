const fs = require('fs');
let nv = fs.readFileSync('src/components/notes/NotesView.tsx', 'utf8');

nv = nv.replace(
  /onUpdateNote,\s*projectId,/,
  'onUpdateNote,\n  onDeleteNote,\n  onAddFolder,\n  projectId,'
);

if (!nv.includes('ChevronRight')) {
    nv = nv.replace(/import \{ Calendar/, 'import { Calendar, ChevronRight');
}

fs.writeFileSync('src/components/notes/NotesView.tsx', nv);
