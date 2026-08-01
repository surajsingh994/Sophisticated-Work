import re

with open("src/components/projects/ProjectCard.tsx", "r") as f:
    content = f.read()

# We want to replace everything from the beginning of the `return (` statement inside ProjectCard function
# down to the end of the file. 
# We'll use a regex to match it.

replacement = """  return (
    <div 
      onClick={() => navigate(`/projects/${project.id}`)}
      className="group relative flex flex-col bg-white dark:bg-gray-950 rounded-[20px] border border-gray-100 dark:border-gray-800/60 overflow-hidden cursor-pointer hover:shadow-[0_12px_24px_-10px_rgba(0,0,0,0.05)] dark:hover:shadow-[0_12px_24px_-10px_rgba(0,0,0,0.3)] hover:border-primary-100 dark:hover:border-primary-900/30 transition-all duration-300 hover:-translate-y-0.5"
    >
      <div className="p-5 flex-1 flex flex-col">
        {/* Header: Icon, Actions */}
        <div className="flex items-start justify-between mb-3 shrink-0">
          <div className="flex items-start gap-3">
             <div 
              className="w-12 h-12 rounded-[14px] flex items-center justify-center text-2xl shadow-sm border border-gray-100 dark:border-gray-800 shrink-0"
              style={{ backgroundColor: project.brandColor ? `${project.brandColor}15` : "#f3f4f6" }}
            >
              {project.emoji || "📁"}
            </div>
            
            <div className="flex flex-col mt-0.5">
               {/* Metadata Line */}
               <div className="flex items-center gap-1.5 text-[11px] font-medium text-gray-500 dark:text-gray-400 truncate mb-0.5">
                  {project.shortCode && <span>{project.shortCode}</span>}
                  {((project as any).clientName || project.department) && (
                    <>
                      <span>•</span>
                      <span className="truncate max-w-[140px]">{(project as any).clientName || project.department}</span>
                    </>
                  )}
               </div>
               
               <h3 className="font-semibold text-[16px] text-gray-900 dark:text-gray-50 leading-tight group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors line-clamp-1" title={project.name}>
                 {project.name}
               </h3>
            </div>
          </div>
          
          <div className="flex items-center gap-0 -mt-1 -mr-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleFavorite();
              }}
              className={`p-1.5 rounded-full transition-all duration-300 hover:bg-gray-100 dark:hover:bg-gray-800 ${favorite ? 'text-amber-400 hover:text-amber-500' : 'text-gray-300 dark:text-gray-600 hover:text-gray-500 dark:hover:text-gray-400'}`}
            >
              <Star className="w-4 h-4" fill={favorite ? "currentColor" : "none"} />
            </button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                <button className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 transition-colors">
                  <MoreHorizontal className="w-4 h-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 rounded-xl shadow-xl">
                  <DropdownMenuItem onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/projects/${project.id}/settings`);
                  }}>
                    <Settings className="w-4 h-4 mr-2" /> Settings
                  </DropdownMenuItem>
                  {project.status !== "ARCHIVED" && (
                    <DropdownMenuItem onClick={(e) => {
                      e.stopPropagation();
                      setIsArchiveModalOpen(true);
                    }}>
                      <Archive className="w-4 h-4 mr-2" /> Archive
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem disabled={!isOwner} className="text-red-600 focus:bg-red-50 focus:text-red-700" onClick={(e) => {
                      e.stopPropagation();
                      setIsDeleteModalOpen(true);
                    }}>
                    <Trash2 className="w-4 h-4 mr-2" /> Delete Project
                  </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <p className="text-[13px] text-gray-500 dark:text-gray-400 line-clamp-2 leading-relaxed mb-4 min-h-[40px]">
          {project.description || "No description provided."}
        </p>

        {/* Status Row */}
        <div className="flex items-center gap-2 mb-4 shrink-0 overflow-x-auto no-scrollbar pb-1 -mb-1">
          <div className={`px-2 py-0.5 rounded-full text-[11px] font-medium border flex items-center gap-1 shrink-0 ${statusColors[project.status] || statusColors.ACTIVE}`}>
            <div className="w-1.5 h-1.5 rounded-full bg-current opacity-75" />
            {project.status.replace("_", " ")}
          </div>
          
          {project.health && (
            <div className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-gray-50 dark:bg-gray-800/80 border border-gray-100 dark:border-gray-800 text-gray-600 dark:text-gray-300 flex items-center gap-1 shrink-0">
              <div className={`w-1.5 h-1.5 rounded-full shadow-[0_0_8px_currentColor] ${healthColors[project.health] || healthColors.HEALTHY}`} />
              {project.health.replace("_", " ")}
            </div>
          )}
          {project.priority === "CRITICAL" && (
            <div className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-red-50 dark:bg-red-500/10 border border-red-100 dark:border-red-500/20 text-red-600 dark:text-red-400 flex items-center gap-1 shrink-0">
              <AlertTriangle className="w-3 h-3" />
              Critical
            </div>
          )}
        </div>

        {/* Metrics Row (Inline Strip) */}
        <div className="flex items-center gap-4 mb-4 shrink-0 text-[12px] font-medium text-gray-600 dark:text-gray-400 border-y border-gray-100 dark:border-gray-800/60 py-2.5">
           <div className="flex items-center gap-1.5" title="Completed Tasks">
             <CheckCircle2 className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
             <span>{completedTasks}</span>
           </div>
           <div className="flex items-center gap-1.5" title="Open Tasks">
             <Clock className="w-4 h-4 text-blue-500 dark:text-blue-400" />
             <span>{totalTasks - completedTasks}</span>
           </div>
           <div className="flex items-center gap-1.5 ml-auto text-indigo-600 dark:text-indigo-400" title="AI Ready">
             <Sparkles className="w-4 h-4" />
             <span>100%</span>
           </div>
        </div>

        {/* Progress (mt-auto) */}
        <div className="mt-auto shrink-0 pt-1">
          <div className="flex items-center justify-end text-[11px] font-semibold text-gray-900 dark:text-gray-100 mb-1.5">
            {progress}%
          </div>
          <div className="h-1.5 w-full bg-gray-100 dark:bg-gray-800/60 rounded-full overflow-hidden relative">
            <div 
              className="absolute top-0 left-0 h-full bg-gradient-to-r from-primary-400 to-primary-600 dark:from-primary-500 dark:to-primary-400 rounded-full transition-all duration-1000 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-5 h-[48px] bg-gray-50/50 dark:bg-gray-900/50 border-t border-gray-100/80 dark:border-gray-800/80 flex items-center justify-between shrink-0 group-hover:bg-gray-50 dark:group-hover:bg-gray-900 transition-colors">
        <div className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400 text-[11px] font-medium" title="Due Date">
          <Calendar className="w-3.5 h-3.5" />
          <span>{(project as any).dueDate ? new Date((project as any).dueDate).toLocaleDateString(undefined, {month: 'short', day: 'numeric'}) : 'No date'}</span>
        </div>
        
        <div className="flex -space-x-1.5 overflow-hidden">
             {owner && (
               <Avatar className="inline-block border-2 border-white dark:border-gray-950 w-6 h-6 z-40">
                 <AvatarImage src={owner.photoURL || undefined} />
                 <AvatarFallback className="bg-primary-100 text-primary-700 text-[9px]">{owner.displayName?.[0]}</AvatarFallback>
               </Avatar>
             )}
             {project.memberIds?.slice(0, 3).map((memberId, idx) => {
               const m = members.find(m => m.id === memberId);
               if (!m) return null;
               return (
                 <Avatar key={memberId} className="inline-block border-2 border-white dark:border-gray-950 w-6 h-6 relative" style={{ zIndex: 30 - idx }}>
                   <AvatarImage src={m.photoURL || undefined} />
                   <AvatarFallback className="bg-gray-100 text-gray-700 text-[9px]">{m.displayName?.[0]}</AvatarFallback>
                 </Avatar>
               );
             })}
             {(project.memberIds?.length || 0) > 3 && (
               <div className="inline-flex items-center justify-center border-2 border-white dark:border-gray-950 w-6 h-6 rounded-full bg-gray-100 dark:bg-gray-800 text-[9px] font-medium text-gray-600 dark:text-gray-300 relative z-10">
                 +{(project.memberIds?.length || 0) - 3}
               </div>
             )}
        </div>
      </div>

      <ProjectDeleteModal 
        project={project}
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
      />
      
      <ProjectArchiveModal 
        project={project}
        isOpen={isArchiveModalOpen}
        onClose={() => setIsArchiveModalOpen(false)}
      />
    </div>
  );
}
"""

# Find `return (` block
match = re.search(r'  return \(\s*<div\s*onClick=\{\(\) => navigate\(`/projects/\$\{project\.id\}`\)\}.*$', content, re.DOTALL)
if match:
    preamble = content[:match.start()]
    with open("src/components/projects/ProjectCard.tsx", "w") as f:
        f.write(preamble + replacement)
    print("Done")
else:
    print("Could not match return block")

