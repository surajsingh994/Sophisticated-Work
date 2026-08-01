import re

with open('src/pages/productivity/MyTasks.tsx', 'r') as f:
    content = f.read()

target = """            <div className="flex items-center text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-4">
              <div className="flex-1">Task Name</div>
              <div className="w-32 hidden md:block">Project</div>
              <div className="w-32 hidden md:block">Assignee</div>
              <div className="w-32 hidden lg:block">Due Date</div>
              <div className="w-28 hidden lg:block">Priority</div>
              <div className="w-32 hidden lg:block">Status</div>
            </div>"""

replacement = """            <div className="flex items-center text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-4 pl-8">
              <div className="flex-1">Task</div>
              <div className="w-32 hidden sm:block">Assignee</div>
              <div className="w-28 hidden md:block">Due Date</div>
              <div className="w-28 hidden lg:block">Priority</div>
              <div className="w-32 hidden lg:block">Status</div>
            </div>"""

content = content.replace(target, replacement)

with open('src/pages/productivity/MyTasks.tsx', 'w') as f:
    f.write(content)
