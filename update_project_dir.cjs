const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src/pages/projects/ProjectDirectory.tsx');
let code = fs.readFileSync(filePath, 'utf-8');

// 1. Add imports
if (!code.includes('useEffect')) {
    code = code.replace(/import React, \{ useState, useMemo \} from "react";/, 'import React, { useState, useMemo, useEffect, useRef } from "react";');
}
if (!code.includes('CheckCircle2')) {
    code = code.replace(/Briefcase,/g, 'Briefcase,\n  CheckCircle2,\n  Clock,\n  AlertCircle,');
}

// 2. Inject isScrolled and handleScroll logic
const stateInjection = `  const [selectedProjects, setSelectedProjects] = useState<Set<string>>(new Set());

  const [isScrolled, setIsScrolled] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      if (scrollContainerRef.current) {
        setIsScrolled(scrollContainerRef.current.scrollTop > 20);
      }
    };
    const el = scrollContainerRef.current;
    if (el) {
      el.addEventListener("scroll", handleScroll, { passive: true });
    }
    return () => {
      if (el) el.removeEventListener("scroll", handleScroll);
    };
  }, []);`;

code = code.replace(/  const \[selectedProjects, setSelectedProjects\] = useState<Set<string>>\(new Set\(\)\);/, stateInjection);


// 3. Replace the return statement
const returnStart = code.indexOf('  return (\n    <div className="flex flex-col h-full bg-white dark:bg-[#0a0a0a] overflow-hidden">');
if (returnStart === -1) {
    console.error("Could not find return statement");
    process.exit(1);
}

