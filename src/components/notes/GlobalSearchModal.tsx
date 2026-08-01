import React, { useState, useEffect, useRef } from "react";
import { Search, FileText, X } from "lucide-react";
import { NotesViewNote } from "./NotesView";

export function GlobalSearchModal({
  isOpen,
  onClose,
  notes,
  onSelect
}: {
  isOpen: boolean;
  onClose: () => void;
  notes: NotesViewNote[];
  onSelect: (note: NotesViewNote) => void;
}) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery("");
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const filtered = notes.filter(n => 
    (n.title || "").toLowerCase().includes(query.toLowerCase()) ||
    (n.content || "").toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="fixed inset-0 bg-black/50 z-[100] flex items-start justify-center pt-[20vh]" onClick={onClose}>
      <div 
        className="w-full max-w-2xl bg-white dark:bg-gray-900 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[60vh]"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex items-center gap-3">
          <Search className="w-5 h-5 text-gray-400" />
          <input 
            ref={inputRef}
            className="flex-1 bg-transparent border-none text-lg focus:outline-none focus:ring-0 placeholder:text-gray-400"
            placeholder="Search all knowledge..."
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
          <button onClick={onClose} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md text-gray-500">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="overflow-y-auto flex-1 p-2">
          {filtered.length === 0 ? (
            <div className="p-4 text-center text-gray-500 text-sm">No results found</div>
          ) : (
            filtered.map(note => (
              <button 
                key={note.id}
                className="w-full flex flex-col text-left p-3 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg"
                onClick={() => {
                  onSelect(note);
                  onClose();
                }}
              >
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-primary-500" />
                  <span className="font-medium text-gray-900 dark:text-gray-100">{note.title || "Untitled"}</span>
                </div>
                {query && note.content && note.content.toLowerCase().includes(query.toLowerCase()) && (
                  <p className="text-xs text-gray-500 mt-1 truncate">
                    ...{note.content.substring(note.content.toLowerCase().indexOf(query.toLowerCase()) - 20, note.content.toLowerCase().indexOf(query.toLowerCase()) + 80).replace(/<[^>]+>/g, '')}...
                  </p>
                )}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
