const fs = require('fs');
let nv = fs.readFileSync('src/components/notes/NotesView.tsx', 'utf8');

if (!nv.includes('NotesSidebar')) {
  nv = nv.replace(/import \{ TipTapEditor \} from "\.\/TipTapEditor";/, 'import { TipTapEditor } from "./TipTapEditor";\nimport { NotesSidebar } from "./NotesSidebar";');
}

fs.writeFileSync('src/components/notes/NotesView.tsx', nv);
