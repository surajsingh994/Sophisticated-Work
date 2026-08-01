import React from "react";
import { Note } from "../../types";
import { Button } from "../ui/button";
import { FileText, Sparkles, Clock, Star, Users, ArrowRight } from "lucide-react";
import { cn } from "../../lib/utils";

interface Props {
  notes: Note[];
  onSelectNote: (id: string) => void;
  onCreateDocument: (parentId?: string, spaceId?: string, template?: string) => void;
}

export function KnowledgeDashboard({ notes, onSelectNote, onCreateDocument }: Props) {
  const recentNotes = [...notes].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()).slice(0, 6);
  const favoriteNotes = notes.filter(n => n.isPinned).slice(0, 6);

  const templates = [
    { id: "meeting", title: "Meeting Notes", icon: Users, color: "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400" },
    { id: "sop", title: "Standard Operating Procedure", icon: FileText, color: "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400" },
    { id: "brief", title: "Project Brief", icon: FileText, color: "bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400" },
    { id: "weekly", title: "Weekly Report", icon: Clock, color: "bg-purple-100 text-gray-900 dark:text-gray-100 dark:bg-purple-900/30 " },
  ];

  return (
    <div className="flex-1" style={{ overflowY: "auto" }}>
      <div className="p-8 max-w-5xl mx-auto w-full">
        <div className="mb-12 mt-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Good morning, Knowledge Hub</h1>
          <p className="text-gray-500 dark:text-gray-400">What would you like to create or discover today?</p>
        </div>

        {/* Quick Create / AI */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-12">
          <div 
            onClick={() => onCreateDocument()}
            className="group p-6 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#111111] hover:shadow-md transition-all cursor-pointer"
          >
            <div className="w-12 h-12 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
              <FileText className="w-6 h-6 text-gray-700 dark:text-gray-300" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">Create Blank Document</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">Start from scratch with the premium editor.</p>
          </div>
          
          <div 
            className="group p-6 rounded-2xl border border-gray-200 dark:border-gray-800 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800/50 dark:to-gray-900/50 hover:shadow-md transition-all cursor-pointer relative overflow-hidden"
          >
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-gray-500/10 rounded-full blur-2xl" />
            <div className="w-12 h-12 rounded-xl bg-white dark:bg-gray-800 shadow-sm flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
              <Sparkles className="w-6 h-6 text-gray-900 dark:text-gray-100 " />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">AI Quick Create</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">Ask AI to generate a draft or template for you.</p>
          </div>
        </div>

        {/* Templates */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Smart Templates</h2>
            <Button variant="ghost" size="sm" className="text-gray-500">View all <ArrowRight className="w-4 h-4 ml-1" /></Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {templates.map(t => (
              <div 
                key={t.id} 
                onClick={() => onCreateDocument(undefined, undefined, t.title)}
                className="p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#111111] hover:border-gray-300 dark:hover:border-gray-700 hover:shadow-sm cursor-pointer transition-all"
              >
                <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center mb-3", t.color)}>
                  <t.icon className="w-5 h-5" />
                </div>
                <h3 className="font-medium text-gray-900 dark:text-white text-sm">{t.title}</h3>
              </div>
            ))}
          </div>
        </div>

        {/* Recent */}
        <div className="mb-12">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Recently Edited</h2>
          {recentNotes.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recentNotes.map(note => (
                <div 
                  key={note.id}
                  onClick={() => onSelectNote(note.id)}
                  className="p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#111111] hover:border-gray-300 dark:hover:border-gray-700 hover:shadow-sm cursor-pointer transition-all flex flex-col"
                >
                  <div className="flex items-center gap-2 mb-2">
                    {note.icon ? (
                      <span className="text-lg">{note.icon}</span>
                    ) : (
                      <FileText className="w-4 h-4 text-gray-400" />
                    )}
                    <h3 className="font-medium text-gray-900 dark:text-white truncate">{note.title || "Untitled"}</h3>
                  </div>
                  <p className="text-xs text-gray-500 mt-auto pt-2">
                    Updated {new Date(note.updatedAt).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center rounded-xl border border-dashed border-gray-200 dark:border-gray-800">
              <p className="text-gray-500 dark:text-gray-400">No recent documents.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
