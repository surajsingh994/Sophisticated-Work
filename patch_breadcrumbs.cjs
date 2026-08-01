const fs = require('fs');
let nv = fs.readFileSync('src/components/notes/NotesView.tsx', 'utf8');

const breadcrumbsHelper = `
  const getBreadcrumbs = (noteId: string): NotesViewNote[] => {
    const crumbs: NotesViewNote[] = [];
    let current = notes.find(n => n.id === noteId);
    while (current) {
      crumbs.unshift(current);
      current = notes.find(n => n.id === current.parentId);
    }
    return crumbs;
  };
`;

nv = nv.replace(
  /const \[isAIOpen, setIsAIOpen\] = useState\(false\);/,
  `const [isAIOpen, setIsAIOpen] = useState(false);\n${breadcrumbsHelper}`
);

fs.writeFileSync('src/components/notes/NotesView.tsx', nv);
