import re

with open('src/contexts/TaskContext.tsx', 'r') as f:
    content = f.read()

content = content.replace('if (inboxSection) {', 'if (todoSection) {')
content = content.replace('targetSectionId = inboxSection.id;', 'targetSectionId = todoSection.id;')
content = content.replace('if (personalInbox) {', 'if (personalTodo) {')
content = content.replace('targetPersonalSectionId = personalInbox.id;', 'targetPersonalSectionId = personalTodo.id;')

with open('src/contexts/TaskContext.tsx', 'w') as f:
    f.write(content)

