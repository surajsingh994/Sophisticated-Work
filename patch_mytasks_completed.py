import re

with open('src/pages/productivity/MyTasks.tsx', 'r') as f:
    content = f.read()

target = """                    if (sectionTasks.length === 0 && section.id === "completed") {
                      return null; // hide if empty
                    }"""

replacement = """                    // if (sectionTasks.length === 0 && section.id === "completed") {
                    //  return null; // hide if empty
                    // }"""

content = content.replace(target, replacement)

with open('src/pages/productivity/MyTasks.tsx', 'w') as f:
    f.write(content)
