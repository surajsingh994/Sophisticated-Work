const fs = require('fs');
let nv = fs.readFileSync('src/components/notes/NotesView.tsx', 'utf8');

const metadataBlock = `
                {/* Document Metadata Area */}
                <div className="mb-8 border border-gray-100 dark:border-gray-800 rounded-lg p-4 bg-gray-50/50 dark:bg-gray-800/50 flex flex-wrap gap-4 text-sm">
                  <div className="flex flex-col gap-1 w-48">
                    <span className="text-xs text-gray-500 font-medium uppercase tracking-wider">Status</span>
                    <select 
                      className="bg-transparent border border-gray-200 dark:border-gray-700 rounded p-1 text-sm focus:outline-none"
                      value={activeNote.status || 'Draft'}
                      onChange={(e) => onUpdateNote(activeNote.id, { status: e.target.value })}
                    >
                      <option>Draft</option>
                      <option>In Review</option>
                      <option>Approved</option>
                      <option>Archived</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-1 w-48">
                    <span className="text-xs text-gray-500 font-medium uppercase tracking-wider">Owner</span>
                    <input 
                      type="text" 
                      className="bg-transparent border border-gray-200 dark:border-gray-700 rounded p-1 text-sm focus:outline-none"
                      placeholder="e.g. Alice"
                      value={activeNote.owner || ''}
                      onChange={(e) => onUpdateNote(activeNote.id, { owner: e.target.value })}
                    />
                  </div>
                  <div className="flex flex-col gap-1 w-48">
                    <span className="text-xs text-gray-500 font-medium uppercase tracking-wider">Tags</span>
                    <input 
                      type="text" 
                      className="bg-transparent border border-gray-200 dark:border-gray-700 rounded p-1 text-sm focus:outline-none"
                      placeholder="tag1, tag2..."
                      value={(activeNote.tags || []).join(', ')}
                      onChange={(e) => onUpdateNote(activeNote.id, { tags: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
                    />
                  </div>
                  <div className="flex flex-col gap-1 w-48">
                    <span className="text-xs text-gray-500 font-medium uppercase tracking-wider">Space</span>
                    <span className="p-1 font-medium text-gray-700 dark:text-gray-300">{activeNote.space || 'Workspace'}</span>
                  </div>
                </div>
`;

if (!nv.includes('Document Metadata Area')) {
  nv = nv.replace(
    /<input\s*type="text"\s*value=\{activeNote\.title \|\| ""\}\s*onChange=\{\(e\) => onUpdateNote\(activeNote\.id, \{ title: e\.target\.value \}\)\}\s*className="text-4xl font-bold bg-transparent border-none focus:outline-none focus:ring-0 placeholder-gray-300 dark:placeholder-gray-700 mb-6 w-full"\s*placeholder="Untitled Note"\s*\/>/,
    `${metadataBlock}\n                <input \n                  type="text" \n                  value={activeNote.title || ""} \n                  onChange={(e) => onUpdateNote(activeNote.id, { title: e.target.value })} \n                  className="text-4xl font-bold bg-transparent border-none focus:outline-none focus:ring-0 placeholder-gray-300 dark:placeholder-gray-700 mb-6 w-full" \n                  placeholder="Untitled Note" \n                />`
  );
}

fs.writeFileSync('src/components/notes/NotesView.tsx', nv);
