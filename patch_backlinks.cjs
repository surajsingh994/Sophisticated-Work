const fs = require('fs');
let nv = fs.readFileSync('src/components/notes/NotesView.tsx', 'utf8');

const backlinksBlock = `
                {/* Referenced By / Backlinks */}
                {activeNote.title && (
                  <div className="mt-12 pt-8 border-t border-gray-100 dark:border-gray-800">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-4">Referenced By</h3>
                    <div className="flex flex-col gap-2">
                      {notes.filter(n => n.id !== activeNote.id && n.content && n.content.toLowerCase().includes(activeNote.title.toLowerCase())).length === 0 ? (
                        <p className="text-sm text-gray-500">No references found.</p>
                      ) : (
                        notes.filter(n => n.id !== activeNote.id && n.content && n.content.toLowerCase().includes(activeNote.title.toLowerCase())).map(n => (
                          <div key={n.id} className="text-sm text-gray-600 dark:text-gray-400 cursor-pointer hover:text-primary-600 flex items-center gap-2" onClick={() => setActiveNote(n)}>
                            <FileText className="w-3.5 h-3.5" /> {n.title || 'Untitled'}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
`;

nv = nv.replace(
  /<TipTapEditor/,
  `<TipTapEditor`
);

// I want to insert it AFTER TipTapEditor, which is inside <div className="flex-1 relative"> 
// So let's just find <TipTapEditor ... /> </div> and insert it.
nv = nv.replace(
  /                  \/>\n                  <\/div>/,
  `                  />\n                  ${backlinksBlock}\n                  </div>`
);

fs.writeFileSync('src/components/notes/NotesView.tsx', nv);
