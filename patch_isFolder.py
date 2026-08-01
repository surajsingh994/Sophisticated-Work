import re

with open('src/components/knowledge/KnowledgeTree.tsx', 'r') as f:
    content = f.read()

content = content.replace('n.type !== "FOLDER"', '!n.isFolder')

with open('src/components/knowledge/KnowledgeTree.tsx', 'w') as f:
    f.write(content)

