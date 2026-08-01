import re

with open('src/components/projects/ProjectCard.tsx', 'r') as f:
    content = f.read()

# Current Title & Metadata:
#         {/* Title & Metadata: Fixed Height */}
#         <div className="h-[76px] mb-6 shrink-0 flex flex-col justify-start">
#           <h3 className="font-semibold text-[18px] text-gray-900 dark:text-gray-50 leading-snug mb-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors line-clamp-2" title={project.name}>
#             {project.name}
#           </h3>

replacement = """        {/* Title & Metadata: Fixed Height */}
        <div className="h-[104px] mb-6 shrink-0 flex flex-col justify-start">
          <h3 className="font-semibold text-[18px] text-gray-900 dark:text-gray-50 leading-snug mb-1 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors line-clamp-2" title={project.name}>
            {project.name}
          </h3>
          <p className="text-[14px] text-gray-500 dark:text-gray-400 mb-2 line-clamp-2 leading-snug">
            {project.description || "No description provided."}
          </p>"""

content = content.replace(
    '        {/* Title & Metadata: Fixed Height */}\n        <div className="h-[76px] mb-6 shrink-0 flex flex-col justify-start">\n          <h3 className="font-semibold text-[18px] text-gray-900 dark:text-gray-50 leading-snug mb-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors line-clamp-2" title={project.name}>\n            {project.name}\n          </h3>',
    replacement
)

# Update overall height from h-[460px] to h-[488px]
content = content.replace('h-[460px]', 'h-[488px]')

with open('src/components/projects/ProjectCard.tsx', 'w') as f:
    f.write(content)
