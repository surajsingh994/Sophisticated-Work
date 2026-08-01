import re

with open('src/pages/projects/ProjectDetails.tsx', 'r') as f:
    content = f.read()

replacement = """              {/* Health Card */}
              <div className="hidden lg:flex flex-col gap-2 bg-white dark:bg-gray-900 rounded-xl p-3 border border-gray-200 dark:border-gray-800 shadow-sm min-w-[280px]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Health Summary</span>
                  <div className="flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-0.5 rounded-full">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                      {overdueTasksCount > 0 ? '92' : '98'} Score
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-2 text-center mt-1">
                  <div className="flex flex-col p-1.5 rounded-md hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer">
                    <span className="text-[10px] text-gray-500 font-medium">Overdue</span>
                    <span className={`font-bold ${overdueTasksCount > 0 ? 'text-amber-600 dark:text-amber-500' : 'text-gray-900 dark:text-gray-100'}`}>{overdueTasksCount}</span>
                  </div>
                  <div className="flex flex-col p-1.5 rounded-md hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer">
                    <span className="text-[10px] text-gray-500 font-medium">Blocked</span>
                    <span className={`font-bold ${blockedTasksCount > 0 ? 'text-red-600 dark:text-red-500' : 'text-gray-900 dark:text-gray-100'}`}>{blockedTasksCount || 0}</span>
                  </div>
                  <div className="flex flex-col p-1.5 rounded-md hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer">
                    <span className="text-[10px] text-gray-500 font-medium">Discuss</span>
                    <span className="font-bold text-gray-900 dark:text-gray-100">4</span>
                  </div>
                  <div className="flex flex-col p-1.5 rounded-md hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer">
                    <span className="text-[10px] text-gray-500 font-medium">Online</span>
                    <span className="font-bold text-gray-900 dark:text-gray-100">{(project.memberIds?.length || 0) + 1}</span>
                  </div>
                </div>
              </div>"""

content = re.sub(r'\{\/\* Health Card \*\/\}.*?(?=\{\/\* Action Bar \*\/\})', replacement, content, flags=re.DOTALL)

with open('src/pages/projects/ProjectDetails.tsx', 'w') as f:
    f.write(content)
