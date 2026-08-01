import React, { useState, useEffect, useRef } from "react";
import { Eye, StickyNote, Search, Plus, MoreHorizontal, Pin, Calendar, Maximize2, Minimize2, ArrowLeft, Share, History, MessageSquare, Focus, ChevronRight, FileText } from "lucide-react";
import { Button } from "../ui/button";
import { toast } from "sonner";
import { cn } from "../../lib/utils";
import { TipTapEditor } from "./TipTapEditor";
import { NotesSidebar } from "./NotesSidebar";
import { GlobalSearchModal } from "./GlobalSearchModal";
import { KnowledgeGraphModal } from "./KnowledgeGraphModal";
import { Network } from "lucide-react";
import { AIAssistantSidebar } from "./AIAssistantSidebar";
import { VersionHistorySidebar } from "./VersionHistorySidebar";
import { DocumentInsights } from "./DocumentInsights";
import { addDoc, collection } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { useAuth } from "../../contexts/AuthContext";
import { FirestoreProvider } from "../../lib/yjs-firestore-provider";
import * as Y from "yjs";
import { Sparkles } from "lucide-react";
import { Bot } from "lucide-react";

export interface NotesViewNote {
  parentId?: string | null;
  space?: 'Workspace' | 'Project' | 'Team' | 'Department' | 'Personal';
  icon?: string;
  coverImage?: string;
  color?: string;
  status?: 'Draft' | 'In Review' | 'Approved' | 'Published' | 'Archived';
  owner?: string;
  tags?: string[];
  isFolder?: boolean;
  id: string;
  title: string;
  content: string;
  versions?: { timestamp: number, content: string, type: 'AI' | 'User' | string, editor?: string }[];
  isPinned: boolean;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: any;
}

interface NotesViewProps {
  projectId?: string;
  searchQuery?: string;
  notes: NotesViewNote[];
  onAddNote: (parentId?: string, template?: string) => Promise<void>;
  onAddFolder?: (parentId?: string) => Promise<void>;
  onUpdateNote: (id: string, updates: Partial<NotesViewNote>) => Promise<void>;
  onDeleteNote?: (id: string) => Promise<void>;
}

