import re

with open("src/components/tasks/TaskRow.tsx", "r") as f:
    content = f.read()

if 'useProductivity' not in content:
    content = content.replace(
        'import { useTasks } from "../../contexts/TaskContext";',
        'import { useTasks } from "../../contexts/TaskContext";\nimport { useProductivity } from "../../contexts/ProductivityContext";'
    )
if 'Play' not in content:
    content = content.replace(
        'import { CheckCircle2, GripVertical, Calendar, MoreHorizontal',
        'import { CheckCircle2, GripVertical, Calendar, MoreHorizontal, Play'
    )

if 'startExecutionSession' not in content:
    content = content.replace(
        'const { completeTask } = useTaskCompletion();',
        'const { completeTask } = useTaskCompletion();\n  const { startExecutionSession } = useProductivity();'
    )

button_code = """
        <button
          onClick={(e) => {
            e.stopPropagation();
            startExecutionSession(task.id);
          }}
          title="Execute this task"
          className="p-1 mr-1 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <Play className="w-4 h-4" />
        </button>
        <DropdownMenu>
"""

content = content.replace(
    '<DropdownMenu>',
    button_code,
    1 # replace first match if we can just be careful, but we only expect one at the end. Actually let's use a more specific replace.
)

with open("src/components/tasks/TaskRow.tsx", "w") as f:
    f.write(content)
