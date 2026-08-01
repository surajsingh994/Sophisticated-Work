const fs = require('fs');
let content = fs.readFileSync('src/pages/projects/ProjectCopilot.tsx', 'utf-8');

const dependencyHTML = `
        {/* Dependency Graph */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold flex items-center gap-2 text-gray-900 dark:text-white">
              <Activity className="w-5 h-5 text-indigo-500" />
              Dependency Graph
            </h3>
            <span className="text-xs px-2 py-1 bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300 rounded-full font-medium">Critical Path</span>
          </div>
          <div className="relative h-48 bg-gray-50 dark:bg-gray-900/50 rounded-lg border border-gray-100 dark:border-gray-800 overflow-hidden flex items-center justify-center">
            {/* Simple Mock Dependency Visual */}
            <svg className="w-full h-full" viewBox="0 0 400 200" preserveAspectRatio="xMidYMid meet">
              <path d="M 50 100 L 150 50" stroke="#cbd5e1" strokeWidth="2" fill="none" strokeDasharray="4" />
              <path d="M 50 100 L 150 150" stroke="#cbd5e1" strokeWidth="2" fill="none" />
              <path d="M 150 50 L 250 100" stroke="#cbd5e1" strokeWidth="2" fill="none" />
              <path d="M 150 150 L 250 100" stroke="#cbd5e1" strokeWidth="2" fill="none" />
              <path d="M 250 100 L 350 100" stroke="#818cf8" strokeWidth="3" fill="none" />
              
              <g transform="translate(50, 100)">
                <circle cx="0" cy="0" r="16" fill="#fff" stroke="#64748b" strokeWidth="2" />
                <text x="0" y="4" textAnchor="middle" fontSize="10" fill="#475569" fontWeight="bold">T1</text>
              </g>
              <g transform="translate(150, 50)">
                <circle cx="0" cy="0" r="16" fill="#fff" stroke="#64748b" strokeWidth="2" />
                <text x="0" y="4" textAnchor="middle" fontSize="10" fill="#475569" fontWeight="bold">T2</text>
              </g>
              <g transform="translate(150, 150)">
                <circle cx="0" cy="0" r="16" fill="#fff" stroke="#64748b" strokeWidth="2" />
                <text x="0" y="4" textAnchor="middle" fontSize="10" fill="#475569" fontWeight="bold">T3</text>
              </g>
              <g transform="translate(250, 100)">
                <circle cx="0" cy="0" r="16" fill="#eef2ff" stroke="#6366f1" strokeWidth="2" />
                <text x="0" y="4" textAnchor="middle" fontSize="10" fill="#4f46e5" fontWeight="bold">T4</text>
              </g>
              <g transform="translate(350, 100)">
                <circle cx="0" cy="0" r="16" fill="#fff" stroke="#64748b" strokeWidth="2" strokeDasharray="2" />
                <text x="0" y="4" textAnchor="middle" fontSize="10" fill="#475569" fontWeight="bold">T5</text>
              </g>
            </svg>
            <div className="absolute bottom-3 left-4 right-4 flex justify-between text-[10px] text-gray-500 font-medium">
              <span>Phase 1</span>
              <span>Phase 2</span>
              <span>Phase 3</span>
            </div>
          </div>
        </div>
`;

if (!content.includes('Dependency Graph')) {
  content = content.replace(
    /<div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">\s*<div className="flex items-center justify-between mb-6">\s*<h3 className="font-semibold flex items-center gap-2 text-gray-900 dark:text-white">\s*<Activity className="w-5 h-5 text-indigo-500" \/>\s*Team Performance\s*<\/h3>/,
    dependencyHTML + '\n          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">\n             <div className="flex items-center justify-between mb-6">\n                <h3 className="font-semibold flex items-center gap-2 text-gray-900 dark:text-white">\n                  <Activity className="w-5 h-5 text-indigo-500" />\n                  Team Performance\n                </h3>'
  );
  fs.writeFileSync('src/pages/projects/ProjectCopilot.tsx', content);
}
