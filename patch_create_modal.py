import re

with open('src/components/tasks/CreateTaskModal.tsx', 'r') as f:
    content = f.read()

content = content.replace("interface CreateTaskModalProps {\n  isOpen: boolean;\n  onClose: () => void;\n  project?: Project;\n}", "interface CreateTaskModalProps {\n  isOpen: boolean;\n  onClose: () => void;\n  project?: Project;\n  defaultSectionId?: string;\n}")

content = content.replace("export function CreateTaskModal({ isOpen, onClose, project }: CreateTaskModalProps) {", "export function CreateTaskModal({ isOpen, onClose, project, defaultSectionId }: CreateTaskModalProps) {")

content = content.replace("const [sectionId, setSectionId] = useState<string>(\"\");", "const [sectionId, setSectionId] = useState<string>(defaultSectionId || \"\");\n  useEffect(() => { if (isOpen && defaultSectionId) setSectionId(defaultSectionId); }, [isOpen, defaultSectionId]);")

with open('src/components/tasks/CreateTaskModal.tsx', 'w') as f:
    f.write(content)
