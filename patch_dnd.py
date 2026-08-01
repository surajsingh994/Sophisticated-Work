import re

with open('src/hooks/useTaskDragAndDrop.ts', 'r') as f:
    content = f.read()

target = """    } else {
      (updates as any)[sectionIdKey] = newSectionId === "unassigned" ? null : newSectionId;
      updates.isArchived = false;
      (updates as any).archived = false;
      
      const task = Object.values(tasksBySection).flat().find(t => t?.id === draggableId);
      if (task?.status === "COMPLETED" || (task as any).completed) { 
         updates.status = "IN_PROGRESS";
         (updates as any).completed = false;
      }
    }"""

replacement = """    } else if (newSectionId === "todo") {
      updates.status = "TODO";
      (updates as any).completed = false;
      updates.isArchived = false;
      (updates as any).archived = false;
    } else if (newSectionId === "in_progress") {
      updates.status = "IN_PROGRESS";
      (updates as any).completed = false;
      updates.isArchived = false;
      (updates as any).archived = false;
    } else {
      (updates as any)[sectionIdKey] = newSectionId === "unassigned" ? null : newSectionId;
      updates.isArchived = false;
      (updates as any).archived = false;
      
      const task = Object.values(tasksBySection).flat().find(t => t?.id === draggableId);
      if (task?.status === "COMPLETED" || (task as any).completed) { 
         updates.status = "IN_PROGRESS";
         (updates as any).completed = false;
      }
    }"""

content = content.replace(target, replacement)

with open('src/hooks/useTaskDragAndDrop.ts', 'w') as f:
    f.write(content)

