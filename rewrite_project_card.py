import re

with open("src/components/projects/ProjectCard.tsx", "r") as f:
    content = f.read()

# Replace interface and viewMode type
content = re.sub(
    r'viewMode\?:\s*"[^"]+"\s*\|\s*"[^"]+"\s*\|\s*"[^"]+"\s*\|\s*"[^"]+"\s*\|\s*"[^"]+";',
    'viewMode?: "executive" | "compact" | "portfolio" | "table" | "gallery";',
    content
)

content = re.sub(
    r'export function ProjectCard\(\{ project, viewMode = "grid" \}: ProjectCardProps\) \{',
    'export function ProjectCard({ project, viewMode = "executive" }: ProjectCardProps) {',
    content
)

with open("src/components/projects/ProjectCard.tsx", "w") as f:
    f.write(content)
