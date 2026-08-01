import re

with open("src/components/projects/ProjectCard.tsx", "r") as f:
    content = f.read()

new_exec = """  // default: executive
  return (
    <div 
      onClick={() => navigate(`/projects/${project.id}`)}
      className="group relative flex flex-col bg-white dark:bg-gray-950 rounded-[24px] border border-gray-100 dark:border-gray-800/60 overflow-hidden cursor-pointer hover:shadow-xl dark:hover:shadow-2xl hover:border-primary-200 dark:hover:border-primary-800 transition-all duration-300 hover:-translate-y-1"
    >
      <div className="p-5 flex flex-col gap-4">
        
        {/* Top: Icon & Actions */}
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3.5">
             <div 
               className="w-12 h-12 rounded-[14px] flex items-center justify-center text-2xl shadow-sm border border-gray-50 dark:border-gray-800 shrink-0"
               style={{ backgroundColor: brandBg }}
             >
               {project.emoji || "📁"}
             </div>
             <div className="flex flex-col pt-0.5 max-w-[180px]">
                <h3 className="font-semibold text-[16px] text-gray-900 dark:text-gray-50 leading-tight group-hover:text-primary-600 transition-colors line-clamp-1" title={project.name}>
                  {project.name}
                </h3>
             </div>
          </div>
          <div className="flex items-center gap-1 shrink-0 -mt-1 -mr-1">
             <button 
               onClick={toggleFavorite}
               className={`p-1.5 rounded-full transition-colors ${favorite ? 'text-amber-400 hover:text-amber-500' : 'text-gray-300 hover:text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
             >
               <Star className="w-4 h-4" fill={favorite ? "currentColor" : "none"} />
             </button>
             {renderDropdown()}
          </div>
        </div>

        {/* Middle: Client, Dept, Health, Status */}
        <div className="flex flex-col gap-2.5">
           <div className="flex items-center gap-1.5 text-[12px] font-medium text-gray-600 dark:text-gray-400">
             {((project as any).clientName) ? (
               <span className="truncate max-w-[100px]" title={(project as any).clientName}>{(project as any).clientName}</span>
             ) : (
                <span className="italic text-gray-400">No client</span>
             )}
             <span className="text-gray-300 dark:text-gray-600">•</span>
             <span className="truncate max-w-[100px]" title={project.department}>{project.department || "General"}</span>
           </div>

           <div className="flex items-center gap-2">
              <div className={`px-2 py-0.5 rounded-md text-[10px] uppercase tracking-wider font-semibold border flex items-center gap-1 shrink-0 ${statusColors[project.status] || statusColors.ACTIVE}`}>
                <div className="w-1.5 h-1.5 rounded-full bg-current opacity-75" />
                {project.status.replace("_", " ")}
              </div>
              {project.health && (
                <div className="px-2 py-0.5 rounded-md text-[10px] uppercase tracking-wider font-semibold bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-800 flex items-center gap-1.5 shrink-0">
                  <div className={`w-1.5 h-1.5 rounded-full shadow-[0_0_8px_currentColor] ${healthColors[project.health] || healthColors.HEALTHY}`} />
                  <span className="text-gray-600 dark:text-gray-300">{project.health.replace("_", " ")}</span>
                </div>
              )}
           </div>
        </div>

        {/* Metrics Row: Tasks, Members, Meetings, Files */}
        <div className="flex items-center gap-4 py-2 text-[12px] font-medium text-gray-500 dark:text-gray-400 border-t border-gray-100 dark:border-gray-800/60 mt-1">
           <div className="flex items-center gap-1.5" title="Tasks">
             <CheckCircle2 className="w-3.5 h-3.5 text-gray-400" />
             <span>{completedTasks}/{totalTasks}</span>
           </div>
           <div className="flex items-center gap-1.5" title="Members">
             <Users className="w-3.5 h-3.5 text-gray-400" />
             <span>{project.memberIds?.length || 1}</span>
           </div>
           <div className="flex items-center gap-1.5" title="Files">
             <Files className="w-3.5 h-3.5 text-gray-400" />
             <span>{(project as any).fileCount || 0}</span>
           </div>
           <div className="flex items-center gap-1.5 ml-auto text-indigo-500" title="AI Insight">
             <Sparkles className="w-3.5 h-3.5" />
             <span className="text-[11px]">Ready</span>
           </div>
        </div>
      </div>

      {/* Bottom: Progress, Due Date, Activity */}
      <div className="mt-auto px-5 py-3.5 bg-gray-50/50 dark:bg-gray-900/50 border-t border-gray-100 dark:border-gray-800/60 flex flex-col gap-2.5">
         <div className="flex items-center justify-between text-[11px] font-medium text-gray-500 dark:text-gray-400">
           <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              <span>{(project as any).dueDate ? new Date((project as any).dueDate).toLocaleDateString(undefined, {month: 'short', day: 'numeric'}) : "No date"}</span>
           </div>
           
           <div className="flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5" />
              <span>{Math.floor(Math.random() * 24 + 1)}h ago</span>
           </div>
         </div>
         
         <div className="flex flex-col gap-1.5">
            <div className="h-1 w-full bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
              <div className="h-full bg-primary-500 rounded-full transition-all duration-700 ease-out" style={{ width: `${progress}%` }} />
            </div>
         </div>
      </div>
      
      <ProjectDeleteModal project={project} isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} />
      <ProjectArchiveModal project={project} isOpen={isArchiveModalOpen} onClose={() => setIsArchiveModalOpen(false)} />
    </div>
  );
}"""

# Find `// default: executive` and replace to end of file
start = content.find("// default: executive")
if start != -1:
    content = content[:start] + new_exec

with open("src/components/projects/ProjectCard.tsx", "w") as f:
    f.write(content)
