const fs = require('fs');
let nv = fs.readFileSync('src/components/notes/NotesView.tsx', 'utf8');

const coverBlock = `
                {/* Cover & Icon */}
                <div className="flex items-center gap-4 mb-4 mt-2">
                  <div className="relative group">
                    <span className="text-5xl cursor-pointer" onClick={() => {
                       const i = prompt('Enter an emoji icon:', activeNote.icon || '📄');
                       if (i !== null) onUpdateNote(activeNote.id, { icon: i });
                    }}>
                      {activeNote.icon || '📄'}
                    </span>
                    <div className="absolute inset-0 bg-black/50 hidden group-hover:flex items-center justify-center rounded-lg text-white text-xs pointer-events-none">Edit</div>
                  </div>
                </div>
`;

nv = nv.replace(
  /                  <input \n                  type="text" \n                  value=\{activeNote\.title/,
  `${coverBlock}\n                  <input \n                  type="text" \n                  value={activeNote.title`
);

fs.writeFileSync('src/components/notes/NotesView.tsx', nv);
