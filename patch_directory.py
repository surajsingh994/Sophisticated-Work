import re

with open("src/pages/projects/ProjectDirectory.tsx", "r") as f:
    content = f.read()

# Replace viewMode state initialization
content = re.sub(
    r'const \[viewMode, setViewMode\] = useState<"grid" \| "list" \| "compact" \| "kanban" \| "table">.*?;',
    'const [viewMode, setViewMode] = useState<"executive" | "compact" | "portfolio" | "table" | "gallery">("executive");',
    content
)

with open("src/pages/projects/ProjectDirectory.tsx", "w") as f:
    f.write(content)
