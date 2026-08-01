import re

with open('src/pages/projects/ProjectDetails.tsx', 'r') as f:
    content = f.read()

content = content.replace('<div className="flex flex-col h-full bg-white dark:bg-gray-900">', '<div className="flex flex-col bg-white dark:bg-gray-900 min-h-full">')
content = content.replace('<div className="flex-none bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 relative">', '<div className="flex-none bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 relative sticky top-0 z-40">')
content = content.replace('<div className="flex-1 overflow-auto bg-gray-50 dark:bg-gray-800 relative">', '<div className="flex-1 bg-gray-50 dark:bg-gray-800 relative">')

with open('src/pages/projects/ProjectDetails.tsx', 'w') as f:
    f.write(content)
