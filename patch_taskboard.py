import re

with open('src/components/tasks/TaskBoard.tsx', 'r') as f:
    content = f.read()

target = """  tasksBySectionRaw.set("unassigned", []);
  tasksBySectionRaw.set("virtual-completed", []);
  
  tasks.forEach((task) => {
    if (task.status === "COMPLETED" || (task as any).completed) {
      tasksBySectionRaw.get("virtual-completed")!.push(task);
    } else if (task.sectionId && tasksBySectionRaw.has(task.sectionId)) {
      tasksBySectionRaw.get(task.sectionId)!.push(task);
    } else {
      tasksBySectionRaw.get("unassigned")!.push(task);
    }
  });"""

replacement = """  tasksBySectionRaw.set("unassigned", []);
  
  tasks.forEach((task) => {
    if (task.sectionId && tasksBySectionRaw.has(task.sectionId)) {
      tasksBySectionRaw.get(task.sectionId)!.push(task);
    } else {
      tasksBySectionRaw.get("unassigned")!.push(task);
    }
  });"""

content = content.replace(target, replacement)

target2 = """                 {renderColumn("virtual-completed", "Completed", -1, false)}"""
replacement2 = """"""
content = content.replace(target2, replacement2)

with open('src/components/tasks/TaskBoard.tsx', 'w') as f:
    f.write(content)

