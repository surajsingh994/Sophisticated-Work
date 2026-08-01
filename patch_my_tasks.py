import re

with open('src/pages/productivity/MyTasks.tsx', 'r') as f:
    content = f.read()

all_sections_target = """  const allSectionsRaw = [
    { id: "working_on", name: "Working On", isSystem: true, projectId: "", order: 0 },
    { id: "today", name: "To Do", isSystem: true, projectId: "", order: 1 },
    { id: "upcoming", name: "Upcoming", isSystem: true, projectId: "", order: 2 },
    ...customSections.map((s, i) => ({ id: s.id, name: s.name, isSystem: false, projectId: "", order: 3 + i })),
    { id: "completed", name: "Completed", isSystem: true, projectId: "", order: 998 },
    { id: "archived", name: "Archived", isSystem: true, projectId: "", order: 999 }
  ];"""

all_sections_replacement = """  const allSectionsRaw = [
    { id: "todo", name: "To Do", isSystem: true, projectId: "", order: 0 },
    { id: "in_progress", name: "In Progress", isSystem: true, projectId: "", order: 1 },
    ...customSections.map((s, i) => ({ id: s.id, name: s.name, isSystem: false, projectId: "", order: 2 + i })),
    { id: "completed", name: "Completed", isSystem: true, projectId: "", order: 998 }
  ];"""

content = content.replace(all_sections_target, all_sections_replacement)

get_section_id_target = """  const getTaskSectionId = (task: Task) => {
    if (task.isArchived || (task as any).archived) return "archived";
    if (task.status === "COMPLETED" || (task as any).completed) return "completed";
    
    if (task.personalSectionId && allSections.find(c => c.id === task.personalSectionId)) { 
       return task.personalSectionId;
    }
    
    // Auto placement
    if (task.dueDate) {
      const due = new Date(task.dueDate);
      const today = new Date();
      if (due.setHours(0,0,0,0) <= today.setHours(0,0,0,0)) return "today";
      return "upcoming";
    }
    return "upcoming";
  };"""

get_section_id_replacement = """  const getTaskSectionId = (task: Task) => {
    if (task.isArchived || (task as any).archived) return "archived";
    if (task.status === "COMPLETED" || (task as any).completed) return "completed";
    
    if (task.personalSectionId && allSections.find(c => c.id === task.personalSectionId)) { 
       return task.personalSectionId;
    }
    
    if (task.status === "IN_PROGRESS") return "in_progress";
    
    return "todo";
  };"""

content = content.replace(get_section_id_target, get_section_id_replacement)

with open('src/pages/productivity/MyTasks.tsx', 'w') as f:
    f.write(content)

