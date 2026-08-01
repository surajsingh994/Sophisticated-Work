import re

with open("src/pages/productivity/ExecutionMode.tsx", "r") as f:
    content = f.read()

content = content.replace(
    'const { isExecutionModeActive, toggleExecutionMode } = useProductivity();',
    'const { isExecutionModeActive, toggleExecutionMode, executionTaskId } = useProductivity();'
)

# Insert effect to handle external start
effect_code = """
  useEffect(() => {
    if (executionTaskId && isExecutionModeActive) {
      setActiveTaskId(executionTaskId);
      setIsRunning(true);
      setMode("FOCUS");
    }
  }, [executionTaskId, isExecutionModeActive]);
"""

content = content.replace(
    '// Restore state from local storage on mount',
    effect_code + '\n  // Restore state from local storage on mount'
)

with open("src/pages/productivity/ExecutionMode.tsx", "w") as f:
    f.write(content)
