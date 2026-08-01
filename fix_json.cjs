const fs = require('fs');
let content = fs.readFileSync('package.json', 'utf8');
content = content.replace(/"typescript": "~5.8.2",\s*}/, '"typescript": "~5.8.2"\n  }');
fs.writeFileSync('package.json', content);
