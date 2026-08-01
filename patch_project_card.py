import re

with open('src/components/projects/ProjectCard.tsx', 'r') as f:
    content = f.read()

# Replace emerald with primary
content = content.replace('emerald', 'primary')

with open('src/components/projects/ProjectCard.tsx', 'w') as f:
    f.write(content)
