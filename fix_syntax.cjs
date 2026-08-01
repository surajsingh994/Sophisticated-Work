const fs = require('fs');
let nv = fs.readFileSync('src/components/notes/NotesView.tsx', 'utf8');

const badPart = `          </div>
        </div>
        
        {showTOC && activeNote && (
          <div className="w-64 border-l border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 overflow-y-auto">
            <h3 className="font-semibold text-sm text-gray-900 dark:text-gray-100 mb-4">Table of Contents</h3>
            <div className="space-y-1">
              {Array.from(new DOMParser().parseFromString(activeNote.content || '', 'text/html').querySelectorAll('h1, h2, h3')).map((heading, i) => {
                const level = parseInt(heading.tagName.substring(1));
                return (
                  <div 
                    key={i} 
                    className={\`text-sm text-gray-600 dark:text-gray-400 cursor-pointer hover:text-primary-600 dark:hover:text-primary-400 truncate \${level === 1 ? 'font-medium text-gray-800 dark:text-gray-200' : ''}\`}
                    style={{ paddingLeft: \`\${(level - 1) * 12}px\` }}
                    onClick={() => {
                      // Simple scroll to element in TipTap editor by matching text content
                      const elements = Array.from(document.querySelectorAll('.ProseMirror h1, .ProseMirror h2, .ProseMirror h3'));
                      const target = elements.find(el => el.textContent === heading.textContent);
                      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }}
                  >
                    {heading.textContent}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
      </div>
    </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
              <StickyNote className="w-12 h-12 mb-4 text-gray-300 dark:text-gray-700" />
              <p>Select a note or create a new one</p>
            </div>
          )}
        </div>
      </div>`;

const goodPart = `          </div>
        </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
              <StickyNote className="w-12 h-12 mb-4 text-gray-300 dark:text-gray-700" />
              <p>Select a note or create a new one</p>
            </div>
          )}
        </div>
      </div>`;

nv = nv.replace(badPart, goodPart);
fs.writeFileSync('src/components/notes/NotesView.tsx', nv);
