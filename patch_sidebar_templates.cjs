const fs = require('fs');
let sb = fs.readFileSync('src/components/notes/NotesSidebar.tsx', 'utf8');

if (!sb.includes('DropdownMenuSub')) {
  sb = sb.replace(
    /DropdownMenuTrigger,/,
    'DropdownMenuTrigger,\n  DropdownMenuSub,\n  DropdownMenuSubTrigger,\n  DropdownMenuSubContent,\n  DropdownMenuSeparator,'
  );
}

const templatesMenu = `
                  <DropdownMenuItem onClick={() => onAddNote(note.id)}>
                    <Plus className="w-4 h-4 mr-2" /> Blank Page
                  </DropdownMenuItem>
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger>
                      <FileText className="w-4 h-4 mr-2" /> Template
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent>
                      <DropdownMenuItem onClick={() => onAddNote(note.id, 'meeting')}>Meeting Notes</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onAddNote(note.id, 'brief')}>Project Brief</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onAddNote(note.id, 'sop')}>SOP</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onAddNote(note.id, 'weekly')}>Weekly Report</DropdownMenuItem>
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>
`;

sb = sb.replace(
  /<DropdownMenuItem onClick=\{.*? \/> Add Page Inside\s*<\/DropdownMenuItem>/,
  templatesMenu
);

fs.writeFileSync('src/components/notes/NotesSidebar.tsx', sb);
