const fs = require('fs');
let nv = fs.readFileSync('src/components/notes/NotesView.tsx', 'utf8');

nv = nv.replace(
  /          <\/div>\n        <\/div>\n          \) : \(/,
  `          </div>\n        </div>\n        </>\n          ) : (`
);
fs.writeFileSync('src/components/notes/NotesView.tsx', nv);
