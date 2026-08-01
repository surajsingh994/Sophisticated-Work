import re

with open("src/contexts/ProductivityContext.tsx", "r") as f:
    content = f.read()

content = content.replace(
    'isExecutionModeActive: boolean;\n  toggleExecutionMode: () => void;',
    'isExecutionModeActive: boolean;\n  toggleExecutionMode: () => void;\n  executionTaskId: string | null;\n  startExecutionSession: (taskId: string) => void;'
)

content = content.replace(
    'const [isExecutionModeActive, setIsExecutionModeActive] = useState(false);',
    'const [isExecutionModeActive, setIsExecutionModeActive] = useState(false);\n  const [executionTaskId, setExecutionTaskId] = useState<string | null>(null);\n\n  const startExecutionSession = (taskId: string) => {\n    setExecutionTaskId(taskId);\n    setIsExecutionModeActive(true);\n  };'
)

content = content.replace(
    'toggleExecutionMode,\n      }}',
    'toggleExecutionMode,\n        executionTaskId,\n        startExecutionSession,\n      }}'
)

with open("src/contexts/ProductivityContext.tsx", "w") as f:
    f.write(content)
