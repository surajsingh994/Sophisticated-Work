import React, { useState } from "react";
import { Note, KnowledgeFolder } from "../../types";
import { Button } from "../ui/button";
import { Plus, MoreHorizontal, Folder, FileText, ChevronRight, ChevronDown, File } from "lucide-react";
import { cn } from "../../lib/utils";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../ui/dropdown-menu";

interface Props {
  notes: Note[];
  folders: KnowledgeFolder[];
  activeSpaceId: string | null;
  activeNoteId: string | null;
  onSelectNote: (id: string) => void;
  onCreateDocument: (parentId?: string, spaceId?: string) => void;
  onCreateFolder: (parentId?: string) => void;
}

export function KnowledgeTree({ notes, folders, activeSpaceId, activeNoteId, onSelectNote, onCreateDocument, onCreateFolder }: Props) {
  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({});

  const toggleFolder = (id: string) => {
    setExpandedFolders(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // Filter items by active space
  const legacyFolders = activeSpaceId 
    ? notes.filter(n => n.spaceId === activeSpaceId && n.isFolder).map(n => ({ ...n, name: n.title, spaceId: n.spaceId || "default" }) as any)
    : notes.filter(n => (!n.spaceId || n.spaceId === "default") && n.isFolder).map(n => ({ ...n, name: n.title, spaceId: n.spaceId || "default" }) as any);

  const spaceFolders = [
    ...(activeSpaceId ? folders.filter(f => f.spaceId === activeSpaceId) : folders.filter(f => !f.spaceId || f.spaceId === "default")),
    ...legacyFolders
  ];
    
  const spaceNotes = activeSpaceId
    ? notes.filter(n => n.spaceId === activeSpaceId && !n.isFolder)
    : notes.filter(n => (!n.spaceId || n.spaceId === "default") && !n.isFolder);

  // Helper to render tree
  const renderTree = (parentId: string | null = null, level: number = 0) => {
    const childrenFolders = spaceFolders.filter(f => (f.parentId || null) === parentId);
    const childrenNotes = spaceNotes.filter(n => ((n.folderId || (n as any).parentId) || null) === parentId);

    return (
      <div className="space-y-0.5">
        {childrenFolders.map(folder => (
          <div key={folder.id}>
            <div 
              className={cn(
                "group flex items-center justify-between px-2 py-1.5 rounded text-sm hover:bg-gray-100 dark:hover:bg-gray-800/60 cursor-pointer",
              )}
              style={{ paddingLeft: `${(level * 12) + 8}px` }}
            >
              <div className="flex items-center gap-2 flex-1 min-w-0" onClick={() => toggleFolder(folder.id)}>
                {expandedFolders[folder.id] ? (
                  <ChevronDown className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                )}
                <Folder className="w-4 h-4 text-blue-500 shrink-0 fill-blue-500/20" />
                <span className="truncate text-gray-700 dark:text-gray-200">{folder.name}</span>
              </div>
              <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 shrink-0">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="w-6 h-6 h-6 w-6">
                      <Plus className="w-3.5 h-3.5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onCreateDocument(folder.id, activeSpaceId || undefined); }}>
                      <FileText className="w-4 h-4 mr-2" /> New Document
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onCreateFolder(folder.id); }}>
                      <Folder className="w-4 h-4 mr-2" /> New Folder
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
            {expandedFolders[folder.id] && renderTree(folder.id, level + 1)}
          </div>
        ))}
        {childrenNotes.map(note => (
          <div 
            key={note.id}
            onClick={() => onSelectNote(note.id)}
            className={cn(
              "group flex items-center justify-between px-2 py-1.5 rounded text-sm hover:bg-gray-100 dark:hover:bg-gray-800/60 cursor-pointer",
              activeNoteId === note.id && "bg-gray-100 dark:bg-gray-800"
            )}
            style={{ paddingLeft: `${(level * 12) + 24}px` }}
          >
            <div className="flex items-center gap-2 flex-1 min-w-0">
              {note.icon ? (
                <span className="text-sm shrink-0">{note.icon}</span>
              ) : (
                <FileText className="w-4 h-4 text-gray-400 shrink-0" />
              )}
              <span className={cn("truncate", activeNoteId === note.id ? "text-gray-900 dark:text-white font-medium" : "text-gray-700 dark:text-gray-300")}>
                {note.title || "Untitled"}
              </span>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full py-4">
      <div className="px-4 mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
          {activeSpaceId ? "Space Documents" : "All Documents"}
        </h2>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="w-7 h-7">
              <Plus className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onCreateDocument(undefined, activeSpaceId || undefined)}>
              <FileText className="w-4 h-4 mr-2" /> New Document
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onCreateFolder(undefined)}>
              <Folder className="w-4 h-4 mr-2" /> New Folder
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="flex-1 px-2" style={{ overflowY: "auto" }}>
        {renderTree(null, 0)}
        {spaceNotes.length === 0 && spaceFolders.length === 0 && (
          <div className="text-center py-8 px-4">
            <File className="w-8 h-8 text-gray-300 dark:text-gray-700 mx-auto mb-2" />
            <p className="text-sm text-gray-500 dark:text-gray-400">No documents yet.</p>
            <Button variant="ghost" onClick={() => onCreateDocument()} className="mt-2 h-auto p-0">
              Create your first document
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
