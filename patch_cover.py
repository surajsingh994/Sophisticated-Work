import re

with open('src/pages/projects/ProjectDetails.tsx', 'r') as f:
    content = f.read()

replacement = """{/* Project Header */}
      <div className="flex-none bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 relative">
        {project.coverImage ? (
          <div className="h-32 w-full object-cover">
            <img src={project.coverImage} alt="Cover" className="w-full h-full object-cover" />
          </div>
        ) : project.brandColor ? (
          <div className="h-16 w-full" style={{ background: `linear-gradient(to right, ${project.brandColor}30, transparent)` }} />
        ) : null}
        <div className="px-8 py-6">"""

content = re.sub(r'\{\/\* Project Header \*\/\}\s*<div className="flex-none bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">\s*<div className="px-8 py-6">', replacement, content, flags=re.DOTALL)

with open('src/pages/projects/ProjectDetails.tsx', 'w') as f:
    f.write(content)
