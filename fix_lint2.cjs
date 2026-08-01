const fs = require('fs');
let code = fs.readFileSync('src/pages/projects/ProjectDirectory.tsx', 'utf8');
code = code.replace(/DropdownMenuItem,\s*DropdownMenuItem/g, 'DropdownMenuItem');
fs.writeFileSync('src/pages/projects/ProjectDirectory.tsx', code);
