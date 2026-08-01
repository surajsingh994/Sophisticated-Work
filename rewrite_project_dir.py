import re

with open("src/pages/projects/ProjectDirectory.tsx", "r") as f:
    content = f.read()

# 1. Update imports
content = content.replace("LayoutGrid,", "LayoutGrid, LayoutDashboard, Table as TableIcon, Image as ImageIcon,")

# 2. Update viewMode state
content = re.sub(
    r'const \[viewMode, setViewMode\] = useState<"grid" \| "list" \| "compact" \| "kanban" \| "table">.*?;',
    'const [viewMode, setViewMode] = useState<"executive" | "compact" | "portfolio" | "table" | "gallery">("executive");',
    content
)

# 3. Replace the view switcher
old_switcher = """              <div className="flex items-center bg-gray-100/50 dark:bg-gray-900/50 p-1 rounded-lg border border-gray-200/50 dark:border-gray-800/50">
                 {[
                   { id: "grid", icon: LayoutGrid },
                   { id: "list", icon: ListIcon },
                   { id: "kanban", icon: FolderKanban },
                 ].map(view => (
                   <button
                     key={view.id}
                     onClick={() => setViewMode(view.id as any)}
                     className={`p-1.5 rounded-md transition-all duration-200 ${viewMode === view.id ? 'bg-white dark:bg-gray-800 shadow-sm text-gray-900 dark:text-white border border-gray-200/50 dark:border-gray-700/50' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
                   >
                     <view.icon className="w-4 h-4" />
                   </button>
                 ))}
              </div>"""

new_switcher = """              <div className="hidden md:flex items-center bg-gray-100/50 dark:bg-gray-900/50 p-1 rounded-xl border border-gray-200/50 dark:border-gray-800/50 shadow-inner">
                 {[
                   { id: "executive", label: "Executive", icon: LayoutGrid },
                   { id: "compact", label: "Compact", icon: LayoutDashboard },
                   { id: "portfolio", label: "Portfolio", icon: ListIcon },
                   { id: "table", label: "Table", icon: TableIcon },
                   { id: "gallery", label: "Gallery", icon: ImageIcon },
                 ].map(view => (
                   <button
                     key={view.id}
                     onClick={() => setViewMode(view.id as any)}
                     className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all duration-300 text-[13px] font-semibold ${
                       viewMode === view.id
                         ? 'bg-white dark:bg-gray-800 shadow-sm text-gray-900 dark:text-white border border-gray-200/50 dark:border-gray-700/50'
                         : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-white/50 dark:hover:bg-gray-800/50'
                     }`}
                   >
                     <view.icon className="w-4 h-4" />
                     {view.label}
                   </button>
                 ))}
              </div>
              <div className="md:hidden">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" className="h-9 px-3 text-[13px] font-medium rounded-lg">
                      {viewMode.charAt(0).toUpperCase() + viewMode.slice(1)}
                      <ChevronDown className="w-4 h-4 ml-2" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {["executive", "compact", "portfolio", "table", "gallery"].map(mode => (
                      <DropdownMenuItem key={mode} onClick={() => setViewMode(mode as any)} className="capitalize">
                        {mode}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>"""

content = content.replace(old_switcher, new_switcher)

