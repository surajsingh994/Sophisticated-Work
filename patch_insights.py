import re

with open('src/components/projects/ProjectCard.tsx', 'r') as f:
    content = f.read()

# We need to replace the insights strip and the footer.

old_insights = """        {/* Unified Insights Strip: Fixed Height */}
        <div className="grid grid-cols-3 gap-px bg-gray-100 dark:bg-gray-800/60 rounded-[14px] overflow-hidden h-[64px] mb-6 border border-gray-100 dark:border-gray-800/80 transition-all duration-300 group-hover:border-gray-200 dark:group-hover:border-gray-700 shrink-0">
          <div className="bg-white dark:bg-gray-950 p-2 flex flex-col items-center justify-center gap-1">
            <span className="text-[14px] font-semibold text-gray-900 dark:text-gray-100 leading-none">{completedTasks}</span>
            <span className="text-[10px] uppercase tracking-wider text-gray-500 font-medium flex items-center gap-1">
               <CheckCircle2 className="w-3 h-3" /> Done
            </span>
          </div>
          <div className="bg-white dark:bg-gray-950 p-2 flex flex-col items-center justify-center gap-1">
            <span className="text-[14px] font-semibold text-gray-900 dark:text-gray-100 leading-none">{totalTasks - completedTasks}</span>
            <span className="text-[10px] uppercase tracking-wider text-gray-500 font-medium flex items-center gap-1">
               <Clock className="w-3 h-3" /> Open
            </span>
          </div>
          <div className="bg-white dark:bg-gray-950 p-2 flex flex-col items-center justify-center gap-1 group/ai">
            <span className="text-[14px] font-semibold text-indigo-600 dark:text-indigo-400 leading-none">{totalTasks}</span>
            <span className="text-[10px] uppercase tracking-wider text-indigo-500 font-medium flex items-center gap-1 group-hover/ai:animate-pulse">
               <Sparkles className="w-3 h-3" /> Total
            </span>
          </div>
        </div>"""

new_insights = """        {/* Unified Insights Strip: Fixed Height */}
        <div className="grid grid-cols-3 gap-px bg-gray-100 dark:bg-gray-800/60 rounded-[14px] overflow-hidden h-[120px] mb-6 border border-gray-100 dark:border-gray-800/80 transition-all duration-300 group-hover:border-gray-200 dark:group-hover:border-gray-700 shrink-0">
          <div className="bg-white dark:bg-gray-950 p-2 flex flex-col items-center justify-center gap-1 hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors">
            <span className="text-[15px] font-semibold text-gray-900 dark:text-gray-100 leading-none">{completedTasks}</span>
            <span className="text-[12px] text-gray-500 font-medium flex items-center gap-1">
               <CheckCircle2 className="w-3.5 h-3.5" /> Done
            </span>
          </div>
          <div className="bg-white dark:bg-gray-950 p-2 flex flex-col items-center justify-center gap-1 hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors">
            <span className="text-[15px] font-semibold text-gray-900 dark:text-gray-100 leading-none">{totalTasks - completedTasks}</span>
            <span className="text-[12px] text-gray-500 font-medium flex items-center gap-1">
               <Clock className="w-3.5 h-3.5" /> Open
            </span>
          </div>
          <div className="bg-white dark:bg-gray-950 p-2 flex flex-col items-center justify-center gap-1 group/ai hover:bg-indigo-50/50 dark:hover:bg-indigo-900/20 transition-colors">
            <span className="text-[15px] font-semibold text-indigo-600 dark:text-indigo-400 leading-none">100%</span>
            <span className="text-[12px] text-indigo-500 font-medium flex items-center gap-1 group-hover/ai:animate-pulse">
               <Sparkles className="w-3.5 h-3.5" /> AI Ready
            </span>
          </div>
          <div className="bg-white dark:bg-gray-950 p-2 flex flex-col items-center justify-center gap-1 hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors">
            <span className="text-[15px] font-semibold text-gray-900 dark:text-gray-100 leading-none">3</span>
            <span className="text-[12px] text-gray-500 font-medium flex items-center gap-1">
               <MessageSquare className="w-3.5 h-3.5" /> Meetings
            </span>
          </div>
          <div className="bg-white dark:bg-gray-950 p-2 flex flex-col items-center justify-center gap-1 hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors">
            <span className="text-[15px] font-semibold text-gray-900 dark:text-gray-100 leading-none">12</span>
            <span className="text-[12px] text-gray-500 font-medium flex items-center gap-1">
               <Files className="w-3.5 h-3.5" /> Files
            </span>
          </div>
          <div className="bg-white dark:bg-gray-950 p-2 flex flex-col items-center justify-center gap-1 hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors">
            <span className="text-[15px] font-semibold text-gray-900 dark:text-gray-100 leading-none">{project.memberIds?.length || 1}</span>
            <span className="text-[12px] text-gray-500 font-medium flex items-center gap-1">
               <Users className="w-3.5 h-3.5" /> Members
            </span>
          </div>
        </div>"""

