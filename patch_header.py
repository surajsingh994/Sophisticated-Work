import re

with open('src/pages/projects/ProjectDetails.tsx', 'r') as f:
    content = f.read()

pattern = re.compile(r'\{\/\* Project Header \*\/\}.*?(?=\{\/\* Project Navigation \*\/\})', re.DOTALL)

replacement = """{/* Project Header */}
      <div className="flex-none bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
        <div className="px-8 py-6">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
            {/* LEFT: Project Title Area */}
            <div className="flex items-start gap-4">
              {/* Project Icon */}
              <div 
                 className="w-16 h-16 rounded-2xl flex items-center justify-center text-4xl shadow-sm border border-gray-100 dark:border-gray-800 shrink-0"
                 style={{ backgroundColor: project.brandColor ? `${project.brandColor}15` : "#f3f4f6" }}
              >
                {project.emoji || "📁"}
              </div>
              
              {/* Title and Info */}
              <div className="flex flex-col gap-1.5">
                 <div className="flex items-center gap-3">
                   <div className="group relative">
                     <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-50 tracking-tight cursor-default">
                       {project.name}
                     </h1>
                     {/* Hover Details Popover */}
                     <div className="absolute left-0 top-full mt-2 hidden group-hover:block z-50 w-72 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-lg p-4 animate-in fade-in slide-in-from-top-2">
                       <div className="space-y-3 text-sm">
                         <div>
                           <span className="text-gray-500">Project ID</span>
                           <p className="font-medium text-gray-900 dark:text-gray-100 font-mono text-xs mt-0.5">{project.id}</p>
                         </div>
                         <div>
                           <span className="text-gray-500">Workspace</span>
                           <p className="font-medium text-gray-900 dark:text-gray-100">{project.workspaceId || 'Default Workspace'}</p>
                         </div>
                         <div className="grid grid-cols-2 gap-2">
                           <div>
                             <span className="text-gray-500">Created</span>
                             <p className="font-medium text-gray-900 dark:text-gray-100">{new Date(project.createdAt).toLocaleDateString()}</p>
                           </div>
                           <div>
                             <span className="text-gray-500">Due Date</span>
                             <p className="font-medium text-gray-900 dark:text-gray-100">{project.dueDate ? new Date(project.dueDate).toLocaleDateString() : 'No date'}</p>
                           </div>
                         </div>
                         {project.description && (
                           <div>
                             <span className="text-gray-500">Description</span>
                             <p className="font-medium text-gray-900 dark:text-gray-100 line-clamp-3 mt-0.5">{project.description}</p>
                           </div>
                         )}
                       </div>
                     </div>
                   </div>
                   
                   <Badge variant="outline" className="font-mono text-xs uppercase bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400">
                     {project.shortCode || "PRJ"}
                   </Badge>
                   
                   {/* Status Badge */}
                   {project.status === "ACTIVE" ? (
                     <Badge className="bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 rounded-full px-2.5 font-medium shadow-none">Active</Badge>
                   ) : project.status === "PLANNING" ? (
                     <Badge className="bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 rounded-full px-2.5 font-medium shadow-none">Planning</Badge>
                   ) : project.status === "COMPLETED" ? (
                     <Badge className="bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 rounded-full px-2.5 font-medium shadow-none">Completed</Badge>
                   ) : project.status === "ARCHIVED" ? (
                     <Badge className="bg-gray-100 text-gray-700 border border-gray-300 hover:bg-gray-200 rounded-full px-2.5 font-medium shadow-none">Archived</Badge>
                   ) : (
                     <Badge className="bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100 rounded-full px-2.5 font-medium shadow-none">{project.status}</Badge>
                   )}
                 </div>

                 {/* Progress Indicator & Owner */}
                 <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                   <div className="flex items-center gap-2">
                     <Avatar className="w-6 h-6 border border-gray-200 dark:border-gray-700">
                       <AvatarImage src={owner?.photoURL} />
                       <AvatarFallback className="text-[10px] bg-primary-50 text-primary-700">{owner?.displayName?.[0] || "U"}</AvatarFallback>
                     </Avatar>
                     <span className="font-medium text-gray-700 dark:text-gray-300">{owner?.displayName || 'Owner'}</span>
                     {project.clientName && (
                       <>
                         <span className="text-gray-300 dark:text-gray-600 mx-1">•</span>
                         <span className="font-medium text-gray-600 dark:text-gray-400">{project.clientName}</span>
                       </>
                     )}
                   </div>

                   <div className="flex items-center gap-2">
                     <div className="w-32 h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                       <div 
                         className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                         style={{ width: `${totalTasksCount === 0 ? 0 : Math.round((completedTasksCount / totalTasksCount) * 100)}%` }}
                       />
                     </div>
                     <span className="text-xs font-medium text-gray-500">
                       {totalTasksCount === 0 ? 0 : Math.round((completedTasksCount / totalTasksCount) * 100)}%
                     </span>
                   </div>
                 </div>
              </div>
            </div>

            {/* RIGHT: Actions + Health */}
            <div className="flex items-start gap-6">
              
              {/* Health Card */}
              <div className="hidden lg:flex flex-col gap-2 bg-gray-50 dark:bg-gray-800/50 rounded-xl p-3 border border-gray-200 dark:border-gray-700/50 min-w-[240px]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Health</span>
                  <div className="flex items-center gap-1.5">
                    <div className={`w-2 h-2 rounded-full ${overdueTasksCount > 0 ? 'bg-amber-500' : 'bg-emerald-500'}`} />
                    <span className={`text-xs font-medium ${overdueTasksCount > 0 ? 'text-amber-700 dark:text-amber-500' : 'text-emerald-700 dark:text-emerald-500'}`}>
                      {overdueTasksCount > 0 ? 'Needs Attention' : 'On Track'}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-sm mt-1">
                  <div className="flex flex-col">
                    <span className="text-gray-500 text-xs">Overdue</span>
                    <span className="font-semibold text-gray-900 dark:text-gray-100">{overdueTasksCount}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-gray-500 text-xs">Blocked</span>
                    <span className="font-semibold text-gray-900 dark:text-gray-100">{blockedTasksCount || 0}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-gray-500 text-xs">Online</span>
                    <span className="font-semibold text-gray-900 dark:text-gray-100">{(project.memberIds?.length || 0) + 1}</span>
                  </div>
                </div>
              </div>

              {/* Action Bar */}
              <div className="flex items-center gap-2">
                <AIProjectActions project={project} />
                
                <Button
                  variant="outline"
                  className="text-gray-600 hover:text-gray-900 hover:bg-gray-50 dark:text-gray-400 dark:hover:text-gray-100 dark:hover:bg-gray-800 border-transparent hover:border-gray-200 dark:hover:border-gray-700 bg-transparent shadow-none"
                  onClick={() => toggleFavorite()}
                  size="icon"
                >
                  <Star
                    className="w-4 h-4"
                    fill={isPinned ? "currentColor" : "none"}
                    color={isPinned ? "#f59e0b" : "currentColor"}
                  />
                </Button>
                
                <Button 
                  variant="outline" 
                  className="text-gray-600 hover:text-gray-900 hover:bg-gray-50 dark:text-gray-400 dark:hover:text-gray-100 dark:hover:bg-gray-800 border-gray-200 dark:border-gray-700 bg-transparent shadow-sm"
                  onClick={() => setIsShareModalOpen(true)}
                >
                  Share
                </Button>

                <Button 
                  variant="outline" 
                  size="icon"
                  className="text-gray-600 hover:text-gray-900 hover:bg-gray-50 dark:text-gray-400 dark:hover:text-gray-100 dark:hover:bg-gray-800 border-transparent hover:border-gray-200 dark:hover:border-gray-700 bg-transparent shadow-none"
                >
                  <Bell className="w-4 h-4" />
                </Button>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button 
                      variant="outline" 
                      size="icon" 
                      className="text-gray-600 hover:text-gray-900 hover:bg-gray-50 dark:text-gray-400 dark:hover:text-gray-100 dark:hover:bg-gray-800 border-transparent hover:border-gray-200 dark:hover:border-gray-700 bg-transparent shadow-none"
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem onClick={async () => {
                       try {
                         await duplicateProject(project.id);
                         import("sonner").then(({ toast }) => toast.success("Project duplicated successfully"));
                       } catch (e) {
                         import("sonner").then(({ toast }) => toast.error("Failed to duplicate project"));
                       }
                    }} disabled={!isOwner}>
                       <Copy className="w-4 h-4 mr-2" /> Duplicate Project
                    </DropdownMenuItem>
                    {project.status === "ARCHIVED" ? (
                      <DropdownMenuItem onClick={async () => {
                         try {
                           await updateProject(project.id, { status: "ACTIVE" });
                           import("sonner").then(({ toast }) => toast.success("Project restored"));
                         } catch (e) {
                           import("sonner").then(({ toast }) => toast.error("Failed to restore project"));
                         }
                      }} disabled={!isOwner}>
                         <Archive className="w-4 h-4 mr-2" /> Restore Project
                      </DropdownMenuItem>
                    ) : (
                      <DropdownMenuItem onClick={() => setIsArchiveModalOpen(true)} disabled={!isOwner}>
                         <Archive className="w-4 h-4 mr-2" /> Archive
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem>
                       <Download className="w-4 h-4 mr-2" /> Export
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                       <Printer className="w-4 h-4 mr-2" /> Print
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => navigate(`/projects/${project.id}/activity`)}>
                       <History className="w-4 h-4 mr-2" /> Project History
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate(`/projects/${project.id}/settings`)}>
                       <Settings className="w-4 h-4 mr-2" /> Settings
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => setIsDeleteModalOpen(true)} className="text-red-600 focus:text-red-600" disabled={!isOwner}>
                       <Trash2 className="w-4 h-4 mr-2" /> Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </div>
          
          {/* Quick Stats Below */}
          <div className="flex flex-wrap items-center gap-6 mt-6 pt-6 border-t border-gray-100 dark:border-gray-800">
             <div className="flex items-center gap-2.5 text-sm cursor-pointer group">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400 group-hover:scale-105 transition-transform">
                  <CheckSquare className="w-4 h-4" />
                </div>
                <span className="text-gray-500 dark:text-gray-400"><strong className="text-gray-900 dark:text-gray-100 font-semibold">{completedTasksCount}</strong> Completed Tasks</span>
             </div>
             <div className="flex items-center gap-2.5 text-sm cursor-pointer group">
                <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center text-blue-600 dark:text-blue-400 group-hover:scale-105 transition-transform">
                  <ListTodo className="w-4 h-4" />
                </div>
                <span className="text-gray-500 dark:text-gray-400"><strong className="text-gray-900 dark:text-gray-100 font-semibold">{totalTasksCount - completedTasksCount}</strong> Remaining Tasks</span>
             </div>
             <div className="flex items-center gap-2.5 text-sm cursor-pointer group">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400 group-hover:scale-105 transition-transform">
                  <Files className="w-4 h-4" />
                </div>
                <span className="text-gray-500 dark:text-gray-400"><strong className="text-gray-900 dark:text-gray-100 font-semibold">12</strong> Files</span>
             </div>
             <div className="flex items-center gap-2.5 text-sm cursor-pointer group">
                <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-500/10 flex items-center justify-center text-amber-600 dark:text-amber-400 group-hover:scale-105 transition-transform">
                  <Video className="w-4 h-4" />
                </div>
                <span className="text-gray-500 dark:text-gray-400"><strong className="text-gray-900 dark:text-gray-100 font-semibold">3</strong> Meetings</span>
             </div>
             <div className="flex items-center gap-2.5 text-sm cursor-pointer group">
                <div className="w-8 h-8 rounded-lg bg-purple-50 dark:bg-purple-500/10 flex items-center justify-center text-purple-600 dark:text-purple-400 group-hover:scale-105 transition-transform">
                  <Users className="w-4 h-4" />
                </div>
                <span className="text-gray-500 dark:text-gray-400"><strong className="text-gray-900 dark:text-gray-100 font-semibold">{(project.memberIds?.length || 0) + 1}</strong> Members</span>
             </div>
          </div>
        </div>

"""

new_content = pattern.sub(replacement, content)

with open('src/pages/projects/ProjectDetails.tsx', 'w') as f:
    f.write(new_content)

print("Patch applied successfully.")
