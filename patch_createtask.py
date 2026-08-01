import re

with open('src/components/tasks/CreateTaskModal.tsx', 'r') as f:
    content = f.read()

target = 'const [assigneeId, setAssigneeId] = useState<string>(user?.id || "");'
replacement = 'const [assigneeId, setAssigneeId] = useState<string>("");'
content = content.replace(target, replacement)

with open('src/components/tasks/CreateTaskModal.tsx', 'w') as f:
    f.write(content)
