const fs = require('fs');
let nv = fs.readFileSync('src/components/notes/NotesView.tsx', 'utf8');

if (!nv.includes('KnowledgeGraphModal')) {
  nv = nv.replace(
    /import \{ GlobalSearchModal \} from "\.\/GlobalSearchModal";/,
    `import { GlobalSearchModal } from "./GlobalSearchModal";\nimport { KnowledgeGraphModal } from "./KnowledgeGraphModal";\nimport { Network } from "lucide-react";`
  );

  nv = nv.replace(
    /const \[isSearchOpen, setIsSearchOpen\] = useState\(false\);/,
    `const [isSearchOpen, setIsSearchOpen] = useState(false);\n  const [isGraphOpen, setIsGraphOpen] = useState(false);`
  );

  nv = nv.replace(
    /<GlobalSearchModal isOpen=\{isSearchOpen\} onClose=\{\(\) => setIsSearchOpen\(false\)\} notes=\{notes\} onSelect=\{setActiveNote\} \/>/,
    `<GlobalSearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} notes={notes} onSelect={setActiveNote} />\n      <KnowledgeGraphModal isOpen={isGraphOpen} onClose={() => setIsGraphOpen(false)} notes={notes} onSelect={setActiveNote} />`
  );

  nv = nv.replace(
    /title="Table of Contents">/,
    `title="Table of Contents">\n            <Button variant="ghost" size="sm" onClick={() => setIsGraphOpen(true)} title="Knowledge Graph">\n              <Network className="w-4 h-4 mr-2" /> Graph\n            </Button>`
  );
}

fs.writeFileSync('src/components/notes/NotesView.tsx', nv);
