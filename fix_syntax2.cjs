const fs = require('fs');
let nv = fs.readFileSync('src/components/notes/NotesView.tsx', 'utf8');

const badPart = `          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
              <StickyNote className="w-12 h-12 mb-4 text-gray-300 dark:text-gray-700" />
              <p>Select a note or create a new one</p>
            </div>
          )}
        </div>
      </div>
      <VersionHistorySidebar`;

const goodPart = `          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
              <StickyNote className="w-12 h-12 mb-4 text-gray-300 dark:text-gray-700" />
              <p>Select a note or create a new one</p>
            </div>
          )}
        </div>
      </div>
      <VersionHistorySidebar`;

// Oh wait, I didn't see the exact syntax error. Let's just do a sed on the bottom
