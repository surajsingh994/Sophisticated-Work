import re

with open("src/components/projects/ProjectCard.tsx", "r") as f:
    content = f.read()

content = content.replace("project.coverUrl ?", "(project as any).coverUrl ?")
content = content.replace("src={project.coverUrl}", "src={(project as any).coverUrl}")

with open("src/components/projects/ProjectCard.tsx", "w") as f:
    f.write(content)

with open("src/pages/teams/TeamDashboard.tsx", "r") as f:
    content = f.read()

content = content.replace('viewMode="grid"', 'viewMode="compact"')

with open("src/pages/teams/TeamDashboard.tsx", "w") as f:
    f.write(content)

