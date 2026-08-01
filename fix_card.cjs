const fs = require('fs');

let code = fs.readFileSync('src/components/projects/ProjectCard.tsx', 'utf8');

const targetTitle = `<div className="flex items-start gap-3.5">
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
          </div>`;

const replacementTitle = `<div className="flex items-start gap-3.5 flex-1 min-w-0">
             <div 
               className="w-12 h-12 rounded-[14px] flex items-center justify-center text-2xl shadow-sm border border-gray-50 dark:border-gray-800 shrink-0"
               style={{ backgroundColor: brandBg }}
             >
               {project.emoji || "📁"}
             </div>
             <div className="flex flex-col pt-0.5 flex-1 min-w-0 pr-2">
                <h3 className="font-semibold text-[16px] text-gray-900 dark:text-gray-50 leading-[1.25] group-hover:text-primary-600 transition-colors line-clamp-1 md:line-clamp-2" title={project.name}>
                  {project.name}
                </h3>
             </div>
          </div>`;

const targetMiddle = `{/* Middle: Client, Dept, Health, Status */}
        <div className="flex flex-col gap-2.5">
           <div className="flex items-center gap-1.5 text-[12px] font-medium text-gray-600 dark:text-gray-400">
             {((project as any).clientName) ? (
               <span className="truncate max-w-[100px]" title={(project as any).clientName}>{(project as any).clientName}</span>
             ) : (
                <span className="italic text-gray-400">No client</span>
             )}
             <span className="text-gray-300 dark:text-gray-600">•</span>
             <span className="truncate max-w-[100px]" title={project.department}>{project.department || "General"}</span>
           </div>`;

const replacementMiddle = `{/* Middle: Client, Dept, Owner, Health, Status */}
        <div className="flex flex-col gap-2">
           <div className="flex items-center gap-1.5 text-[12px] font-medium text-gray-600 dark:text-gray-400">
             {((project as any).clientName) ? (
               <span className="truncate max-w-[90px]" title={(project as any).clientName}>{(project as any).clientName}</span>
             ) : (
                <span className="italic text-gray-400 shrink-0">No client</span>
             )}
             <span className="text-gray-300 dark:text-gray-600 shrink-0">•</span>
             <span className="truncate max-w-[90px]" title={project.department}>{project.department || "General"}</span>
             {owner && (
               <>
                 <span className="text-gray-300 dark:text-gray-600 shrink-0">•</span>
                 <span className="truncate max-w-[90px]" title={owner.displayName || owner.email}>{owner.displayName?.split(' ')[0] || owner.email?.split('@')[0]}</span>
               </>
             )}
           </div>`;

code = code.replace(targetTitle, replacementTitle);
code = code.replace(targetMiddle, replacementMiddle);
fs.writeFileSync('src/components/projects/ProjectCard.tsx', code);
console.log('ProjectCard updated');
