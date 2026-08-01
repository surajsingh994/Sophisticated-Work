const fs = require('fs');

let code = fs.readFileSync('src/pages/projects/ProjectLayout.tsx', 'utf8');

const targetContent = `<nav className="flex items-center gap-2 overflow-x-auto no-scrollbar w-full h-full">
          {tabs.map((tab) => (
            <NavLink
              key={tab.label}
              to={tab.path}
              end={tab.exact}
              className={({ isActive }) =>
                \`flex items-center gap-2 px-1 h-full text-sm font-medium whitespace-nowrap border-b-2 transition-colors focus:outline-none \${
                  isActive
                    ? "border-primary-500 text-primary-600 dark:text-primary-400"
                    : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:border-gray-600"
                }\`
              }
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </NavLink>
          ))}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-2 px-1 h-full text-sm font-medium whitespace-nowrap border-b-2 border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:border-gray-600 transition-colors focus:outline-none">
                More
                <ChevronDown className="w-4 h-4" />
              </button>
            </DropdownMenuTrigger>`;

const replacementContent = `<nav className="flex items-center overflow-x-auto no-scrollbar w-full h-full">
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
            </DropdownMenuTrigger>`;

code = code.replace(targetContent, replacementContent);
fs.writeFileSync('src/pages/projects/ProjectLayout.tsx', code);
console.log('Hitboxes updated');
