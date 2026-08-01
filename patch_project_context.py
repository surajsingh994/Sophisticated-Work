import re

with open('src/contexts/ProjectContext.tsx', 'r') as f:
    content = f.read()

target = """    const defaultSections = [
      { name: "Inbox", order: 1000 },
      { name: "To Do", order: 2000 },
      { name: "In Progress", order: 3000 },
      { name: "Waiting", order: 4000 },
      { name: "Completed", order: 5000, isSystem: true },
      { name: "Archived", order: 6000, isSystem: true },
    ];"""

replacement = """    const defaultSections = [
      { name: "To Do", order: 1000 },
      { name: "In Progress", order: 2000 },
      { name: "Completed", order: 3000 },
    ];"""

content = content.replace(target, replacement)

with open('src/contexts/ProjectContext.tsx', 'w') as f:
    f.write(content)

