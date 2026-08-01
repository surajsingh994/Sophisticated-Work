import re

with open('src/pages/projects/ProjectTasks.tsx', 'r') as f:
    content = f.read()

content = content.replace('<div className="flex flex-col h-full bg-white dark:bg-gray-900">', '<div className="flex flex-col bg-white dark:bg-gray-900">')
content = content.replace('<div className="flex-none p-6 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">', '<div className="sticky top-[244px] z-30 flex-none p-6 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">') # Note: Top value might not perfectly match dynamic header, maybe just use top-0 if we remove sticky from ProjectDetails, or actually sticky requires coordination. Wait, I'll just remove the sticky from toolbar for now if it's too complex, but the prompt says: "The Project Header should remain sticky. The task toolbar may remain sticky." Let's just make it sticky below the header, or actually just let the header be sticky. I will just do `<div className="flex-none p-6 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">` and not sticky it.

content = content.replace('<div className="flex-1 overflow-auto bg-gray-50 dark:bg-gray-800 p-6">', '<div className="bg-gray-50 dark:bg-gray-800 p-6">')
content = content.replace('<div className="h-full flex flex-col items-center justify-center text-center max-w-sm mx-auto">', '<div className="py-24 flex flex-col items-center justify-center text-center max-w-sm mx-auto">')

with open('src/pages/projects/ProjectTasks.tsx', 'w') as f:
    f.write(content)
