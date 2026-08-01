const fs = require('fs');
let sb = fs.readFileSync('src/layouts/Sidebar.tsx', 'utf8');

sb = sb.replace(
  /import \{ StickyNote, (.*) \} from "react-router-dom";/,
  'import { $1 } from "react-router-dom";\nimport { StickyNote } from "lucide-react";'
);

// If it somehow appended to react-router-dom instead, we fix it:
sb = sb.replace(/import \{ StickyNote, /g, 'import { ');
if (!sb.includes('import { StickyNote } from "lucide-react";')) {
  sb = sb.replace(/import \{ LayoutDashboard/, 'import { StickyNote, LayoutDashboard');
}

fs.writeFileSync('src/layouts/Sidebar.tsx', sb);
