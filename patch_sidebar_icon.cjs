const fs = require('fs');
let ns = fs.readFileSync('src/components/notes/NotesSidebar.tsx', 'utf8');

ns = ns.replace(
  /<FileText className="w-4 h-4 mr-2 shrink-0 text-gray-400" \/>/g,
  `{note.icon ? <span className="mr-2 shrink-0 text-sm">{note.icon}</span> : <FileText className="w-4 h-4 mr-2 shrink-0 text-gray-400" />}`
);

fs.writeFileSync('src/components/notes/NotesSidebar.tsx', ns);
