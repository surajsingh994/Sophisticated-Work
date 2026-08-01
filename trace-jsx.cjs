const fs = require('fs');
const content = fs.readFileSync('src/pages/projects/ProjectCopilot.tsx', 'utf-8');
const lines = content.split('\n');

let openCount = 0;
for (let i = 0; i < lines.length; i++) {
  const matches = lines[i].matchAll(/<\/?div[^>]*>/g);
  for (const match of matches) {
    if (match[0].startsWith('</')) {
      openCount--;
      console.log(`[Line ${i+1}] CLOSE - count: ${openCount}`);
    } else if (!match[0].endsWith('/>')) {
      openCount++;
      console.log(`[Line ${i+1}] OPEN - count: ${openCount} -> ${match[0].substring(0, 50)}`);
    }
  }
}
