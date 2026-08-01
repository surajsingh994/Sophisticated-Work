const fs = require('fs');

let code = fs.readFileSync('src/pages/projects/ProjectDetails.tsx', 'utf8');

// fix project.dueDate -> (project as any).dueDate
code = code.replace(/project\.dueDate/g, '(project as any).dueDate');

// fix project.clientName -> (project as any).clientName
code = code.replace(/project\.clientName/g, '(project as any).clientName');

// add DropdownMenuSeparator import
if (!code.includes('DropdownMenuSeparator')) {
  code = code.replace('DropdownMenuTrigger,', 'DropdownMenuTrigger,\n  DropdownMenuSeparator,');
}

fs.writeFileSync('src/pages/projects/ProjectDetails.tsx', code);
