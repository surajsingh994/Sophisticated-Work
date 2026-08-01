const fs = require('fs');
let nv = fs.readFileSync('src/components/notes/NotesView.tsx', 'utf8');

const breadcrumbUI = `
                  <div className="flex items-center justify-between w-full mb-4 px-10 pt-6">
                    <div className="flex items-center text-sm text-gray-500 gap-2">
                      {getBreadcrumbs(activeNote.id).map((crumb, idx, arr) => (
                        <React.Fragment key={crumb.id}>
                          <span className="hover:text-gray-900 dark:hover:text-gray-100 cursor-pointer" onClick={() => setActiveNote(crumb)}>
                            {crumb.title || 'Untitled'}
                          </span>
                          {idx < arr.length - 1 && <ChevronRight className="w-3.5 h-3.5 text-gray-400" />}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
`;

nv = nv.replace(
  /<div\s*className=\{cn\(\s*"w-full transition-all duration-300 shrink-0",\s*isFullView\s*\?\s*"max-w-\[850px\] mx-auto px-10 pt-16"\s*:\s*"px-8 pt-8",\s*\)\}\s*>/,
  `${breadcrumbUI}\n                <div\n                  className={cn(\n                    "w-full transition-all duration-300 shrink-0",\n                    isFullView\n                      ? "max-w-[850px] mx-auto px-10 pt-6"\n                      : "px-8 pt-2",\n                  )}\n                >`
);

fs.writeFileSync('src/components/notes/NotesView.tsx', nv);
