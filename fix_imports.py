import re

with open("src/pages/projects/ProjectDirectory.tsx", "r") as f:
    content = f.read()

content = re.sub(
    r'import \{\s*LayoutGrid,',
    'import {\\n  LayoutGrid,\\n  LayoutDashboard,\\n  Table as TableIcon,\\n  Image as ImageIcon,',
    content
)

with open("src/pages/projects/ProjectDirectory.tsx", "w") as f:
    f.write(content)
