import re

with open('src/contexts/TaskContext.tsx', 'r') as f:
    content = f.read()

target = """    // Enforce "Completed" section auto-routing
    if (updates.status === "COMPLETED" && existingTask?.status !== "COMPLETED") { 
       // Do nothing to sections, relying on virtual views
    }"""

replacement = """    // Auto-route sections based on status for default sections
    if (updates.status && existingTask?.projectId) {
       const pSections = sections.filter(s => s.projectId === existingTask.projectId);
       if (updates.status === "COMPLETED") {
          const compSec = pSections.find(s => s.name === "Completed");
          if (compSec) updates.sectionId = compSec.id;
       } else if (updates.status === "IN_PROGRESS") {
          const inProgSec = pSections.find(s => s.name === "In Progress");
          if (inProgSec) updates.sectionId = inProgSec.id;
       } else if (updates.status === "TODO") {
          const todoSec = pSections.find(s => s.name === "To Do");
          if (todoSec) updates.sectionId = todoSec.id;
       }
    }
    
    // Auto-route for personal sections
    if (updates.status && (!existingTask?.projectId || existingTask?.projectId === "personal")) {
       const pSections = sections.filter(s => s.projectId === "personal" && s.userId === user.id);
       if (updates.status === "COMPLETED") {
          const compSec = pSections.find(s => s.name === "Completed");
          if (compSec) updates.personalSectionId = compSec.id;
       } else if (updates.status === "IN_PROGRESS") {
          const inProgSec = pSections.find(s => s.name === "In Progress");
          if (inProgSec) updates.personalSectionId = inProgSec.id;
       } else if (updates.status === "TODO") {
          const todoSec = pSections.find(s => s.name === "To Do");
          if (todoSec) updates.personalSectionId = todoSec.id;
       }
    }"""

content = content.replace(target, replacement)

with open('src/contexts/TaskContext.tsx', 'w') as f:
    f.write(content)

