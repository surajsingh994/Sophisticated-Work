import re

with open('src/pages/projects/ProjectDirectory.tsx', 'r') as f:
    content = f.read()

# Replace emerald with primary
content = content.replace('emerald', 'primary')

with open('src/pages/projects/ProjectDirectory.tsx', 'w') as f:
    f.write(content)
