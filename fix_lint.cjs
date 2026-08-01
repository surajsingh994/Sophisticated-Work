const fs = require('fs');

let projectCardCode = fs.readFileSync('src/components/projects/ProjectCard.tsx', 'utf8');
projectCardCode = projectCardCode.replace('import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../ui/tooltip";\n', '');
fs.writeFileSync('src/components/projects/ProjectCard.tsx', projectCardCode);

let projectDirCode = fs.readFileSync('src/pages/projects/ProjectDirectory.tsx', 'utf8');
projectDirCode = projectDirCode.replace(/DropdownMenuCheckboxItem/g, 'DropdownMenuItem');
projectDirCode = projectDirCode.replace(/checked={[^}]+} onCheckedChange={\(\) => setFilterStatus\("([^"]+)"\)}/g, 'onClick={() => setFilterStatus("$1")}');
projectDirCode = projectDirCode.replace(/checked={[^}]+} onCheckedChange={\(\) => setFilterOwner\("([^"]+)"\)}/g, 'onClick={() => setFilterOwner("$1")}');
projectDirCode = projectDirCode.replace(/checked={[^}]+} onCheckedChange={\(\) => setFilterOwner\(ownerId\)}/g, 'onClick={() => setFilterOwner(ownerId)}');
projectDirCode = projectDirCode.replace(/checked={[^}]+} onCheckedChange={\(\) => setSortBy\("([^"]+)"\)}/g, 'onClick={() => setSortBy("$1")}');

fs.writeFileSync('src/pages/projects/ProjectDirectory.tsx', projectDirCode);

