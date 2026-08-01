import React, { useState, useEffect } from 'react';
import { Bot, X, Send, Sparkles } from 'lucide-react';
import { Button } from '../ui/button';
import { db } from '../../lib/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';

export function KnowledgeAssistant({ 
  isOpen, 
  onClose,
  projectId
}: { 
  isOpen: boolean; 
  onClose: () => void;
  projectId?: string;
}) {
  const [queryText, setQueryText] = useState("");
  const [history, setHistory] = useState<{ role: 'user' | 'assistant', content: string }[]>([
    { role: 'assistant', content: "Hi! I'm your Project AI Copilot. I can summarize documents, locate strategies, track tasks, or generate plans based on this project's complete history." }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [projectContext, setProjectContext] = useState<string>("");

  useEffect(() => {
    if (!isOpen || !projectId) return;

    const fetchContext = async () => {
      try {
        let context = "PROJECT KNOWLEDGE BASE:\n\n";

        // Fetch Notes
        const notesSnap = await getDocs(query(collection(db, 'projectNotes'), where('projectId', '==', projectId)));
        context += "--- NOTES & DOCUMENTS ---\n";
        notesSnap.forEach(doc => {
          const data = doc.data();
          if (!data.isFolder && !data.isDeleted) {
            context += `Document: ${data.title}\nContent: ${data.content}\n\n`;
          }
        });

        // Fetch Tasks
        const tasksSnap = await getDocs(query(collection(db, 'tasks'), where('projectId', '==', projectId)));
        context += "--- TASKS ---\n";
        tasksSnap.forEach(doc => {
          const data = doc.data();
          if (!data.isDeleted) {
            context += `Task: ${data.title}\nStatus: ${data.status}\nAssignee: ${data.assigneeId}\nDescription: ${data.description}\n\n`;
          }
        });


        // Fetch Discussions
        const discSnap = await getDocs(query(collection(db, 'projectDiscussions'), where('projectId', '==', projectId)));
        context += "--- DISCUSSIONS ---\n";
        discSnap.forEach(doc => {
          const data = doc.data();
          context += `Discussion: ${data.title}\nContent: ${data.content}\n\n`;
        });

        // Fetch Activity
        const activitySnap = await getDocs(query(collection(db, 'projectActivity'), where('projectId', '==', projectId)));
        context += "--- RECENT ACTIVITY ---\n";
        let count = 0;
        activitySnap.forEach(doc => {
          if (count > 20) return; // Keep it bounded
          const data = doc.data();
          context += `Action: ${data.action}\nDetails: ${JSON.stringify(data.details)}\nTime: ${data.createdAt}\n\n`;
          count++;
        });

        setProjectContext(context);
      } catch(e) {
        console.error("Failed to load project context", e);
      }
    };

    fetchContext();
  }, [isOpen, projectId]);

  if (!isOpen) return null;

  const handleSend = async () => {
    if (!queryText.trim()) return;
    const newHistory = [...history, { role: 'user' as const, content: queryText }];
    setHistory(newHistory);
    setQueryText("");
    setIsLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: queryText,
          context: projectContext.substring(0, 500000) // Keep it large enough for full context
        })
      });
      const data = await res.json();
      setHistory([...newHistory, { role: 'assistant', content: data.text || "I couldn't process that right now." }]);
    } catch (e) {
      setHistory([...newHistory, { role: 'assistant', content: "Error communicating with AI." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCommand = (cmd: string) => {
    setQueryText(cmd);
  };

  return (
    <div className="fixed inset-y-0 right-0 w-96 bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-800 shadow-2xl z-50 flex flex-col transform transition-transform duration-300">
      <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between bg-primary-50 dark:bg-primary-900/10">
        <div className="flex items-center gap-2 text-primary-700 dark:text-primary-300 font-semibold">
          <Sparkles className="w-5 h-5" />
          Project AI Copilot
        </div>
        <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8 text-primary-600">
          <X className="w-4 h-4" />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
        {history.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl p-3 text-sm ${
              msg.role === 'user' 
                ? 'bg-primary-600 text-white rounded-tr-sm' 
                : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-tl-sm'
            }`}>
              <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap">
                {msg.content}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
             <div className="max-w-[85%] rounded-2xl p-3 text-sm bg-gray-100 dark:bg-gray-800 text-gray-500 rounded-tl-sm animate-pulse">
               Analyzing project data...
             </div>
          </div>
        )}
      </div>

      <div className="p-3 border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/50">
        <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar text-xs">
          <button onClick={() => handleCommand('Summarize this project')} className="shrink-0 px-3 py-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300">/summary</button>
          <button onClick={() => handleCommand('What tasks are overdue?')} className="shrink-0 px-3 py-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300">/tasks</button>
          <button onClick={() => handleCommand('What are the main risks?')} className="shrink-0 px-3 py-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300">/risks</button>
          <button onClick={() => handleCommand('Generate a project health report')} className="shrink-0 px-3 py-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300">/health</button>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="relative mt-1">
          <input
            type="text"
            value={queryText}
            onChange={e => setQueryText(e.target.value)}
            placeholder="Ask AI Copilot..."
            className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full pl-4 pr-10 py-2.5 text-sm focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 dark:text-gray-100 shadow-sm"
          />
          <button 
            type="submit" 
            disabled={!queryText.trim() || isLoading}
            className="absolute right-1.5 top-1.5 bottom-1.5 bg-primary-600 hover:bg-primary-700 text-white rounded-full w-8 h-8 flex items-center justify-center disabled:opacity-50 transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
