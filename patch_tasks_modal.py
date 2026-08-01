import re

with open('src/pages/projects/ProjectTasks.tsx', 'r') as f:
    content = f.read()

content = content.replace("const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);", "const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);\n  const [defaultSectionId, setDefaultSectionId] = useState<string | undefined>(undefined);")

content = content.replace("onClick={() => setIsCreateModalOpen(true)}", "onClick={() => { setDefaultSectionId(undefined); setIsCreateModalOpen(true); }}")

content = content.replace("<TaskList", "<TaskList\n                  onCreateTaskInSection={(sectionId) => { setDefaultSectionId(sectionId); setIsCreateModalOpen(true); }}")

content = content.replace("<CreateTaskModal\n        isOpen={isCreateModalOpen}\n        onClose={() => setIsCreateModalOpen(false)}\n        project={project}\n      />", "<CreateTaskModal\n        isOpen={isCreateModalOpen}\n        onClose={() => setIsCreateModalOpen(false)}\n        project={project}\n        defaultSectionId={defaultSectionId}\n      />")

with open('src/pages/projects/ProjectTasks.tsx', 'w') as f:
    f.write(content)
