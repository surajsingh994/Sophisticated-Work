import re

with open("src/pages/projects/ProjectDetails.tsx", "r") as f:
    content = f.read()

target = """      {/* 1. Static Main Header (Normal Document Flow) */}
      <div className="flex-none bg-white dark:bg-gray-900 pb-0">
        {project.coverImage ? (
          <div className="h-32 w-full object-cover">
            <img src={project.coverImage || undefined} alt="Cover" className="w-full h-full object-cover" />
          </div>
        ) : project.brandColor ? (
          <div className="h-16 w-full" style={{ background: `linear-gradient(to right, ${project.brandColor}30, transparent)` }} />
        ) : null}

        <div className="px-4 md:px-8 pt-6 pb-6 flex flex-col lg:flex-row lg:items-start justify-between gap-6">"""

replacement = """      {/* 1. Static Main Header (Normal Document Flow) */}
      <div className="flex-none bg-white dark:bg-gray-900 pb-0">
        <div 
          className="h-[3px] w-full" 
          style={{ background: 'linear-gradient(to right, #067400, #0A9A00)' }} 
        />

        <div className="px-4 md:px-8 pt-6 pb-6 flex flex-col lg:flex-row lg:items-start justify-between gap-6">"""

if target in content:
    content = content.replace(target, replacement)
    with open("src/pages/projects/ProjectDetails.tsx", "w") as f:
        f.write(content)
    print("Success")
else:
    print("Target not found")
