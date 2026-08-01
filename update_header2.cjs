const fs = require('fs');

let code = fs.readFileSync('src/pages/projects/ProjectDetails.tsx', 'utf8');

code = code.replace(
  'const { user } = useAuth();',
  'const { user } = useAuth();\n  const { getMember } = useMembers();'
);

fs.writeFileSync('src/pages/projects/ProjectDetails.tsx', code);
