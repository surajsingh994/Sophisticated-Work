import re

with open('src/pages/projects/ProjectDetails.tsx', 'r') as f:
    content = f.read()

target = """        <div className="px-4 md:px-8">
          <motion.div layout className={`flex ${isHeaderCollapsed ? 'flex-row items-center justify-between py-3' : 'flex-col lg:flex-row lg:items-start justify-between gap-6 pt-6'}`}>
            
            {/* LEFT: Project Title Area */}"""

replacement = """        <div className={`px-4 md:px-8 flex ${isHeaderCollapsed ? 'flex-row items-center gap-6 h-16' : 'flex-col'}`}>
          <motion.div layout className={`flex ${isHeaderCollapsed ? 'flex-row items-center gap-4 shrink-0' : 'flex-col lg:flex-row lg:items-start justify-between gap-6 pt-6'}`}>
            
            {/* LEFT: Project Title Area */}"""

content = content.replace(target, replacement)

target2 = """            </motion.div>
          </motion.div>
          
          {/* Quick Stats Below */}"""

replacement2 = """            </motion.div>
          </motion.div>

          <AnimatePresence>
            {isHeaderCollapsed && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-px h-6 bg-gray-200 dark:bg-gray-800 shrink-0 hidden lg:block" />
            )}
          </AnimatePresence>

          {/* Quick Stats Below */}"""

content = content.replace(target2, replacement2)

target3 = """          </AnimatePresence>

          <motion.nav layout className={`flex items-center gap-2 overflow-x-auto no-scrollbar border-gray-100 dark:border-gray-800 ${isHeaderCollapsed ? 'mt-2 pt-0 border-t-0' : 'mt-8 pt-2 border-t'}`}>
            {tabs.map((tab) => ("""

replacement3 = """          </AnimatePresence>

          <motion.nav layout className={`flex items-center gap-2 overflow-x-auto no-scrollbar border-gray-100 dark:border-gray-800 ${isHeaderCollapsed ? 'flex-1 min-w-0 mask-image-right' : 'mt-8 pt-2 border-t'}`}>
            {tabs.map((tab) => ("""

content = content.replace(target3, replacement3)

target4 = """              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 px-1 py-4 text-sm font-medium whitespace-nowrap border-b-2 border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:border-gray-600 transition-colors focus:outline-none">
                  More
                  <ChevronDown className="w-4 h-4" />
                </button>
              </DropdownMenuTrigger>"""

replacement4 = """              <DropdownMenuTrigger asChild>
                <button className={`flex items-center gap-2 px-1 ${isHeaderCollapsed ? 'py-1' : 'py-4'} text-sm font-medium whitespace-nowrap border-b-2 border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:border-gray-600 transition-colors focus:outline-none`}>
                  More
                  <ChevronDown className="w-4 h-4" />
                </button>
              </DropdownMenuTrigger>"""
content = content.replace(target4, replacement4)

target5 = """                className={({ isActive }) =>
                  `flex items-center gap-2 px-1 py-4 text-sm font-medium whitespace-nowrap border-b-2 transition-colors focus:outline-none ${
                    isActive"""

replacement5 = """                className={({ isActive }) =>
                  `flex items-center gap-2 px-1 ${isHeaderCollapsed ? 'py-1' : 'py-4'} text-sm font-medium whitespace-nowrap border-b-2 transition-colors focus:outline-none ${
                    isActive"""
content = content.replace(target5, replacement5)

with open('src/pages/projects/ProjectDetails.tsx', 'w') as f:
    f.write(content)

