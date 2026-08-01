const fs = require('fs');
let nv = fs.readFileSync('src/components/notes/NotesView.tsx', 'utf8');

// import NotesSidebar
nv = nv.replace(
  /import \{ TipTapEditor \} from "\.\/TipTapEditor";/,
  `import { TipTapEditor } from "./TipTapEditor";\nimport { NotesSidebar } from "./NotesSidebar";`
);

// replace Notes List (Hidden in Full View) block
nv = nv.replace(
  /\{\/\* Notes List \(Hidden in Full View\) \*\/\}[\s\S]*?<\/div>\s*<\/div>\s*<\/div>\s*\)\}\s*\{\/\* Main Editor Area \*\/}/,
  `{/* Notes List (Hidden in Full View) */}
        {!isFullView && (
          <NotesSidebar
            notes={notes}
            activeNote={activeNote}
            onSelectNote={setActiveNote}
            onAddNote={onAddNote}
            onAddFolder={onAddFolder}
            onUpdateNote={onUpdateNote}
            onDeleteNote={onDeleteNote}
          />
        )}
        
        {/* Main Editor Area */}`
);

fs.writeFileSync('src/components/notes/NotesView.tsx', nv);
