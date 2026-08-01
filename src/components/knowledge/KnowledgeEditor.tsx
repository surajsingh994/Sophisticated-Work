import React, { useState, useEffect } from "react";
import { Note } from "../../types";
import { TipTapEditor } from "../notes/TipTapEditor";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Clock, Image as ImageIcon, Smile, MessageSquare, Share, MoreHorizontal } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { FirestoreProvider } from "../../lib/yjs-firestore-provider";
import * as Y from "yjs";
import { Badge } from "../ui/badge";

interface Props {
  note: Note;
  onUpdate: (updates: Partial<Note>) => void;
  onDelete: () => void;
}

export function KnowledgeEditor({ note, onUpdate, onDelete }: Props) {
  const { user } = useAuth();
  const [provider, setProvider] = useState<FirestoreProvider | null>(null);

  useEffect(() => {
    if (!note.id || !user) return;
    const ydoc = new Y.Doc();
    const newProvider = new FirestoreProvider(ydoc, note.id, user);
    setProvider(newProvider);
    return () => {
      newProvider.destroy();
    };
  }, [note.id, user]);

  return (
    <div className="flex flex-col h-full bg-white dark:bg-[#0a0a0a] relative">
      {/* Top Action Bar */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-gray-100 dark:border-gray-800/60 sticky top-0 bg-white/80 dark:bg-[#0a0a0a]/80 backdrop-blur-md z-10">
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Badge variant="outline" className="bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 font-normal">
            {note.status || "Draft"}
          </Badge>
          <span className="text-gray-400">·</span>
          <span>Updated {new Date(note.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" className="text-gray-600 dark:text-gray-300">
            <MessageSquare className="w-4 h-4 mr-2" /> Comments
          </Button>
          <Button variant="ghost" size="sm" className="text-gray-600 dark:text-gray-300">
            <Share className="w-4 h-4 mr-2" /> Share
          </Button>
          <Button variant="ghost" size="icon" className="text-gray-600 dark:text-gray-300">
            <MoreHorizontal className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="flex-1" style={{ overflowY: "auto" }}>
        <div className="max-w-[800px] mx-auto w-full px-8 pb-32 pt-12">
          
          {/* Cover Image & Icon Area */}
          <div className="group relative mb-8">
            {note.coverImage ? (
              <div className="w-full h-48 rounded-2xl overflow-hidden mb-8 relative">
                <img src={note.coverImage} alt="Cover" className="w-full h-full object-cover" />
                <Button variant="secondary" size="sm" className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  Change Cover
                </Button>
              </div>
            ) : (
              <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-2 mb-4">
                <Button variant="ghost" size="sm" className="text-gray-500 h-8 text-xs font-medium">
                  <ImageIcon className="w-3.5 h-3.5 mr-1.5" /> Add Cover
                </Button>
                <Button variant="ghost" size="sm" className="text-gray-500 h-8 text-xs font-medium">
                  <Smile className="w-3.5 h-3.5 mr-1.5" /> Add Icon
                </Button>
              </div>
            )}

            {/* Title */}
            <div className="flex items-center gap-3 relative">
              {note.icon && (
                <div className="text-5xl -mt-12 absolute z-10">{note.icon}</div>
              )}
              <input
                type="text"
                value={note.title}
                onChange={(e) => onUpdate({ title: e.target.value })}
                placeholder="Untitled Document"
                className="text-4xl md:text-5xl font-bold bg-transparent border-none outline-none text-gray-900 dark:text-white placeholder:text-gray-300 dark:placeholder:text-gray-700 w-full"
                style={{ paddingLeft: note.icon ? '4rem' : '0' }}
              />
            </div>
          </div>

          {/* Editor */}
          <div className="prose prose-lg dark:prose-invert max-w-none focus:outline-none">
            <TipTapEditor
              content={note.content}
              onChange={(content) => onUpdate({ content })}
              provider={provider}
              currentUser={user}
              isFullView={true}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