# 4. Replace the grid logic
old_grid = """            <div
              className={
                viewMode === "grid"
                  ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-in fade-in duration-500"
                  : viewMode === "list" 
                  ? "flex flex-col gap-4 max-w-5xl mx-auto animate-in fade-in duration-500"
                  : "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-in fade-in duration-500"
              }
            >
              {filteredProjects.map((project) => (
                <div 
                  key={project.id}
                  className={`${selectionMode ? 'relative cursor-pointer group' : ''} ${viewMode === 'list' ? 'flex items-center gap-4' : ''}`}
                  onClick={() => {
                    if (selectionMode) {
                      handleSelectProject(project.id);
                    } else {
                      navigate(`/projects/${project.id}`);
                    }
                  }}
                >
                  {selectionMode && (
                    <div className={`absolute z-10 ${viewMode === 'list' ? '-left-8 top-1/2 -translate-y-1/2' : 'top-3 right-3'} transition-all duration-200`}>
                      <div className={`w-6 h-6 rounded-md border-2 flex items-center justify-center transition-colors ${selectedProjects.has(project.id) ? 'bg-primary-600 border-primary-600' : 'border-gray-300 dark:border-gray-600 bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm group-hover:border-primary-400'}`}>
                        {selectedProjects.has(project.id) && <CheckSquare className="w-4 h-4 text-white" />}
                      </div>
                    </div>
                  )}
                  <div className={`${selectionMode ? 'pointer-events-none transition-transform duration-200 group-hover:scale-[1.02]' : ''} ${selectedProjects.has(project.id) ? 'ring-2 ring-primary-500 ring-offset-2 dark:ring-offset-[#0a0a0a] rounded-[24px]' : ''} ${viewMode === 'list' ? 'flex-1' : ''}`}>
                    <ProjectCard project={project} viewMode={viewMode} />
                  </div>
                </div>
              ))}
            </div>"""

