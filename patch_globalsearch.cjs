const fs = require('fs');
let nv = fs.readFileSync('src/components/notes/NotesView.tsx', 'utf8');

if (!nv.includes('GlobalSearchModal')) {
  nv = nv.replace(
    /import \{ NotesSidebar \} from "\.\/NotesSidebar";/,
    'import { NotesSidebar } from "./NotesSidebar";\nimport { GlobalSearchModal } from "./GlobalSearchModal";'
  );

  nv = nv.replace(
    /const \[showVersionHistory, setShowVersionHistory\] = useState\(false\);/,
    `const [showVersionHistory, setShowVersionHistory] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);
`
  );

  nv = nv.replace(
    /<div className="w-64 flex flex-col/,
    `<GlobalSearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} notes={notes} onSelect={setActiveNote} />\n      <div className="w-64 flex flex-col`
  );
  // Also place it at the root return if it is not found
  if (!nv.includes('<GlobalSearchModal')) {
     nv = nv.replace(
       /return \(\n\s*<div/,
       `return (\n    <div`
     );
     nv = nv.replace(
       /return \(\n\s*<div/,
       `return (\n    <>\n      <GlobalSearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} notes={notes} onSelect={setActiveNote} />\n      <div`
     );
     nv = nv.replace(
       /<\/div>\s*\);\s*\}\s*$/,
       `</div>\n    </>\n  );\n}`
     );
  }
}

fs.writeFileSync('src/components/notes/NotesView.tsx', nv);
