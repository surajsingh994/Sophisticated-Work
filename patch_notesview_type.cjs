const fs = require('fs');
let nv = fs.readFileSync('src/components/notes/NotesView.tsx', 'utf8');

nv = nv.replace(
  /export interface NotesViewNote \{/,
  `export interface NotesViewNote {
  parentId?: string | null;
  space?: 'Workspace' | 'Project' | 'Team' | 'Department' | 'Personal';
  icon?: string;
  coverImage?: string;
  color?: string;
  status?: 'Draft' | 'In Review' | 'Approved' | 'Published' | 'Archived';
  owner?: string;
  tags?: string[];
  isFolder?: boolean;`
);

fs.writeFileSync('src/components/notes/NotesView.tsx', nv);
