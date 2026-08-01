import React, { useState } from "react";
import { ChevronRight, ChevronDown, FileText, FolderOpen, MoreVertical, Plus, Hash, Trash2, Edit2, Copy, Archive, FolderInput } from "lucide-react";
import { Button } from "../ui/button";
import { cn } from "../../lib/utils";
import { NotesViewNote } from "./NotesView";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuSeparator,
} from "../ui/dropdown-menu";

interface NotesSidebarProps {
  notes: NotesViewNote[];
  activeNote: NotesViewNote | null;
  onSelectNote: (note: NotesViewNote) => void;
  onAddNote: (parentId?: string, template?: string, spaceId?: string) => Promise<void>;
  onAddFolder?: (parentId?: string) => Promise<void>;
  onUpdateNote: (id: string, updates: Partial<NotesViewNote>) => Promise<void>;
  onDeleteNote?: (id: string) => Promise<void>;
}

export function NotesSidebar({
  notes,
  activeNote,
  onSelectNote,
  onAddNote,
  onAddFolder,
  onUpdateNote,
  onDeleteNote,
}: NotesSidebarProps) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [draggedId, setDraggedId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleDragStart = (e: React.DragEvent, id: string) => {
    e.dataTransfer.setData("text/plain", id);
    setDraggedId(id);
    e.stopPropagation();
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent, targetId: string | null) => {
    e.preventDefault();
    e.stopPropagation();
    const sourceId = e.dataTransfer.getData("text/plain");
    if (sourceId && sourceId !== targetId && onUpdateNote) {
      let currentTarget = targetId;
      let isCircular = false;
      while (currentTarget) {
        const targetNote = notes.find(n => n.id === currentTarget);
        if (targetNote?.parentId === sourceId) {
          isCircular = true;
          break;
        }
        currentTarget = targetNote?.parentId || null;
      }
      
      if (!isCircular) {
        onUpdateNote(sourceId, { parentId: targetId });
      }
    }
    setDraggedId(null);
  };

  const renderTree = (parentId: string | null, depth = 0) => {
    const children = notes
      .filter((n) => (n.parentId || null) === parentId)
      .sort((a, b) => (a.title || "").localeCompare(b.title || ""));

    return children.map((note) => {
      const hasChildren = notes.some((n) => n.parentId === note.id);
      const isExpanded = expanded[note.id];
      const isActive = activeNote?.id === note.id;

      return (
        <div key={note.id}>
          <div
            draggable
            onDragStart={(e) => handleDragStart(e, note.id)}
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, note.id)}
            className={cn(
              "flex items-center group rounded-md cursor-pointer text-sm mb-0.5",
              isActive
                ? "bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 font-medium"
                : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
            )}
            style={{ paddingLeft: (depth * 12 + 8) + 'px' }}
            onClick={() => onSelectNote(note)}
          >
            <div
              className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-400 mr-1"
              onClick={(e) => {
                e.stopPropagation();
                if (hasChildren) toggleExpand(note.id);
              }}
            >
              {hasChildren ? (
                isExpanded ? (
                  <ChevronDown className="w-3.5 h-3.5" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5" />
                )
              ) : (
                <div className="w-3.5 h-3.5" />
              )}
            </div>

            {note.icon ? (
              <span className="mr-2 text-sm">{note.icon}</span>
            ) : (
              <FileText className={cn("w-4 h-4 mr-2 opacity-50", isActive && "text-primary-600 opacity-100")} />
            )}

            <span className="truncate flex-1 py-1.5">{note.title || "Untitled"}</span>

            <div className="opacity-0 group-hover:opacity-100 flex items-center pr-1 shrink-0" onClick={e => e.stopPropagation()}>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-6 w-6">
                    <MoreVertical className="w-3 h-3" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem onClick={() => onAddNote(note.id, undefined, activeSpace)}>
                    <Plus className="w-4 h-4 mr-2" /> Add Page Inside
                  </DropdownMenuItem>
                  {onAddFolder && (
                    <DropdownMenuItem onClick={() => onAddFolder(note.id)}>
                      <FolderInput className="w-4 h-4 mr-2" /> Add Folder Inside
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem onClick={() => {
                    const newTitle = prompt("New title:", note.title);
                    if (newTitle) onUpdateNote(note.id, { title: newTitle });
                  }}>
                    <Edit2 className="w-4 h-4 mr-2" /> Rename
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => {
                     onAddNote(note.parentId || undefined).then(() => {})
                  }}>
                    <Copy className="w-4 h-4 mr-2" /> Duplicate
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onUpdateNote(note.id, { status: 'Archived' })}>
                    <Archive className="w-4 h-4 mr-2" /> Archive
                  </DropdownMenuItem>
                  {onDeleteNote && (
                    <DropdownMenuItem onClick={() => onDeleteNote(note.id)} className="text-red-600">
                      <Trash2 className="w-4 h-4 mr-2" /> Delete
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
          {isExpanded && hasChildren && (
            <div className="w-full">
              {renderTree(note.id, depth + 1)}
            </div>
          )}
        </div>
      );
    });
  };

  const spaces = ['Workspace', 'Team', 'Project', 'Department', 'Personal'];
  const [activeSpace, setActiveSpace] = useState('Workspace');

  return (
    <div 
      className="w-64 flex flex-col bg-gray-50/50 dark:bg-gray-900/50 border-r border-gray-200 dark:border-gray-800 shrink-0 h-full overflow-hidden"
      onDragOver={handleDragOver}
      onDrop={(e) => handleDrop(e, null)} 
    >
      <div className="p-3 border-b border-gray-200 dark:border-gray-800">
        <select 
          className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md p-1.5 text-sm font-medium"
          value={activeSpace}
          onChange={e => setActiveSpace(e.target.value)}
        >
          {spaces.map(s => <option key={s} value={s}>{s} Space</option>)}
        </select>
      </div>

      <div className="p-2 flex items-center justify-between">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider pl-2">Pages</span>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-6 w-6">
              <Plus className="w-3.5 h-3.5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onAddNote(undefined, undefined, activeSpace)}>Blank Page</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onAddNote(undefined, 'meeting', activeSpace)}>Meeting Notes</DropdownMenuItem>
            <DropdownMenuItem onClick={() => onAddNote(undefined, 'brief', activeSpace)}>Project Brief</DropdownMenuItem>
            <DropdownMenuItem onClick={() => onAddNote(undefined, 'sop', activeSpace)}>SOP</DropdownMenuItem>
            <DropdownMenuItem onClick={() => onAddNote(undefined, 'weekly', activeSpace)}>Weekly Report</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

      </div>

      <div className="flex-1 overflow-y-auto px-2 pb-4">
        {renderTree(null)}
      </div>
    </div>
  );
}
