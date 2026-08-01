const fs = require('fs');
let nv = fs.readFileSync('src/components/notes/NotesView.tsx', 'utf8');

// replace Notes List (Hidden in Full View) block
nv = nv.replace(
  /\{\/\* Notes List \(Hidden in Full View\) \*\/\}[\s\S]*?\{\/\* Note Editor Area \*\/}/,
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
        
        {/* Note Editor Area */}`
);

fs.writeFileSync('src/components/notes/NotesView.tsx', nv);
