import React, { useState } from 'react';
import { History, X, RotateCcw, Eye, ArrowRightLeft } from 'lucide-react';
import { Button } from '../ui/button';
import { format } from 'date-fns';

interface VersionHistorySidebarProps {
  isOpen: boolean;
  onClose: () => void;
  versions: any[];
  onRestore: (content: string) => void;
}

export function VersionHistorySidebar({ isOpen, onClose, versions = [], onRestore }: VersionHistorySidebarProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 w-80 bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-800 shadow-2xl z-50 flex flex-col transform transition-transform duration-300">
      <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between bg-gray-50 dark:bg-gray-900/10">
        <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300 font-semibold">
          <History className="w-4 h-4" />
          Version History
        </div>
        <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8 text-gray-500">
          <X className="w-4 h-4" />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
        {versions.length === 0 ? (
          <div className="text-center text-sm text-gray-400 py-10">No AI versions found.</div>
        ) : (
          versions.map((v, i) => (
            <div key={i} className="border border-gray-200 dark:border-gray-800 rounded-lg p-3 bg-white dark:bg-gray-900 shadow-sm relative overflow-hidden">
               <div className="flex justify-between items-start mb-2">
                 <div className="flex flex-col">
                   <span className="text-sm font-medium text-gray-800 dark:text-gray-200">{format(new Date(v.timestamp), 'MMM d, h:mm a')}</span>
                   <span className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                     <span className="w-2 h-2 rounded-full bg-purple-500 inline-block"></span>
                     {v.type} Generated
                   </span>
                 </div>
               </div>
               
               <div className="flex gap-2 mt-4 border-t border-gray-100 dark:border-gray-800 pt-3">
                 <Button variant="outline" size="sm" className="flex-1 text-[10px] h-7 bg-white" onClick={() => onRestore(v.content)}>
                   <RotateCcw className="w-3 h-3 mr-1.5" /> Restore
                 </Button>
                 {/* For a full production app we'd build a diff viewer, here we just allow restore */}
                 <Button variant="ghost" size="sm" className="flex-1 text-[10px] h-7" onClick={() => {
                   alert("Comparing versions requires an advanced diff viewer. (Placeholder)");
                 }}>
                   <ArrowRightLeft className="w-3 h-3 mr-1.5" /> Compare
                 </Button>
               </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
