import re

with open('src/contexts/TaskContext.tsx', 'r') as f:
    content = f.read()

content = content.replace('s.name.toLowerCase() === "inbox"', 's.name.toLowerCase() === "to do"')
content = content.replace('// Auto-place in Inbox if no section selected', '// Auto-place in To Do if no section selected')
content = content.replace('const inboxSection = sections.find', 'const todoSection = sections.find')
content = content.replace('if (inboxSection) {\\n         targetSectionId = inboxSection.id;\\n       }', 'if (todoSection) {\\n         targetSectionId = todoSection.id;\\n       }')

content = content.replace('const personalInbox = sections.find', 'const personalTodo = sections.find')
content = content.replace('if (personalInbox) {\\n         targetPersonalSectionId = personalInbox.id;\\n       }', 'if (personalTodo) {\\n         targetPersonalSectionId = personalTodo.id;\\n       }')

with open('src/contexts/TaskContext.tsx', 'w') as f:
    f.write(content)

