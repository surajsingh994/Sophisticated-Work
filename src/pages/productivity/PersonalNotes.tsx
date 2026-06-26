import React, { useState } from "react";
import { useProductivity } from "../../contexts/ProductivityContext";
import {
  StickyNote,
  Search,
  Plus,
  MoreHorizontal,
  Pin,
  Calendar,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { cn } from "../../lib/utils";

interface Props {
  searchQuery: string;
}

export function PersonalNotes({ searchQuery }: Props) {
  const { notes } = useProductivity();
  const [activeNote, setActiveNote] = useState(notes[0]);

  const filteredNotes = notes.filter(
    (n) =>
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.content.toLowerCase().includes(searchQuery.toLowerCase()),
  );
  const pinnedNotes = filteredNotes.filter((n) => n.isPinned);
  const otherNotes = filteredNotes.filter((n) => !n.isPinned);

  return (
    <div className="max-w-6xl mx-auto h-[calc(100vh-14rem)] flex gap-6">
      {/* Notes List */}
      <div className="w-80 flex flex-col bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex-none">
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Notes</h2>
          <Button
            size="icon"
            variant="ghost"
            className="h-8 w-8 text-primary-600 hover:text-primary-700 bg-primary-50"
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto p-3 space-y-4">
          {pinnedNotes.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 px-1">
                Pinned
              </p>
              <div className="space-y-1">
                {pinnedNotes.map((note) => (
                  <button
                    key={note.id}
                    onClick={() => setActiveNote(note)}
                    className={cn(
                      "w-full text-left p-3 rounded-lg transition-colors flex items-start gap-3 group",
                      activeNote?.id === note.id
                        ? "bg-primary-50 border border-primary-200"
                        : "hover:bg-gray-50 border border-transparent",
                    )}
                  >
                    <StickyNote
                      className={cn(
                        "w-4 h-4 mt-0.5 shrink-0",
                        activeNote?.id === note.id
                          ? "text-primary-600"
                          : "text-gray-400",
                      )}
                    />
                    <div className="flex-1 min-w-0">
                      <p
                        className={cn(
                          "text-sm font-medium truncate",
                          activeNote?.id === note.id
                            ? "text-primary-900"
                            : "text-gray-900",
                        )}
                      >
                        {note.title}
                      </p>
                      <p className="text-xs text-gray-500 truncate mt-1">
                        {note.content}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 px-1">
              All Notes
            </p>
            <div className="space-y-1">
              {otherNotes.map((note) => (
                <button
                  key={note.id}
                  onClick={() => setActiveNote(note)}
                  className={cn(
                    "w-full text-left p-3 rounded-lg transition-colors flex items-start gap-3 group",
                    activeNote?.id === note.id
                      ? "bg-primary-50 border border-primary-200"
                      : "hover:bg-gray-50 border border-transparent",
                  )}
                >
                  <StickyNote
                    className={cn(
                      "w-4 h-4 mt-0.5 shrink-0",
                      activeNote?.id === note.id
                        ? "text-primary-600"
                        : "text-gray-400",
                    )}
                  />
                  <div className="flex-1 min-w-0">
                    <p
                      className={cn(
                        "text-sm font-medium truncate",
                        activeNote?.id === note.id
                          ? "text-primary-900"
                          : "text-gray-900",
                      )}
                    >
                      {note.title}
                    </p>
                    <p className="text-xs text-gray-500 truncate mt-1">
                      {note.content}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Note Editor */}
      <div className="flex-1 bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col overflow-hidden">
        {activeNote ? (
          <>
            <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" /> Last edited yesterday
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-gray-500 hover:text-gray-700"
                >
                  <Pin className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-gray-500 hover:text-gray-700"
                >
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </div>
            </div>
            <div className="flex-1 p-8 overflow-y-auto">
              <input
                type="text"
                defaultValue={activeNote.title}
                className="w-full text-3xl font-bold text-gray-900 placeholder:text-gray-300 border-none focus:ring-0 p-0 mb-6 focus:outline-none"
                placeholder="Note Title"
              />
              <textarea
                defaultValue={activeNote.content}
                className="w-full h-full text-base text-gray-700 placeholder:text-gray-400 border-none focus:ring-0 p-0 resize-none focus:outline-none leading-relaxed"
                placeholder="Start writing..."
              />
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
            <StickyNote className="w-12 h-12 mb-4 text-gray-300" />
            <p>Select a note or create a new one</p>
          </div>
        )}
      </div>
    </div>
  );
}