const newReturn = `  return (
    <div className="flex flex-col h-full bg-[#FAFAFA] dark:bg-[#0a0a0a] overflow-hidden">
      <div 
        ref={scrollContainerRef}
        className="flex-1 overflow-auto bg-transparent relative"
      >
        {/* HEADER 1: EXECUTIVE PORTFOLIO HEADER */}
        <div 
          className={\`
            px-6 md:px-10 lg:px-12 origin-top transition-all ease-[cubic-bezier(0.2,0.8,0.2,1)] duration-300
            \${isScrolled ? 'opacity-0 h-0 py-0 scale-95 pointer-events-none' : 'opacity-100 h-auto pt-10 pb-8 scale-100'}
          \`}
        >
          <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-8 max-w-[1600px] mx-auto">
            {/* Left: Title & Executive Summary */}
            <div className="flex-1 space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gray-900 dark:bg-gray-100 flex items-center justify-center shadow-md">
                  <Briefcase className="w-5 h-5 text-white dark:text-gray-900" />
                </div>
                <div>
                  <h1 className="text-2xl font-semibold text-gray-900 dark:text-white tracking-tight">Projects Portfolio</h1>
                  <p className="text-[14px] text-gray-500 font-medium mt-0.5">Strategic overview and execution tracking</p>
                </div>
              </div>

              {/* Executive Summary Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 lg:gap-4">
                <div className="bg-white dark:bg-gray-900/50 rounded-xl p-4 border border-gray-200/60 dark:border-gray-800 shadow-sm">
                  <div className="flex items-center gap-2 mb-2">
                    <Activity className="w-4 h-4 text-emerald-500" />
                    <span className="text-[12px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Active</span>
                  </div>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">{stats.active}</div>
                </div>
                <div className="bg-white dark:bg-gray-900/50 rounded-xl p-4 border border-gray-200/60 dark:border-gray-800 shadow-sm">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle2 className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                    <span className="text-[12px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Completed</span>
                  </div>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">{stats.completed}</div>
                </div>
                <div className="bg-white dark:bg-gray-900/50 rounded-xl p-4 border border-gray-200/60 dark:border-gray-800 shadow-sm">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertCircle className="w-4 h-4 text-red-500" />
                    <span className="text-[12px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Need Attention</span>
                  </div>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">{stats.atRisk}</div>
                </div>
                <div className="bg-white dark:bg-gray-900/50 rounded-xl p-4 border border-gray-200/60 dark:border-gray-800 shadow-sm">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="w-4 h-4 text-amber-500" />
                    <span className="text-[12px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Overdue Tasks</span>
                  </div>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">{stats.overdue}</div>
                </div>
              </div>
            </div>

            {/* Right: Actions & AI Insight */}
            <div className="w-full xl:w-[340px] shrink-0 space-y-4">
              <div className="flex items-center gap-3 w-full">
                <Button 
                  onClick={() => setIsCreateModalOpen(true)}
                  className="flex-1 h-11 bg-primary-600 hover:bg-primary-700 text-white rounded-xl shadow-sm text-[14px] font-semibold transition-all hover:shadow-md"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  New Project
                </Button>
                <Button variant="outline" className="h-11 px-4 rounded-xl border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 font-semibold shadow-sm bg-white dark:bg-gray-900">
                  <Sparkles className="w-4 h-4 text-primary-500" />
                </Button>
              </div>

              <div className="bg-gradient-to-br from-primary-50/50 to-white dark:from-primary-950/20 dark:to-gray-900/50 p-4 rounded-xl border border-primary-100/50 dark:border-primary-900/30 shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary-100/50 dark:bg-primary-900/20 rounded-full blur-3xl -mr-10 -mt-10 transition-opacity group-hover:opacity-70 opacity-40" />
                <div className="flex items-start gap-3 relative z-10">
                  <Sparkles className="w-4 h-4 text-primary-600 dark:text-primary-400 mt-1 shrink-0" />
                  <div>
                    <h4 className="text-[13px] font-semibold text-primary-900 dark:text-primary-300 mb-1">AI Portfolio Insight</h4>
                    <p className="text-[12px] text-primary-700 dark:text-primary-400/80 leading-relaxed">
                      {stats.atRisk > 0 
                        ? \`\${stats.atRisk} projects require immediate attention. Portfolio execution is slightly off track.\`
                        : "Portfolio execution is healthy. No critical blockers detected across active initiatives."}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* HEADER 2: WORKSPACE TOOLBAR (Sticky) */}
        <div 
          className={\`
            sticky top-0 z-40 transition-all duration-300
            \${isScrolled 
              ? 'bg-white/80 dark:bg-[#0a0a0a]/80 backdrop-blur-xl border-b border-gray-200/60 dark:border-gray-800/60 shadow-sm py-3' 
              : 'bg-transparent border-b-0 py-2'
            }
          \`}
        >
          <div className="max-w-[1600px] mx-auto px-4 md:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
            
            {/* Scrolled-only compact title (fades in) */}
            <div className={\`flex items-center gap-2.5 transition-all duration-300 \${isScrolled ? 'opacity-100 w-auto mr-4' : 'opacity-0 w-0 overflow-hidden m-0'}\`}>
              <div className="w-7 h-7 rounded-lg bg-gray-900 dark:bg-gray-100 flex items-center justify-center shrink-0">
                <Briefcase className="w-3.5 h-3.5 text-white dark:text-gray-900" />
              </div>
              <h2 className="text-[14px] font-semibold text-gray-900 dark:text-white whitespace-nowrap">Projects</h2>
            </div>

            {/* LEFT: Search & Filters */}
            <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto scrollbar-hide flex-1">
              <div className="relative min-w-[220px] max-w-[320px] shrink-0">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
                <Input
                  placeholder="Search projects..."
                  className="h-9 pl-8 pr-3 text-[13px] bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 focus-visible:ring-1 focus-visible:ring-primary-500 shadow-sm rounded-lg transition-all w-full placeholder:text-gray-400"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="h-9 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 gap-2 shrink-0 rounded-lg text-[13px] font-medium shadow-sm px-3.5">
                    <Filter className="w-3.5 h-3.5 text-gray-400" /> 
                    {filterStatus === "ALL" ? "Status" : filterStatus.charAt(0) + filterStatus.slice(1).toLowerCase()}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="center" className="w-40 rounded-xl border border-gray-200 dark:border-gray-800 shadow-xl p-1">
                  <DropdownMenuLabel className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider px-2 py-1.5">Status</DropdownMenuLabel>
                  <DropdownMenuItem className="rounded-lg text-[13px] cursor-pointer focus:bg-gray-50 dark:focus:bg-gray-800/50" onClick={() => setFilterStatus("ALL")}>All Projects</DropdownMenuItem>
                  <DropdownMenuItem className="rounded-lg text-[13px] cursor-pointer focus:bg-gray-50 dark:focus:bg-gray-800/50" onClick={() => setFilterStatus("ACTIVE")}>Active</DropdownMenuItem>
                  <DropdownMenuItem className="rounded-lg text-[13px] cursor-pointer focus:bg-gray-50 dark:focus:bg-gray-800/50" onClick={() => setFilterStatus("PLANNING")}>Planning</DropdownMenuItem>
                  <DropdownMenuItem className="rounded-lg text-[13px] cursor-pointer focus:bg-gray-50 dark:focus:bg-gray-800/50" onClick={() => setFilterStatus("COMPLETED")}>Completed</DropdownMenuItem>
                  <DropdownMenuItem className="rounded-lg text-[13px] cursor-pointer focus:bg-gray-50 dark:focus:bg-gray-800/50" onClick={() => setFilterStatus("ARCHIVED")}>Archived</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="h-9 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 gap-2 shrink-0 rounded-lg text-[13px] font-medium shadow-sm px-3.5">
                    <Users className="w-3.5 h-3.5 text-gray-400" /> 
                    {filterOwner === "ALL" ? "Owner" : (members.find(m => m.id === filterOwner)?.displayName?.split(' ')[0] || members.find(m => m.id === filterOwner)?.email?.split('@')[0] || 'Filtered')}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="center" className="w-48 rounded-xl border border-gray-200 dark:border-gray-800 shadow-xl p-1">
                  <DropdownMenuLabel className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider px-2 py-1.5">Owner</DropdownMenuLabel>
                  <DropdownMenuItem className="rounded-lg text-[13px] cursor-pointer focus:bg-gray-50 dark:focus:bg-gray-800/50" onClick={() => setFilterOwner("ALL")}>All Owners</DropdownMenuItem>
                  {Array.from(new Set(projects.map(p => p.ownerId))).filter(Boolean).map(ownerId => {
                     const m = members.find(m => m.id === ownerId);
                     return (
                       <DropdownMenuItem className="rounded-lg text-[13px] cursor-pointer focus:bg-gray-50 dark:focus:bg-gray-800/50" key={ownerId} onClick={() => setFilterOwner(ownerId as string)}>
                         {m ? m.displayName || m.email : (ownerId as string)}
                       </DropdownMenuItem>
                     );
                  })}
                </DropdownMenuContent>
              </DropdownMenu>

              {(searchQuery !== "" || filterStatus !== "ACTIVE" || filterOwner !== "ALL") && (
                <Button variant="ghost" size="sm" onClick={() => { setSearchQuery(""); setFilterStatus("ACTIVE"); setFilterOwner("ALL"); }} className="h-9 px-2.5 text-gray-500 hover:text-gray-900 dark:hover:text-gray-100 shrink-0 text-[13px]">
                  <X className="w-4 h-4 mr-1.5" /> Clear
                </Button>
              )}
            </div>

            {/* RIGHT: Sort, View Toggle, Select */}
            <div className="flex items-center gap-1.5 shrink-0 ml-auto w-full md:w-auto justify-end">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="h-9 w-9 p-0 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 shadow-sm rounded-lg">
                    <ArrowUpDown className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-40 rounded-xl border border-gray-200 dark:border-gray-800 shadow-xl p-1">
                  <DropdownMenuLabel className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider px-2 py-1.5">Sort by</DropdownMenuLabel>
                  <DropdownMenuItem className="rounded-lg text-[13px] cursor-pointer focus:bg-gray-50 dark:focus:bg-gray-800/50" onClick={() => setSortBy("UPDATED")}>Last Updated</DropdownMenuItem>
                  <DropdownMenuItem className="rounded-lg text-[13px] cursor-pointer focus:bg-gray-50 dark:focus:bg-gray-800/50" onClick={() => setSortBy("CREATED")}>Date Created</DropdownMenuItem>
                  <DropdownMenuItem className="rounded-lg text-[13px] cursor-pointer focus:bg-gray-50 dark:focus:bg-gray-800/50" onClick={() => setSortBy("NAME")}>Project Name</DropdownMenuItem>
                  <DropdownMenuItem className="rounded-lg text-[13px] cursor-pointer focus:bg-gray-50 dark:focus:bg-gray-800/50" onClick={() => setSortBy("PRIORITY")}>Priority</DropdownMenuItem>
                  <DropdownMenuItem className="rounded-lg text-[13px] cursor-pointer focus:bg-gray-50 dark:focus:bg-gray-800/50" onClick={() => setSortBy("HEALTH")}>Health Status</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="rounded-lg text-[13px] cursor-pointer focus:bg-gray-50 dark:focus:bg-gray-800/50 text-gray-500" onClick={() => setSortOrder(prev => prev === "ASC" ? "DESC" : "ASC")}>
                    {sortOrder === "ASC" ? "Sort Descending" : "Sort Ascending"}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <div className="flex items-center bg-gray-100/50 dark:bg-gray-900/50 p-1 rounded-lg border border-gray-200/50 dark:border-gray-800/50">
                 {[
                   { id: "grid", icon: LayoutGrid },
                   { id: "list", icon: ListIcon },
                   { id: "kanban", icon: FolderKanban },
                 ].map(view => (
                   <button
                     key={view.id}
                     onClick={() => setViewMode(view.id as any)}
                     className={\`p-1.5 rounded-md transition-all duration-200 \${viewMode === view.id ? 'bg-white dark:bg-gray-800 shadow-sm text-gray-900 dark:text-white border border-gray-200/50 dark:border-gray-700/50' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}\`}
                   >
                     <view.icon className="w-4 h-4" />
                   </button>
                 ))}
              </div>

              <Button
                 variant={selectionMode ? "default" : "outline"}
                 size="sm"
                 onClick={toggleSelectionMode}
                 className={\`h-9 px-3 ml-1 text-[13px] font-medium rounded-lg shadow-sm transition-all duration-200 \${selectionMode ? 'bg-gray-900 hover:bg-gray-800 dark:bg-gray-100 dark:hover:bg-white text-white dark:text-gray-900' : 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'}\`}
               >
                 <CheckSquare className="w-4 h-4 mr-2" />
                 Select
               </Button>
            </div>
          </div>
        </div>

        {/* PROJECT GRID CONTENT */}
        <div className="max-w-[1600px] mx-auto p-4 md:p-6 lg:p-8 pb-32">
          {/* Bulk Actions Bar */}
          {selectionMode && selectedProjects.size > 0 && (
            <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 bg-gray-900/95 backdrop-blur text-white px-6 py-3.5 rounded-full shadow-2xl flex items-center gap-5 animate-in slide-in-from-bottom-10 fade-in border border-gray-700/50">
              <span className="font-semibold text-[14px]">{selectedProjects.size} selected</span>
              <div className="w-px h-5 bg-gray-700" />
              <Button variant="ghost" size="sm" onClick={handleBulkArchive} className="hover:bg-gray-800 text-gray-300 hover:text-white rounded-full">
                <Archive className="w-4 h-4 mr-2" /> Archive
              </Button>
              <Button variant="ghost" size="sm" onClick={handleBulkDelete} className="hover:bg-red-900/50 text-red-400 hover:text-red-300 rounded-full">
                <Trash2 className="w-4 h-4 mr-2" /> Delete
              </Button>
            </div>
          )}

          {filteredProjects.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center max-w-md mx-auto py-32 animate-in fade-in duration-700">
              <div className="w-28 h-28 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 rounded-[24px] flex items-center justify-center mb-8 rotate-3 shadow-inner border border-white/50 dark:border-gray-700/50">
                <Briefcase className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
                No projects found
              </h3>
              <p className="text-gray-500 mb-10 text-[15px] font-medium leading-relaxed">
                Get started by creating a new project, or try adjusting your filters. A project helps you organize tasks, team members, and resources.
              </p>
              <div className="flex gap-4">
                <Button variant="outline" className="h-12 px-8 rounded-xl border-gray-200 dark:border-gray-800 font-semibold text-[15px] shadow-sm">Import</Button>
                <Button onClick={() => setIsCreateModalOpen(true)} className="h-12 px-8 rounded-xl bg-primary-600 hover:bg-primary-700 text-white shadow-md hover:shadow-lg font-semibold text-[15px] transition-all hover:-translate-y-0.5">
                  <Plus className="w-5 h-5 mr-2" /> Create Project
                </Button>
              </div>
            </div>
          ) : (
            <div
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
                  className={\`\${selectionMode ? 'relative cursor-pointer group' : ''} \${viewMode === 'list' ? 'flex items-center gap-4' : ''}\`}
                  onClick={() => {
                    if (selectionMode) {
                      handleSelectProject(project.id);
                    } else {
                      navigate(\`/projects/\${project.id}\`);
                    }
                  }}
                >
                  {selectionMode && (
                    <div className={\`absolute z-10 \${viewMode === 'list' ? '-left-8 top-1/2 -translate-y-1/2' : 'top-3 right-3'} transition-all duration-200\`}>
                      <div className={\`w-6 h-6 rounded-md border-2 flex items-center justify-center transition-colors \${selectedProjects.has(project.id) ? 'bg-primary-600 border-primary-600' : 'border-gray-300 dark:border-gray-600 bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm group-hover:border-primary-400'}\`}>
                        {selectedProjects.has(project.id) && <CheckSquare className="w-4 h-4 text-white" />}
                      </div>
                    </div>
                  )}
                  <div className={\`\${selectionMode ? 'pointer-events-none transition-transform duration-200 group-hover:scale-[1.02]' : ''} \${selectedProjects.has(project.id) ? 'ring-2 ring-primary-500 ring-offset-2 dark:ring-offset-[#0a0a0a] rounded-[24px]' : ''} \${viewMode === 'list' ? 'flex-1' : ''}\`}>
                    <ProjectCard project={project} viewMode={viewMode} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      
      {/* Create Project Modal */}
      <CreateProjectModal 
        isOpen={isCreateModalOpen} 
        onClose={() => setIsCreateModalOpen(false)} 
      />
    </div>
  );
}
`;

code = code.substring(0, returnStart) + newReturn;
fs.writeFileSync(filePath, code);
