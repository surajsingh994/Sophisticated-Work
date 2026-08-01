import re

with open('src/pages/projects/ProjectDetails.tsx', 'r') as f:
    content = f.read()

target = '    <div className="flex flex-col bg-white dark:bg-gray-900 min-h-full">'
replacement = '    <div className="flex flex-col bg-white dark:bg-gray-900 min-h-[calc(100%+2rem)] md:min-h-[calc(100%+4rem)] -m-4 md:-m-8">'

content = content.replace(target, replacement)

with open('src/pages/projects/ProjectDetails.tsx', 'w') as f:
    f.write(content)

