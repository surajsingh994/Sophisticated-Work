const fs = require('fs');
let code = fs.readFileSync('src/components/projects/ProjectCard.tsx', 'utf8');
code = code.replace(/<AvatarImage src={owner\.photoURL} \/>/g, '<AvatarImage src={owner.photoURL || undefined} />');
code = code.replace(/<AvatarImage src={m\.photoURL} \/>/g, '<AvatarImage src={m.photoURL || undefined} />');
fs.writeFileSync('src/components/projects/ProjectCard.tsx', code);
