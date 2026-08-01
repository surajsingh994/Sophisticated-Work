import re

with open('src/components/knowledge/KnowledgeHub.tsx', 'r') as f:
    content = f.read()

# Add GlobalSearchModal import
import_target = """import { Note, KnowledgeSpace, KnowledgeFolder } from "../../types";"""
import_replacement = """import { Note, KnowledgeSpace, KnowledgeFolder } from "../../types";
import { GlobalSearchModal } from "../notes/GlobalSearchModal";"""
content = content.replace(import_target, import_replacement)

# Add search state
state_target = """  const [view, setView] = useState<"DASHBOARD" | "DOCUMENT">("DASHBOARD");"""
state_replacement = """  const [view, setView] = useState<"DASHBOARD" | "DOCUMENT">("DASHBOARD");
  const [isSearchOpen, setIsSearchOpen] = useState(false);"""
content = content.replace(state_target, state_replacement)

# Pass onSearchClick to nav
nav_target = """        <KnowledgeNav 
          spaces={knowledgeSpaces} 
          activeSpaceId={activeSpaceId} 
          onSelectSpace={setActiveSpaceId}
          onGoHome={handleGoHome}"""
nav_replacement = """        <KnowledgeNav 
          spaces={knowledgeSpaces} 
          activeSpaceId={activeSpaceId} 
          onSelectSpace={setActiveSpaceId}
          onGoHome={handleGoHome}
          onSearchClick={() => setIsSearchOpen(true)}"""
content = content.replace(nav_target, nav_replacement)

# Add GlobalSearchModal component
jsx_target = """  return (
    <div className="flex h-full w-full bg-white dark:bg-[#0c0c0c] overflow-hidden">"""
jsx_replacement = """  return (
    <div className="flex h-full w-full bg-white dark:bg-[#0c0c0c] overflow-hidden">
      <GlobalSearchModal 
        isOpen={isSearchOpen} 
        onClose={() => setIsSearchOpen(false)} 
        notes={notes as any[]} 
        onSelect={(note) => handleSelectNote(note.id)} 
      />"""
content = content.replace(jsx_target, jsx_replacement)

with open('src/components/knowledge/KnowledgeHub.tsx', 'w') as f:
    f.write(content)

