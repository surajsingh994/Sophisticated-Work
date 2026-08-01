import sys

path = 'src/pages/projects/ProjectDirectory.tsx'
with open(path, 'r') as f:
    content = f.read()

summary_start = '{/* Collapsible Stats Summary (Hidden on mobile/tablet) */}'
summary_end = '<div className="flex-1 overflow-auto bg-gray-50/30 dark:bg-[#0a0a0a]">'

if summary_start not in content or summary_end not in content:
    print('Markers not found')
    sys.exit(1)

summary_html = content[content.find(summary_start):content.find(summary_end)]
content = content.replace(summary_html, '')
# Now inject it right inside the flex-1 overflow-auto container
content = content.replace(
    '<div className="flex-1 overflow-auto bg-gray-50/30 dark:bg-[#0a0a0a]">',
    '<div className="flex-1 overflow-auto bg-gray-50/30 dark:bg-[#0a0a0a]">\n      ' + summary_html
)

with open(path, 'w') as f:
    f.write(content)

print('Fixed summary position')
