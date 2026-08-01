import re

with open('src/pages/productivity/MyTasks.tsx', 'r') as f:
    content = f.read()

state_target = """  const [collapsedSections, setCollapsedSections] = useState<Set<string>>(new Set(["completed", "archived"]));"""
state_replacement = """  const [collapsedSections, setCollapsedSections] = useState<Set<string>>(new Set(["completed", "archived"]));
  const [showArchived, setShowArchived] = useState(false);"""

content = content.replace(state_target, state_replacement)

# Make archived a section dynamically when shown
all_sections_target = """  const allSectionsRaw = [
    { id: "todo", name: "To Do", isSystem: true, projectId: "", order: 0 },
    { id: "in_progress", name: "In Progress", isSystem: true, projectId: "", order: 1 },
    ...customSections.map((s, i) => ({ id: s.id, name: s.name, isSystem: false, projectId: "", order: 2 + i })),
    { id: "completed", name: "Completed", isSystem: true, projectId: "", order: 998 }
  ];"""
  
all_sections_replacement = """  const allSectionsRaw = [
    { id: "todo", name: "To Do", isSystem: true, projectId: "", order: 0 },
    { id: "in_progress", name: "In Progress", isSystem: true, projectId: "", order: 1 },
    ...customSections.map((s, i) => ({ id: s.id, name: s.name, isSystem: false, projectId: "", order: 2 + i })),
    { id: "completed", name: "Completed", isSystem: true, projectId: "", order: 998 },
    ...(showArchived ? [{ id: "archived", name: "Archived", isSystem: true, projectId: "", order: 999 }] : [])
  ];"""
  
content = content.replace(all_sections_target, all_sections_replacement)

action_target = """              <DropdownMenuItem onClick={() => {}}>
                Archived Tasks
              </DropdownMenuItem>"""
action_replacement = """              <DropdownMenuItem onClick={() => setShowArchived(!showArchived)}>
                {showArchived ? "Hide Archived Tasks" : "Show Archived Tasks"}
              </DropdownMenuItem>"""

content = content.replace(action_target, action_replacement)

with open('src/pages/productivity/MyTasks.tsx', 'w') as f:
    f.write(content)

