import re

with open("src/components/tasks/TaskDetailsPanel.tsx", "r") as f:
    content = f.read()

# Add import for Play icon and useProductivity
if 'useProductivity' not in content:
    content = content.replace(
        'import { useTasks } from "../../contexts/TaskContext";',
        'import { useTasks } from "../../contexts/TaskContext";\nimport { useProductivity } from "../../contexts/ProductivityContext";'
    )
if 'Play' not in content:
    content = content.replace(
        'Star, X, Check, Search, MapPin, Layers, Layout, Video, Upload',
        'Star, X, Check, Search, MapPin, Layers, Layout, Video, Upload, Play'
    )
if 'Play' not in content:
    content = content.replace(
        'import { Star, X',
        'import { Play, Star, X'
    )

if 'startExecutionSession' not in content:
    content = content.replace(
        'const { completeTask } = useTaskCompletion();',
        'const { completeTask } = useTaskCompletion();\n  const { startExecutionSession } = useProductivity();'
    )

button_code = """
          <button
            onClick={() => startExecutionSession(task.id)}
            title="Execute this task"
            className="p-1.5 rounded hover:bg-primary-50 hover:text-primary-600 transition-colors mr-1"
          >
            <Play className="w-4 h-4" />
          </button>
"""

content = content.replace(
    '<div className="flex items-center gap-1 text-gray-400">',
    '<div className="flex items-center gap-1 text-gray-400">\n' + button_code
)

with open("src/components/tasks/TaskDetailsPanel.tsx", "w") as f:
    f.write(content)
