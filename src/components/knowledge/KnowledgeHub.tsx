import React, { useState, useEffect } from "react";
import { useProductivity } from "../../contexts/ProductivityContext";
import { useAuth } from "../../contexts/AuthContext";
import { KnowledgeNav } from "./KnowledgeNav";
import { KnowledgeTree } from "./KnowledgeTree";
import { KnowledgeEditor } from "./KnowledgeEditor";
import { KnowledgeDashboard } from "./KnowledgeDashboard";
import { KnowledgeAssistant } from "./KnowledgeAssistant";
import { Note, KnowledgeSpace, KnowledgeFolder } from "../../types";
import { GlobalSearchModal } from "../notes/GlobalSearchModal";

export function KnowledgeHub() {
  const { notes, knowledgeSpaces, knowledgeFolders, addKnowledgeSpace, addKnowledgeFolder, addNote, updateNote, deleteNote } = useProductivity();
  const { user } = useAuth();
  
  const [activeSpaceId, setActiveSpaceId] = useState<string | null>(null);
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [view, setView] = useState<"DASHBOARD" | "DOCUMENT">("DASHBOARD");
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const handleSelectNote = (id: string) => {
    setActiveNoteId(id);
    setView("DOCUMENT");
  };

  const handleGoHome = () => {
    setActiveNoteId(null);
    setView("DASHBOARD");
  };
  
  const handleCreateDocument = async (parentId?: string, spaceId?: string, template?: string) => {
    if (!user) return;
    const newDoc = {
      title: "Untitled Document",
      content: template ? `<h1>${template}</h1>` : "",
      tags: [],
      isPinned: false,
      isArchived: false,
      userId: user.id,
      folderId: parentId,
      spaceId: spaceId || activeSpaceId || undefined,
      type: "DOCUMENT",
      status: "DRAFT" as any,
    };
    await addNote(newDoc);
    // Ideally we could get the ID and set it as active, but addNote doesn't return the ID right now.
  };

  const activeNote = notes.find(n => n.id === activeNoteId);

  return (
    <div className="flex h-full w-full bg-white dark:bg-[#0c0c0c] overflow-hidden">
      <GlobalSearchModal 
        isOpen={isSearchOpen} 
        onClose={() => setIsSearchOpen(false)} 
        notes={notes as any[]} 
        onSelect={(note) => handleSelectNote(note.id)} 
      />
      {/* Column 1: Navigation */}
      <div className="w-64 border-r border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-[#111111]/50 flex-shrink-0">
        <KnowledgeNav 
          spaces={knowledgeSpaces} 
          activeSpaceId={activeSpaceId} 
          onSelectSpace={setActiveSpaceId}
          onGoHome={handleGoHome}
          onSearchClick={() => setIsSearchOpen(true)}
          onAddSpace={async () => {
             const name = prompt("Space Name");
             if (name && user) {
               await addKnowledgeSpace({ name, workspaceId: "current", createdBy: user.id });
             }
          }}
        />
      </div>

      {/* Column 2: Tree */}
      <div className="w-72 border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-[#0c0c0c] flex-shrink-0">
        <KnowledgeTree 
          notes={notes}
          folders={knowledgeFolders}
          activeSpaceId={activeSpaceId}
          activeNoteId={activeNoteId}
          onSelectNote={handleSelectNote}
          onCreateDocument={handleCreateDocument}
          onCreateFolder={async (parentId) => {
             const name = prompt("Folder Name");
             if (name && user) {
               await addKnowledgeFolder({ name, spaceId: activeSpaceId || "default", parentId, workspaceId: "current", createdBy: user.id });
             }
          }}
        />
      </div>

      {/* Column 3: Editor / Dashboard */}
      <div className="flex-1 flex flex-col min-w-0 bg-white dark:bg-[#0a0a0a] overflow-hidden">
        {view === "DASHBOARD" || !activeNote ? (
          <KnowledgeDashboard notes={notes} onSelectNote={handleSelectNote} onCreateDocument={handleCreateDocument} />
        ) : (
          <KnowledgeEditor note={activeNote} onUpdate={(updates) => updateNote(activeNote.id, updates)} onDelete={() => { deleteNote(activeNote.id); handleGoHome(); }} />
        )}
      </div>

      {/* Column 4: AI Assistant */}
      <div className="w-80 border-l border-gray-200 dark:border-gray-800 bg-white dark:bg-[#0c0c0c] flex-shrink-0 flex flex-col hidden lg:flex">
        <KnowledgeAssistant activeNote={activeNote} onUpdateNote={(updates) => activeNote && updateNote(activeNote.id, updates)} />
      </div>
    </div>
  );
}