content = content.replace(old_insights, new_insights)

# Height needs to increase by (120 - 64) = 56px.
# Current is h-[488px], 488 + 56 = 544px.
content = content.replace('h-[488px]', 'h-[544px]')

# Now remove Meetings, Files, Members from the footer.
old_footer = """        <div className="flex items-center gap-4">
           <div className="flex items-center gap-3 text-gray-400">
             <div className="flex items-center gap-1 hover:text-gray-600 transition-colors">
               <MessageSquare className="w-3.5 h-3.5" />
               <span className="text-[11px] font-medium">3</span>
             </div>
             <div className="flex items-center gap-1 hover:text-gray-600 transition-colors">
               <Files className="w-3.5 h-3.5" />
               <span className="text-[11px] font-medium">12</span>
             </div>
           </div>
           
           <div className="flex -space-x-1.5 overflow-hidden p-1">
             {owner && (
               <Avatar className="inline-block border-2 border-white dark:border-gray-950 w-6 h-6 hover:scale-110 transition-transform cursor-pointer relative z-40">
                 <AvatarImage src={owner.photoURL || undefined} />
                 <AvatarFallback className="bg-primary-100 text-primary-700 text-[10px]">{owner.displayName?.[0]}</AvatarFallback>
               </Avatar>
             )}
             {project.memberIds?.slice(0, 3).map((memberId, idx) => {
               const m = members.find(m => m.id === memberId);
               if (!m) return null;
               return (
                 <Avatar key={memberId} className="inline-block border-2 border-white dark:border-gray-950 w-6 h-6 hover:scale-110 transition-transform cursor-pointer relative z-30" style={{ zIndex: 30 - idx }}>
                   <AvatarImage src={m.photoURL || undefined} />
                   <AvatarFallback className="bg-gray-100 text-gray-700 text-[10px]">{m.displayName?.[0]}</AvatarFallback>
                 </Avatar>
               );
             })}
             {(project.memberIds?.length || 0) > 3 && (
               <div className="inline-flex items-center justify-center border-2 border-white dark:border-gray-950 w-6 h-6 rounded-full bg-gray-100 dark:bg-gray-800 text-[9px] font-medium text-gray-600 dark:text-gray-300 relative z-10">
                 +{(project.memberIds?.length || 0) - 3}
               </div>
             )}
           </div>
        </div>"""

new_footer = """        <div className="flex items-center gap-4">
           <div className="flex -space-x-1.5 overflow-hidden p-1">
             {owner && (
               <Avatar className="inline-block border-2 border-white dark:border-gray-950 w-7 h-7 hover:scale-110 transition-transform cursor-pointer relative z-40">
                 <AvatarImage src={owner.photoURL || undefined} />
                 <AvatarFallback className="bg-primary-100 text-primary-700 text-[10px]">{owner.displayName?.[0]}</AvatarFallback>
               </Avatar>
             )}
             {project.memberIds?.slice(0, 3).map((memberId, idx) => {
               const m = members.find(m => m.id === memberId);
               if (!m) return null;
               return (
                 <Avatar key={memberId} className="inline-block border-2 border-white dark:border-gray-950 w-7 h-7 hover:scale-110 transition-transform cursor-pointer relative z-30" style={{ zIndex: 30 - idx }}>
                   <AvatarImage src={m.photoURL || undefined} />
                   <AvatarFallback className="bg-gray-100 text-gray-700 text-[10px]">{m.displayName?.[0]}</AvatarFallback>
                 </Avatar>
               );
             })}
             {(project.memberIds?.length || 0) > 3 && (
               <div className="inline-flex items-center justify-center border-2 border-white dark:border-gray-950 w-7 h-7 rounded-full bg-gray-100 dark:bg-gray-800 text-[10px] font-medium text-gray-600 dark:text-gray-300 relative z-10">
                 +{(project.memberIds?.length || 0) - 3}
               </div>
             )}
           </div>
        </div>"""

content = content.replace(old_footer, new_footer)

with open('src/components/projects/ProjectCard.tsx', 'w') as f:
    f.write(content)
