const fs = require('fs');
let content = fs.readFileSync('src/pages/productivity/MyWorkspace.tsx', 'utf8');

content = content.replace(
  /useEffect\(\(\) => \{\n    if \(location\.pathname === "\/tasks" \|\| location\.pathname\.includes\("\/tasks\/my-tasks"\)\) \{\n      setActiveTab\("tasks"\);\n    \} else \{\n      setActiveTab\("dashboard"\);\n    \}\n  \}, \[location\.pathname\]\);/,
  `useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('tab') === 'notes') {
      setActiveTab('notes');
      return;
    }
    if (location.pathname === "/tasks" || location.pathname.includes("/tasks/my-tasks")) {
      setActiveTab("tasks");
    } else {
      setActiveTab("dashboard");
    }
  }, [location.pathname, location.search]);`
);

fs.writeFileSync('src/pages/productivity/MyWorkspace.tsx', content);
