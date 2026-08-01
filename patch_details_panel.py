import re

with open('src/components/tasks/TaskDetailsPanel.tsx', 'r') as f:
    content = f.read()

target = """                      updateTask(task.id, {
                        status: e.target.value as TaskStatus,
                      })"""

replacement = """                      updateTask(task.id, {
                        status: e.target.value as TaskStatus,
                        ...(e.target.value === 'IN_PROGRESS' || e.target.value === 'TODO' ? { sectionId: '', personalSectionId: '' } : {})
                      })"""

content = content.replace(target, replacement)

with open('src/components/tasks/TaskDetailsPanel.tsx', 'w') as f:
    f.write(content)
