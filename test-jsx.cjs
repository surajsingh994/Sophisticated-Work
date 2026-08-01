const fs = require('fs');
const content = fs.readFileSync('src/pages/projects/ProjectCopilot.tsx', 'utf-8');
let openCount = 0;
let tags = [];
const matches = content.matchAll(/<\/?div[^>]*>/g);
for (const match of matches) {
  if (match[0].startsWith('</')) {
    openCount--;
    tags.pop();
  } else if (!match[0].endsWith('/>')) {
    openCount++;
    tags.push(match[0]);
  }
}
console.log('Open count:', openCount);
console.log('Unclosed tags:', tags.slice(-5));
