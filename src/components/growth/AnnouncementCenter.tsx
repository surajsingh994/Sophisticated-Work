import { useAuth } from "../../contexts/AuthContext";
import { formatAppDate } from "../../lib/dateUtils";

import React, { useState } from "react";
import { 
  Megaphone, 
  Sparkles, 
  X, 
  ArrowRight, 
  Info, 
  AlertCircle,
  Zap,
  Gift
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "../ui/button";
import { useProductGrowth } from "../../contexts/ProductGrowthContext";

export function AnnouncementCenter() {
  const { user } = useAuth();

  const { announcements, dismissAnnouncement } = useProductGrowth();
  const [isDismissed, setIsDismissed] = useState(false);

  // For demo, we show the first non-dismissed announcement as a banner
  const activeAnnouncement = announcements.find(a => !a.isDismissed);

  if (!activeAnnouncement || isDismissed) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ height: 0, opacity: 0 }}
        animate={{ height: "auto", opacity: 1 }}
        exit={{ height: 0, opacity: 0 }}
        className="relative bg-gray-900 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 h-12 flex items-center justify-between text-sm">
          <div className="flex items-center gap-4 overflow-hidden">
            <div className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest shrink-0 ${
              activeAnnouncement.type === "FEATURE" ? "bg-primary-500 text-white" :
              activeAnnouncement.type === "MAINTENANCE" ? "bg-amber-500 text-black" : "bg-blue-500 text-white"
            }`}>
              {activeAnnouncement.type}
            </div>
            <p className="text-gray-300 font-medium truncate">
              <span className="text-white font-bold mr-2">{activeAnnouncement.title}:</span>
              {activeAnnouncement.content}
            </p>
            {activeAnnouncement.link && (
              <a 
                href={activeAnnouncement.link} 
                className="text-primary-400 hover:text-primary-300 font-bold flex items-center gap-1 shrink-0 whitespace-nowrap ml-2"
              >
                Learn More <ArrowRight className="w-3 h-3" />
              </a>
            )}
          </div>
          <button 
            onClick={() => {
              setIsDismissed(true);
              dismissAnnouncement(activeAnnouncement.id);
            }}
            className="p-1 rounded-full text-gray-500 hover:text-white hover:bg-gray-800 transition-colors ml-4"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-64 h-full bg-gradient-to-l from-primary-500/10 to-transparent pointer-events-none" />
        <div className="absolute top-0 left-0 w-32 h-full bg-gradient-to-r from-gray-900 to-transparent z-10 pointer-events-none" />
      </motion.div>
    </AnimatePresence>
  );
}

export function AnnouncementFloat() {
  const { user } = useAuth();
  const { announcements } = useProductGrowth();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed bottom-8 right-8 z-[100]">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="absolute bottom-16 right-0 w-80 bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-100 overflow-hidden"
          >
            <div className="p-4 bg-gray-50 dark:bg-gray-800 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-bold text-gray-900 dark:text-gray-50 flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-primary-600" /> Notifications
              </h3>
              <button onClick={() => setIsOpen(false)}>
                <X className="w-4 h-4 text-gray-400" />
              </button>
            </div>
            <div className="max-h-96 overflow-y-auto p-2 space-y-1">
              {announcements.map((a) => (
                <div key={a.id} className="p-4 hover:bg-gray-50 dark:bg-gray-800 rounded-xl transition-colors cursor-pointer group">
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-lg mt-0.5 ${
                      a.type === "FEATURE" ? "bg-purple-50 text-purple-600" :
                      a.type === "MAINTENANCE" ? "bg-amber-50 text-amber-600" : "bg-blue-50 text-blue-600"
                    }`}>
                      {a.type === "FEATURE" ? <Sparkles className="w-4 h-4" /> : 
                       a.type === "MAINTENANCE" ? <AlertCircle className="w-4 h-4" /> : <Info className="w-4 h-4" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-bold text-gray-900 dark:text-gray-50 group-hover:text-primary-600 transition-colors">{a.title}</h4>
                      <p className="text-xs text-gray-500 line-clamp-2 mt-1">{a.content}</p>
                      <p className="text-[10px] text-gray-400 font-bold uppercase mt-2">
                        {formatAppDate(a.date, user)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
              {announcements.length === 0 && (
                <div className="py-12 text-center">
                  <Megaphone className="w-8 h-8 text-gray-200 mx-auto mb-2" />
                  <p className="text-sm text-gray-400">No new announcements</p>
                </div>
              )}
            </div>
            <div className="p-4 bg-gray-50 dark:bg-gray-800 border-t border-gray-100">
              <Button variant="outline" className="w-full text-xs font-bold border-gray-200 dark:border-gray-700 h-9 rounded-lg">
                View All Announcements
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Button 
        onClick={() => setIsOpen(!isOpen)}
        className={`w-12 h-12 rounded-full shadow-2xl transition-all ${
          isOpen ? "bg-gray-900 text-white" : "bg-primary-600 text-white hover:bg-primary-700"
        }`}
      >
        <Megaphone className={`w-5 h-5 ${isOpen ? "animate-none" : "animate-bounce"}`} />
      </Button>
    </div>
  );
}