export function NotesView({
  searchQuery = "",
  notes,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
  onAddFolder,
  projectId,
}: NotesViewProps) {
  
  const handleCreateTaskFromInsight = async (taskName: string) => {
    if (!user || !projectId) return;
    try {
      await addDoc(collection(db, "tasks"), {
        title: taskName,
        projectId,
        status: "PENDING",
        priority: "MEDIUM",
        assigneeId: "unassigned",
        description: `Generated from note: ${activeNote?.title}`,
        createdAt: new Date().toISOString(),
        isDeleted: false
      });
      alert("Task created!");
    } catch(e) {
      console.error(e);
      alert("Failed to create task");
    }
  };

  const [activeNote, setActiveNote] = useState<NotesViewNote | null>(
    notes[0] || null,
  );
  const [isFullView, setIsFullView] = useState(false);
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [isAIOpen, setIsAIOpen] = useState(false);

  const getBreadcrumbs = (noteId: string): NotesViewNote[] => {
    const crumbs: NotesViewNote[] = [];
    let current = notes.find(n => n.id === noteId);
    while (current) {
      crumbs.unshift(current);
      current = notes.find(n => n.id === current.parentId);
    }
    return crumbs;
  };

  const [showVersionHistory, setShowVersionHistory] = useState(false);
  const [showTOC, setShowTOC] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isGraphOpen, setIsGraphOpen] = useState(false);
  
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

  const [showInsights, setShowInsights] = useState(false);
  const { user } = useAuth();

  // Autosave tracking
  const [editorInstance, setEditorInstance] = useState<any>(null);
  const [saveStatus, setSaveStatus] = useState<"Saved" | "Saving...">("Saved");
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const [provider, setProvider] = useState<FirestoreProvider | null>(null);
  const [awarenessStates, setAwarenessStates] = useState<any[]>([]);

  useEffect(() => {
    if (!activeNote?.id) {
       setProvider(null);
       setAwarenessStates([]);
       return;
    }
    const ydoc = new Y.Doc();
    const newProvider = new FirestoreProvider(ydoc, activeNote.id, user);
    
    const updateAwareness = () => {
       const states = Array.from(newProvider.awareness.getStates().values());
       setAwarenessStates(states);
    };
    newProvider.awareness.on('change', updateAwareness);
    updateAwareness();

    setProvider(newProvider);
    
    return () => {
      newProvider.destroy();
    };
  }, [activeNote?.id, user]);

  useEffect(() => {
    if (activeNote) {
      const updated = notes.find((n) => n.id === activeNote.id);
      if (updated && updated.updatedAt !== activeNote.updatedAt) {
        // Only update if it changed significantly from outside
        // to avoid jumping if we are currently editing
        // Actually for simplicity, we just keep activeNote state mostly local for typing
      }
    } else if (notes.length > 0) {
      setActiveNote(notes[0]);
    }
  }, [notes]);

  const handleUpdateActiveNoteContent = (content: string) => {
    if (!activeNote) return;
    setActiveNote({ ...activeNote, content });
    setSaveStatus("Saving...");

    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      onUpdateNote(activeNote.id, { content }).then(() =>
        setSaveStatus("Saved"),
      );
    }, 1000);
  };

  const handleUpdateActiveNoteTitle = (title: string) => {
    if (!activeNote) return;
    setActiveNote({ ...activeNote, title });
    setSaveStatus("Saving...");

    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      onUpdateNote(activeNote.id, { title }).then(() => setSaveStatus("Saved"));
    }, 1000);
  };

  // Keyboard shortcut for Focus Mode escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isFocusMode) {
        setIsFocusMode(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isFocusMode]);

  const filteredNotes = notes.filter(
    (n) =>
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.content.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const pinnedNotes = filteredNotes.filter((n) => n.isPinned);
  const otherNotes = filteredNotes.filter((n) => !n.isPinned);

  const containerClasses = cn(
    isFullView
      ? "fixed inset-0 z-50 bg-gray-50 dark:bg-[#0c0c0c] flex flex-col transition-all duration-300"
      : "max-w-6xl mx-auto h-[calc(100vh-14rem)] flex gap-6 transition-all duration-300 relative",
    isAIOpen ? "pr-[420px]" : "",
    showVersionHistory ? "pr-[320px]" : ""
  );

  return (
    <>
      <GlobalSearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} notes={notes} onSelect={setActiveNote} />
      <KnowledgeGraphModal isOpen={isGraphOpen} onClose={() => setIsGraphOpen(false)} notes={notes} onSelect={setActiveNote} />
      <div className={containerClasses}>
      {/* Full View Header */}
      {isFullView && !isFocusMode && (
        <div className="flex items-center justify-between p-4 bg-white dark:bg-[#111111] border-b border-gray-200 dark:border-gray-800 shrink-0">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setIsFullView(false);
                setIsFocusMode(false);
              }}
              className="text-gray-500 gap-2"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Project
            </Button>
            <div className="h-4 w-px bg-gray-300 dark:bg-gray-700" />
            <span className="text-sm text-gray-400 font-medium">
              {saveStatus}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="text-gray-500 hover:text-gray-900 dark:hover:text-gray-100 gap-2"
            >
              <MessageSquare className="w-4 h-4" /> Comments
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-gray-500 hover:text-gray-900 dark:hover:text-gray-100 gap-2"
            >
              <History className="w-4 h-4" /> History
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-gray-500 hover:text-gray-900 dark:hover:text-gray-100 gap-2"
            >
              <Share className="w-4 h-4" /> Share
            </Button>
            <div className="h-4 w-px bg-gray-300 dark:bg-gray-700 mx-2" />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsFocusMode(true)}
              className="text-primary-600 hover:text-primary-700 hover:bg-primary-50 dark:hover:bg-primary-900/20 gap-2"
            >
              <Focus className="w-4 h-4" /> Focus Mode
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsFullView(false)}
              className="text-gray-500"
            >
              <Minimize2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}

      <div
        className={cn(
          "flex flex-1 overflow-hidden",
          isFullView && "justify-center",
        )}
      >
        {/* Notes List (Hidden in Full View) */}
        {!isFullView && (
          <NotesSidebar
            notes={notes}
            activeNote={activeNote}
            onSelectNote={setActiveNote}
            onAddNote={onAddNote}
            onAddFolder={onAddFolder}
            onUpdateNote={onUpdateNote}
            onDeleteNote={onDeleteNote}
          />
        )}
        
        {/* Note Editor Area */}
        <div
          className={cn(
            "flex flex-col overflow-hidden bg-white dark:bg-[#111111] transition-all duration-300 relative shadow-sm",
            isFullView
              ? "w-full max-w-[1200px] border-x border-gray-200 dark:border-gray-800"
              : "flex-1 rounded-xl border border-gray-200 dark:border-gray-700",
          )}
        >
          {activeNote ? (
            <>
              {/* Metadata / Action Bar (Hidden in Focus Mode) */}
              {!isFocusMode && (
                <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between bg-gray-50/50 dark:bg-gray-800/20 shrink-0">
                  
                  <div className="flex items-center gap-3 text-sm text-gray-500">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-4 h-4" /> Last edited recently
                    </span>
                    {!isFullView && (
                      <>
                        <span className="text-gray-300 dark:text-gray-700">|</span>
                        <span className="text-xs">{saveStatus}</span>
                      </>
                    )}
                    <span className="text-gray-300 dark:text-gray-700">|</span>
                    
                    
                    {/* Live Presence Avatars */}
                    <div className="flex items-center -space-x-2">
                       {awarenessStates.slice(0, 5).map((state, i) => (
                          <div key={i} title={state.user?.name} className="relative group">
                            {state.user?.avatar ? (
                               <img src={state.user.avatar || undefined} className="w-6 h-6 rounded-full border-2 border-white dark:border-gray-900 object-cover" />
                            ) : (
                               <div 
                                 className="w-6 h-6 rounded-full border-2 border-white dark:border-gray-900 flex items-center justify-center text-[10px] font-bold text-white" 
                                 style={{ backgroundColor: state.user?.color || '#ccc' }}
                               >
                                 {state.user?.name?.charAt(0)?.toUpperCase()}
                               </div>
                            )}
                            {/* Online indicator */}
                            <div className="absolute bottom-0 right-0 w-1.5 h-1.5 bg-green-500 rounded-full border border-white dark:border-gray-900" />
                          </div>
                       ))}
                       {awarenessStates.length > 5 && (
                          <div className="w-6 h-6 rounded-full border-2 border-white dark:border-gray-900 bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-[10px] font-medium text-gray-600 dark:text-gray-300 z-10 cursor-pointer">
                            +{awarenessStates.length - 5}
                          </div>
                       )}
                    </div>
                    
                    <span className="text-gray-300 dark:text-gray-700">|</span>
                    
                    <select className="bg-transparent border-none text-xs font-medium focus:ring-0 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 rounded p-1" defaultValue="Draft">
                      <option>Draft</option>
                      <option>Review</option>
                      <option>Approved</option>
                      <option>Published</option>
                      <option>Archived</option>
                    </select>
                    
                    <span className="text-gray-300 dark:text-gray-700">|</span>
                    <span className="text-xs text-gray-400" title="Viewed by Alice, Bob">
                      <Eye className="w-3 h-3 inline mr-1" /> 2 views
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      className={cn(
                        "h-8 w-8 text-gray-500 hover:text-gray-700 dark:text-gray-300",
                        activeNote.isPinned &&
                          "text-primary-600 bg-primary-50 dark:bg-primary-900/20",
                      )}
                      onClick={() => {
                        const toggled = !activeNote.isPinned;
                        setActiveNote({ ...activeNote, isPinned: toggled });
                        onUpdateNote(activeNote.id, { isPinned: toggled });
                      }}
                    >
                      <Pin className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-500 hover:text-gray-700 dark:text-gray-300"> <MoreHorizontal className="w-4 h-4" /> </Button>
                    <Button variant="ghost" size="sm" className="text-purple-600 hover:bg-purple-50 dark:text-purple-400 dark:hover:bg-purple-900/20 font-medium" onClick={() => setIsAIOpen(!isAIOpen)}>
    <Sparkles className="w-4 h-4 mr-1.5" /> AI Assistant
  </Button>
  <Button variant="ghost" size="sm" className="text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 font-medium ml-1" onClick={() => setShowVersionHistory(!showVersionHistory)}>
    <History className="w-4 h-4 mr-1.5" /> Version History
  </Button>
                    {!isFullView && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-gray-500 hover:text-gray-700 dark:text-gray-300 ml-2"
                        onClick={() => setIsFullView(true)}
                        title="Full View"
                      >
                        <Maximize2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </div>
              )}

              {/* Focus Mode Escape Hint */}
              {isFocusMode && (
                <div className="absolute top-4 right-4 z-50 opacity-0 hover:opacity-100 transition-opacity">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsFocusMode(false)}
                    className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-gray-200 dark:border-gray-700 shadow-sm"
                  >
                    Exit Focus Mode (ESC)
                  </Button>
                </div>
              )}

              {/* Title & Editor */}
              <div className="flex-1 overflow-y-auto flex flex-col relative w-full">
                
                  <div className="flex items-center justify-between w-full mb-4 px-10 pt-6">
                    <div className="flex items-center text-sm text-gray-500 gap-2">
                      {getBreadcrumbs(activeNote.id).map((crumb, idx, arr) => (
                        <React.Fragment key={crumb.id}>
                          <span className="hover:text-gray-900 dark:hover:text-gray-100 cursor-pointer" onClick={() => setActiveNote(crumb)}>
                            {crumb.title || 'Untitled'}
                          </span>
                          {idx < arr.length - 1 && <ChevronRight className="w-3.5 h-3.5 text-gray-400" />}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>

                <div
                  className={cn(
                    "w-full transition-all duration-300 shrink-0",
                    isFullView
                      ? "max-w-[850px] mx-auto px-10 pt-6"
                      : "px-8 pt-2",
                  )}
                >
                  <input
                    type="text"
                    value={activeNote.title}
                    onChange={(e) =>
                      handleUpdateActiveNoteTitle(e.target.value)
                    }
                    className="w-full text-4xl font-bold text-gray-900 dark:text-gray-50 placeholder:text-gray-300 dark:placeholder:text-gray-700 border-none focus:ring-0 p-0 mb-2 focus:outline-none bg-transparent"
                    placeholder="Document Title"
                  />
                </div>

                <div className="flex-1 w-full relative flex">
                  <div className="flex-1 relative">
                  <TipTapEditor
                    content={activeNote.content}
                    onChange={handleUpdateActiveNoteContent}
                    isFullView={isFullView}
                    isFocusMode={isFocusMode}
                    onEditorReady={setEditorInstance}
                    provider={provider}
                    currentUser={user}
                  />
                  
                {/* Referenced By / Backlinks */}
                {activeNote.title && (
                  <div className="mt-12 pt-8 border-t border-gray-100 dark:border-gray-800">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-4">Referenced By</h3>
                    <div className="flex flex-col gap-2">
                      {notes.filter(n => n.id !== activeNote.id && n.content && n.content.toLowerCase().includes(activeNote.title.toLowerCase())).length === 0 ? (
                        <p className="text-sm text-gray-500">No references found.</p>
                      ) : (
                        notes.filter(n => n.id !== activeNote.id && n.content && n.content.toLowerCase().includes(activeNote.title.toLowerCase())).map(n => (
                          <div key={n.id} className="text-sm text-gray-600 dark:text-gray-400 cursor-pointer hover:text-primary-600 flex items-center gap-2" onClick={() => setActiveNote(n)}>
                            <FileText className="w-3.5 h-3.5" /> {n.title || 'Untitled'}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                  </div>
          </div>
        </div>
        </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
              <StickyNote className="w-12 h-12 mb-4 text-gray-300 dark:text-gray-700" />
              <p>Select a note or create a new one</p>
            </div>
          )}
        </div>
      </div>
      {activeNote && <VersionHistorySidebar 
        isOpen={showVersionHistory}
        onClose={() => setShowVersionHistory(false)}
        versions={activeNote.versions || []}
        onRestore={(c) => {
           handleUpdateActiveNoteContent(c);
           toast.success("Version restored");
           setShowVersionHistory(false);
           // Force TipTap to re-render or push to history
           if(editorInstance) {
              editorInstance.commands.setContent(c);
           }
        }}
      />}
      
        {showTOC && activeNote && (
          <div className="w-64 border-l border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 overflow-y-auto">
            <h3 className="font-semibold text-sm text-gray-900 dark:text-gray-100 mb-4">Table of Contents</h3>
            <div className="space-y-1">
              {Array.from(new DOMParser().parseFromString(activeNote.content || '', 'text/html').querySelectorAll('h1, h2, h3')).map((heading, i) => {
                const level = parseInt(heading.tagName.substring(1));
                return (
                  <div 
                    key={i} 
                    className={`text-sm text-gray-600 dark:text-gray-400 cursor-pointer hover:text-primary-600 dark:hover:text-primary-400 truncate ${level === 1 ? 'font-medium text-gray-800 dark:text-gray-200' : ''}`}
                    style={{ paddingLeft: `${(level - 1) * 12}px` }}
                    onClick={() => {
                      const elements = Array.from(document.querySelectorAll('.ProseMirror h1, .ProseMirror h2, .ProseMirror h3'));
                      const target = elements.find(el => el.textContent === heading.textContent);
                      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }}
                  >
                    {heading.textContent}
                  </div>
                );
              })}
            </div>
          </div>
        )}

      <AIAssistantSidebar 
        isOpen={isAIOpen} 
        onClose={() => setIsAIOpen(false)} 
        projectId={projectId}
        activeNote={activeNote}
        editor={editorInstance}
        onCreateTask={(task) => {
          // simple task creation
          addDoc(collection(db, 'tasks'), {
            title: task,
            projectId: projectId || 'personal',
            createdAt: new Date().toISOString(),
            status: 'Todo'
          });
        }}
        onVersionCreated={(prevContent) => {
           // We can just create a basic version log inside the note
           if (!activeNote.versions) activeNote.versions = [];
           const newVersions = [...(activeNote.versions || []), {
              timestamp: Date.now(),
              content: activeNote.content,
              type: 'AI'
           }];
           onUpdateNote(activeNote.id, { versions: newVersions });
           // wait, if we are restoring, we'd do something else, but we don't have a restore UI yet.
           // Actually, the prompt says "View Changes, Restore Version, Compare Versions"
        }}
      />
    </div>
    </>
  );
}