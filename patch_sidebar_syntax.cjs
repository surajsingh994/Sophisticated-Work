const fs = require('fs');
let sb = fs.readFileSync('src/components/notes/NotesSidebar.tsx', 'utf8');

sb = sb.replace(
  /paddingLeft: \\\`\\\\\$\\{depth \* 12 \+ 8\\}px\\\`/,
  'paddingLeft: `${depth * 12 + 8}px`'
);

fs.writeFileSync('src/components/notes/NotesSidebar.tsx', sb);
