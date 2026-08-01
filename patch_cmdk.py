import re

with open("src/pages/productivity/ExecutionMode.tsx", "r") as f:
    content = f.read()

cmdk_code = """
      if ((e.metaKey || e.ctrlKey) && e.key === "k" && isExecutionModeActive) {
        e.preventDefault();
        setActiveTaskId(null);
        setIsRunning(false);
        toggleExecutionMode();
      }
"""

content = content.replace(
    '// Cmd/Ctrl + J for Quick Capture',
    cmdk_code + '\n      // Cmd/Ctrl + J for Quick Capture'
)

with open("src/pages/productivity/ExecutionMode.tsx", "w") as f:
    f.write(content)
