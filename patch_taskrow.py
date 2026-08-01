import re

with open('src/components/tasks/TaskRow.tsx', 'r') as f:
    content = f.read()

content = content.replace("interface TaskRowProps {", "interface TaskRowProps {\n  context?: 'my-tasks' | 'project';")

target = """          <div className="flex items-center gap-3 mt-1">
            {taskProject ? (
          <span
              className="text-[10px] font-bold text-primary-600 dark:text-primary-400 uppercase tracking-wider cursor-pointer hover:underline"
             onClick={(e) => { e.stopPropagation(); navigate(`/app/projects/${taskProject.id}`); }}
          >
            {taskProject.name}-{task.taskNumber}
          </span>
        ) : (
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
            Workspace Task-{task.taskNumber}
          </span>
        )}"""

replacement = """          <div className="flex items-center gap-3 mt-1">
            {context === 'my-tasks' && (
              taskProject ? (
                <span
                    className="text-[10px] font-bold text-primary-600 dark:text-primary-400 uppercase tracking-wider cursor-pointer hover:underline"
                   onClick={(e) => { e.stopPropagation(); navigate(`/app/projects/${taskProject.id}`); }}
                >
                  {taskProject.name}-{task.taskNumber}
                </span>
              ) : (
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  Workspace Task-{task.taskNumber}
                </span>
              )
            )}"""

content = content.replace(target, replacement)

with open('src/components/tasks/TaskRow.tsx', 'w') as f:
    f.write(content)
