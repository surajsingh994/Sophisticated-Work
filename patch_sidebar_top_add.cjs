const fs = require('fs');
let sb = fs.readFileSync('src/components/notes/NotesSidebar.tsx', 'utf8');

const topTemplates = `
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-6 w-6">
              <Plus className="w-3.5 h-3.5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onAddNote()}>Blank Page</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onAddNote(undefined, 'meeting')}>Meeting Notes</DropdownMenuItem>
            <DropdownMenuItem onClick={() => onAddNote(undefined, 'brief')}>Project Brief</DropdownMenuItem>
            <DropdownMenuItem onClick={() => onAddNote(undefined, 'sop')}>SOP</DropdownMenuItem>
            <DropdownMenuItem onClick={() => onAddNote(undefined, 'weekly')}>Weekly Report</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
`;

sb = sb.replace(
  /<Button variant="ghost" size="icon" className="h-6 w-6" onClick=\{\(\) => onAddNote\(\)\}>\s*<Plus className="w-3.5 h-3.5" \/>\s*<\/Button>/,
  topTemplates
);

fs.writeFileSync('src/components/notes/NotesSidebar.tsx', sb);
