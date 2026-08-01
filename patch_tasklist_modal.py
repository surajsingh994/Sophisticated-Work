import re

with open('src/components/tasks/TaskList.tsx', 'r') as f:
    content = f.read()

content = content.replace("interface TaskListProps {\n  tasks: Task[];", "interface TaskListProps {\n  tasks: Task[];\n  onCreateTaskInSection?: (sectionId: string) => void;")

content = content.replace("}: TaskListProps) {", "  onCreateTaskInSection,\n}: TaskListProps) {")

target = """                                {sectionTasks.length === 0 && !snapshot.isDraggingOver && (
                                  <div className="py-4 text-center text-sm text-gray-400 border border-dashed border-gray-200 dark:border-gray-700 rounded-lg flex items-center justify-center gap-2">
                                    No tasks in this section.
                                  </div>
                                )}"""

replacement = """                                {sectionTasks.length === 0 && !snapshot.isDraggingOver && (
                                  <div className="py-4 text-center text-sm text-gray-400 border border-dashed border-gray-200 dark:border-gray-700 rounded-lg flex flex-col items-center justify-center gap-2">
                                    <span>No tasks in this section.</span>
                                    {onCreateTaskInSection && section.id !== 'completed' && (
                                      <Button variant="ghost" size="sm" onClick={() => onCreateTaskInSection(section.id)} className="h-7 text-xs text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300">
                                        <Plus className="w-3 h-3 mr-1" /> Add Task
                                      </Button>
                                    )}
                                  </div>
                                )}"""

content = content.replace(target, replacement)

with open('src/components/tasks/TaskList.tsx', 'w') as f:
    f.write(content)
