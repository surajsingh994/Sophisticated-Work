with open("src/components/tasks/TaskRow.tsx", "r") as f:
    content = f.read()

content = content.replace(
    '  GripVertical,\n} from "lucide-react";',
    '  GripVertical,\n  Play,\n} from "lucide-react";'
)

with open("src/components/tasks/TaskRow.tsx", "w") as f:
    f.write(content)
