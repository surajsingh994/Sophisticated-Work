import re

with open('src/pages/productivity/MyTasks.tsx', 'r') as f:
    content = f.read()

target = """        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={() => setSectionModalState({ isOpen: true, mode: "create" })}>
            <Plus className="w-4 h-4 mr-2" /> Add Section
          </Button>
          <Button onClick={() => { setCreateTaskSectionId("today"); setIsCreateTaskOpen(true); }}>
            <Plus className="w-4 h-4 mr-2" /> New Task
          </Button>
        </div>"""

replacement = """        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={() => setSectionModalState({ isOpen: true, mode: "create" })}>
            <Plus className="w-4 h-4 mr-2" /> Add Section
          </Button>
          <Button onClick={() => { setCreateTaskSectionId("todo"); setIsCreateTaskOpen(true); }}>
            <Plus className="w-4 h-4 mr-2" /> New Task
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <MoreHorizontal className="w-5 h-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => {}}>
                Archived Tasks
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>"""

content = content.replace(target, replacement)
content = content.replace('setCreateTaskSectionId("today")', 'setCreateTaskSectionId("todo")')

with open('src/pages/productivity/MyTasks.tsx', 'w') as f:
    f.write(content)

