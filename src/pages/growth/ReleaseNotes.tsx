import { useAuth } from "../../contexts/AuthContext";
import { formatAppDate } from "../../lib/dateUtils";

import React from "react";
import { useProductGrowth } from "../../contexts/ProductGrowthContext";
import {
  Sparkles,
  Zap,
  ShieldCheck,
  Bug,
  ChevronRight,
  ArrowRight,
  Calendar,
  Hash,
} from "lucide-react";
import { Badge } from "../../components/ui/badge";
import { motion } from "motion/react";
import Markdown from "react-markdown";

export function ReleaseNotes() {
  const { user } = useAuth();

  const { releaseNotes } = useProductGrowth();

  const getTypeStyles = (type: string) => {
    switch (type) {
      case "MAJOR": return { bg: "bg-purple-50", text: "text-purple-700", icon: <Sparkles className="w-4 h-4" /> };
      case "MINOR": return { bg: "bg-blue-50", text: "text-blue-700", icon: <Zap className="w-4 h-4" /> };
      case "SECURITY": return { bg: "bg-red-50", text: "text-red-700", icon: <ShieldCheck className="w-4 h-4" /> };
      case "FIX": return { bg: "bg-green-50", text: "text-green-700", icon: <Bug className="w-4 h-4" /> };
      default: return { bg: "bg-gray-50 dark:bg-gray-800", text: "text-gray-700 dark:text-gray-300", icon: <Hash className="w-4 h-4" /> };
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 pb-20 pt-16">
      <div className="max-w-3xl mx-auto px-6">
        <div className="mb-16">
          <h1 className="text-4xl font-extrabold text-gray-900 dark:text-gray-50 tracking-tight mb-4">Release Notes</h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Keep track of the latest updates, improvements, and fixes in Sophisticated Work.
          </p>
        </div>

        <div className="space-y-16">
          {releaseNotes.map((note, index) => {
            const styles = getTypeStyles(note.type);
            return (
              <motion.div
                key={note.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="relative pl-10 border-l-2 border-gray-100"
              >
                <div className="absolute -left-[11px] top-0 w-5 h-5 rounded-full bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-primary-500" />
                </div>

                <div className="flex items-center gap-3 mb-4">
                  <Badge className={`${styles.bg} ${styles.text} border-none font-bold px-3 py-1 flex items-center gap-1.5`}>
                    {styles.icon}
                    {note.type}
                  </Badge>
                  <span className="text-sm font-bold text-gray-400 font-mono">
                    v{note.version}
                  </span>
                  <span className="text-sm text-gray-400 flex items-center gap-1.5 ml-auto">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatAppDate(note.publishedAt, user)}
                  </span>
                </div>

                <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-50 mb-6">{note.title}</h2>

                <div className="prose prose-sm prose-slate max-w-none prose-headings:font-bold prose-a:text-primary-600 prose-img:rounded-xl">
                  <Markdown>{note.content}</Markdown>
                </div>

                <div className="mt-8 flex items-center gap-4 py-4 border-t border-gray-50">
                  <button className="text-sm font-bold text-gray-900 dark:text-gray-50 hover:text-primary-600 transition-colors flex items-center gap-2 group">
                    Read Full Blog Post <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                  <button className="text-sm font-bold text-gray-400 hover:text-gray-600 dark:text-gray-400 transition-colors flex items-center gap-2">
                    Share <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>

        {releaseNotes.length === 0 && (
          <div className="text-center py-20 bg-gray-50 dark:bg-gray-800 rounded-3xl border border-dashed border-gray-200 dark:border-gray-700">
            <Sparkles className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-50">No release notes yet</h3>
            <p className="text-gray-500">We're working on something amazing!</p>
          </div>
        )}
      </div>
    </div>
  );
}
