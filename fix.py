import re
with open("src/pages/projects/ProjectDirectory.tsx", "r") as f:
    content = f.read()
content = content.replace('<div className="flex flex-col min-h-full bg-[#FAFAFA] dark:bg-[#0a0a0a]">', '<div className="min-h-full bg-[#FAFAFA] dark:bg-[#0a0a0a]">')
with open("src/pages/projects/ProjectDirectory.tsx", "w") as f:
    f.write(content)
