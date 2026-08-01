const fs = require('fs');
let nv = fs.readFileSync('src/components/notes/NotesView.tsx', 'utf8');

nv = nv.replace(
  /<VersionHistorySidebar\s*isOpen=\{showVersionHistory\}/,
  `{activeNote && <VersionHistorySidebar \n        isOpen={showVersionHistory}`
);

nv = nv.replace(
  /        \}\}\n      \/>/,
  `        }}\n      />}`
);

fs.writeFileSync('src/components/notes/NotesView.tsx', nv);