new_grid = """            <div
              key={viewMode}
              className={`animate-in fade-in zoom-in-95 duration-200
                ${viewMode === "executive" ? "grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6" : ""}
                ${viewMode === "compact" ? "grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4" : ""}
                ${viewMode === "portfolio" ? "flex flex-col gap-3 max-w-6xl mx-auto" : ""}
                ${viewMode === "gallery" ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" : ""}
                ${viewMode === "table" ? "w-full overflow-x-auto bg-white dark:bg-gray-950 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm" : ""}
              `}
            >
              {viewMode === "table" ? (
                <table className="w-full text-left border-collapse min-w-[900px]">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-800 text-[11px] font-semibold text-gray-500 uppercase tracking-wider bg-gray-50/50 dark:bg-gray-900/50">
                      <th className="p-4 rounded-tl-2xl">Project</th>
                      <th className="p-4">Owner</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Progress</th>
                      <th className="p-4">Health</th>
                      <th className="p-4 text-right rounded-tr-2xl">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProjects.map((project) => {
                      const owner = members.find(m => m.id === project.ownerId);
                      const projectTasks = getProjectTasks(project.id);
                      const completedTasks = projectTasks.filter(t => t.status === "COMPLETED").length;
                      const progress = projectTasks.length > 0 ? Math.round((completedTasks / projectTasks.length) * 100) : 0;
                      
                      return (
                      <tr 
                        key={project.id} 
                        onClick={() => {
                          if (selectionMode) handleSelectProject(project.id);
                          else navigate(`/projects/${project.id}`);
                        }} 
                        className={`border-b border-gray-100 dark:border-gray-800/50 hover:bg-gray-50 dark:hover:bg-gray-900 cursor-pointer transition-colors group ${selectedProjects.has(project.id) ? 'bg-primary-50/50 dark:bg-primary-900/10' : ''}`}
                      >
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                             {selectionMode && (
                               <div className={`w-5 h-5 rounded flex items-center justify-center border-2 transition-colors mr-1 ${selectedProjects.has(project.id) ? 'bg-primary-600 border-primary-600 text-white' : 'border-gray-300 dark:border-gray-600'}`}>
                                 {selectedProjects.has(project.id) && <CheckSquare className="w-3.5 h-3.5" />}
                               </div>
                             )}
                             <div className="w-9 h-9 rounded-lg flex items-center justify-center text-lg shadow-sm" style={{ backgroundColor: project.brandColor ? `${project.brandColor}15` : "#f3f4f6" }}>
                               {project.emoji || "📁"}
                             </div>
                             <div className="flex flex-col">
                               <span className="font-semibold text-[14px] text-gray-900 dark:text-gray-100 group-hover:text-primary-600 transition-colors">{project.name}</span>
                               {((project as any).clientName || project.department) && (
                                 <span className="text-[11px] text-gray-500">{((project as any).clientName || project.department)}</span>
                               )}
                             </div>
                          </div>
                        </td>
                        <td className="p-4">
                           {owner ? (
                             <div className="flex items-center gap-2">
                               <Avatar className="w-6 h-6 border border-gray-200 dark:border-gray-700">
                                 <AvatarImage src={owner.photoURL || undefined} />
                                 <AvatarFallback className="bg-primary-100 text-[9px] text-primary-700">{owner.displayName?.[0]}</AvatarFallback>
                               </Avatar>
                               <span className="text-[13px] font-medium text-gray-600 dark:text-gray-300">{owner.displayName}</span>
                             </div>
                           ) : (
                             <span className="text-[13px] text-gray-400 italic">Unassigned</span>
                           )}
                        </td>
                        <td className="p-4">
                           <Badge variant="outline" className="text-[10px] uppercase font-semibold">{project.status.replace("_", " ")}</Badge>
                        </td>
                        <td className="p-4 w-32">
                           <div className="flex items-center gap-2 text-[12px] font-medium text-gray-600">
                             <div className="flex-1 h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                               <div className="h-full bg-primary-500 rounded-full" style={{ width: `${progress}%` }} />
                             </div>
                             <span>{progress}%</span>
                           </div>
                        </td>
                        <td className="p-4">
                           {project.health && (
                             <div className="flex items-center gap-1.5">
                               <div className={`w-2 h-2 rounded-full shadow-[0_0_8px_currentColor] ${
                                 project.health === 'HEALTHY' ? 'text-emerald-500 bg-emerald-500' :
                                 project.health === 'AT_RISK' ? 'text-amber-500 bg-amber-500' : 'text-red-500 bg-red-500'
                               }`} />
                               <span className="text-[12px] font-medium capitalize text-gray-700 dark:text-gray-300">{project.health.replace("_", " ").toLowerCase()}</span>
                             </div>
                           )}
                        </td>
                        <td className="p-4 text-right">
                           <button className="p-1.5 rounded-md hover:bg-gray-200 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors" onClick={(e) => e.stopPropagation()}>
                             <MoreHorizontal className="w-4 h-4" />
                           </button>
                        </td>
                      </tr>
                    )})}
                  </tbody>
                </table>
              ) : (
                filteredProjects.map((project) => (
                  <div 
                    key={project.id}
                    className={`${selectionMode ? 'relative cursor-pointer group' : ''}`}
                    onClick={() => {
                      if (selectionMode) {
                        handleSelectProject(project.id);
                      }
                      // otherwise card handles its own navigation
                    }}
                  >
                    {selectionMode && (
                      <div className={`absolute z-10 top-3 right-3 transition-all duration-200`}>
                        <div className={`w-6 h-6 rounded-md border-2 flex items-center justify-center transition-colors ${selectedProjects.has(project.id) ? 'bg-primary-600 border-primary-600' : 'border-gray-300 dark:border-gray-600 bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm group-hover:border-primary-400'}`}>
                          {selectedProjects.has(project.id) && <CheckSquare className="w-4 h-4 text-white" />}
                        </div>
                      </div>
                    )}
                    <div className={`${selectionMode ? 'pointer-events-none transition-transform duration-200 group-hover:scale-[1.02]' : ''} ${selectedProjects.has(project.id) ? 'ring-2 ring-primary-500 ring-offset-2 dark:ring-offset-[#0a0a0a] rounded-[24px]' : ''}`}>
                      <ProjectCard project={project} viewMode={viewMode as any} />
                    </div>
                  </div>
                ))
              )}
            </div>"""

content = content.replace(old_grid, new_grid)

with open("src/pages/projects/ProjectDirectory.tsx", "w") as f:
    f.write(content)
