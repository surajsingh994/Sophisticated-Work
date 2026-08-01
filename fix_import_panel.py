with open("src/components/tasks/TaskDetailsPanel.tsx", "r") as f:
    content = f.read()

content = content.replace(
    '  AlertCircle,\n} from "lucide-react";',
    '  AlertCircle,\n  Play,\n} from "lucide-react";'
)

with open("src/components/tasks/TaskDetailsPanel.tsx", "w") as f:
    f.write(content)
