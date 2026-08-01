import re

with open("src/pages/productivity/ExecutionMode.tsx", "r") as f:
    content = f.read()

enter_code = """
      if (e.key === "Enter" && isExecutionModeActive && !isRunning && !showQuickCapture && document.activeElement?.tagName !== "TEXTAREA" && document.activeElement?.tagName !== "INPUT") {
        e.preventDefault();
        setIsRunning(true);
      }
"""

content = content.replace(
    '// Space for pause/resume',
    enter_code + '\n      // Space for pause/resume'
)

with open("src/pages/productivity/ExecutionMode.tsx", "w") as f:
    f.write(content)
