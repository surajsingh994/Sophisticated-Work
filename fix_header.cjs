const fs = require('fs');

let code = fs.readFileSync('src/pages/projects/ProjectLayout.tsx', 'utf8');

const regex = /\{\/\* 2\. Sticky Tabs Bar.*?<\/nav>\s*<\/div>\s*<\/div>/s;

const replacementContent = `{/* 2. Sticky Tabs Bar - Single Navigation Container */}
      <div className="flex-none sticky top-0 z-40 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 h-14 px-4 md:px-8 flex items-center">
        
        <div 
          className={\`flex items-center gap-3 shrink-0 cursor-pointer overflow-hidden transition-all duration-300 ease-in-out \${
            isScrolled ? "max-w-[300px] opacity-100 mr-6" : "max-w-0 opacity-0 mr-0 pointer-events-none"
          }\`} 
          onClick={() => {
             const mainEl = document.querySelector('main');
             if (mainEl) {
               mainEl.scrollTo({ top: 0, behavior: 'smooth' });
             }
          }}
        >
          <div 
            className="w-8 h-8 rounded-lg flex items-center justify-center text-sm shrink-0"
            style={{ backgroundColor: project.brandColor ? \`\${project.brandColor}15\` : "#f3f4f6" }}
          >
            {project.emoji || "📁"}
          </div>
          <span className="font-bold text-gray-900 dark:text-gray-50 text-base truncate">
            {project.name}
          </span>
        </div>

        <nav className="flex items-center overflow-x-auto no-scrollbar w-full h-full">
          {tabs.map((tab) => (
            <NavLink
              key={tab.label}
              to={tab.path}
              end={tab.exact}
              className={({ isActive }) =>
                \`flex items-center gap-2 px-3 h-full text-sm font-medium whitespace-nowrap border-b-2 transition-colors focus:outline-none \${
                  isActive
                    ? "border-primary-500 text-primary-600 dark:text-primary-400 bg-primary-50/50 dark:bg-primary-900/10"
                    : "border-transparent text-gray-500 hover:text-gray-800 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800/50"
                }\`
              }
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </NavLink>
          ))}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-2 px-3 h-full text-sm font-medium whitespace-nowrap border-b-2 border-transparent text-gray-500 hover:text-gray-800 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors focus:outline-none cursor-pointer">
                More
                <ChevronDown className="w-4 h-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={() => navigate(\`/projects/\${project.id}/activity\`)}>
                <History className="w-4 h-4 mr-2" /> Activity
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate(\`/projects/\${project.id}/discussions\`)}>
                <Sparkles className="w-4 h-4 mr-2" /> Discussions
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </nav>
      </div>`;

if (regex.test(code)) {
    code = code.replace(regex, replacementContent);
    fs.writeFileSync('src/pages/projects/ProjectLayout.tsx', code);
    console.log('Update successful');
} else {
    console.log('Regex did not match!');
}
