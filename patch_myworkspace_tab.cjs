const fs = require('fs');
let content = fs.readFileSync('src/pages/productivity/MyWorkspace.tsx', 'utf8');

content = content.replace(
  /const getInitialTab = \(\): TabView => \{/,
  `const getInitialTab = (): TabView => {
    const params = new URLSearchParams(location.search);
    if (params.get('tab') === 'notes') return 'notes';`
);

fs.writeFileSync('src/pages/productivity/MyWorkspace.tsx', content);
