const fs = require('fs');
let nv = fs.readFileSync('src/components/notes/NotesView.tsx', 'utf8');

if (!nv.includes('Eye,')) {
    nv = nv.replace(/import \{/, 'import { Eye,');
}

fs.writeFileSync('src/components/notes/NotesView.tsx', nv);
