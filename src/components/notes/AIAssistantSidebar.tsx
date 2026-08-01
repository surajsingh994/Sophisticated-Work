import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, X, Send, Wand2, Plus, ArrowDown, ArrowUp, Copy, Check, XCircle, Search, MessageSquare, Briefcase, FileText, Bot, Loader2 } from 'lucide-react';
import { Button } from '../ui/button';
import { db } from '../../lib/firebase';
import { collection, query, where, getDocs, addDoc } from 'firebase/firestore';
import { cn } from '../../lib/utils';
import { toast } from 'sonner';
import Markdown from 'react-markdown';

interface AIAssistantSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  projectId?: string;
  activeNote: any;
  editor: any;
  onCreateTask: (task: string) => void;
  onVersionCreated?: (content: string) => void;
}

const QUICK_ACTIONS = [
  "Summarize", "Improve Writing", "Continue Writing", "Create Action Items", 
  "Find Risks", "Generate Meeting Minutes", "Generate SOP", "Create Checklist", 
  "Rewrite Professionally", "Translate", "Generate Email", "Generate LinkedIn Post",
  "Generate Marketing Copy", "Generate Project Plan", "Explain Simply", 
  "Find Grammar Issues", "Create Executive Summary", "Extract Decisions", "Convert into Tasks"
];

const PROMPT_EXAMPLES = [
  "Rewrite this", "Explain this", "Make shorter", 
  "Make professional", "Generate proposal", "Improve readability", "Continue this paragraph"
];

export function AIAssistantSidebar({ isOpen, onClose, projectId, activeNote, editor, onCreateTask, onVersionCreated }: AIAssistantSidebarProps) {
  const [queryText, setQueryText] = useState("");
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant', content: string, isStreaming?: boolean, actionItems?: string[] }[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const [noteType, setNoteType] = useState<string>("Detecting...");
  

  const [projectContext, setProjectContext] = useState<string>("");

  useEffect(() => {
    if (isOpen && activeNote) {
      const lower = (activeNote.title + ' ' + activeNote.content).toLowerCase();
      if (lower.includes('meeting') || lower.includes('agenda')) setNoteType('Meeting Notes');
      else if (lower.includes('client') || lower.includes('customer')) setNoteType('Client Notes');
      else if (lower.includes('proposal')) setNoteType('Proposal');
      else if (lower.includes('sop') || lower.includes('standard operating')) setNoteType('SOP');
      else if (lower.includes('marketing') || lower.includes('campaign')) setNoteType('Marketing');
      else if (lower.includes('sales')) setNoteType('Sales');
      else if (lower.includes('research')) setNoteType('Research');
      else if (lower.includes('brainstorm') || lower.includes('idea')) setNoteType('Brainstorm');
      else setNoteType('Documentation');
    }

    if (!isOpen || !projectId) return;

    const fetchContext = async () => {
      try {
        let context = "PROJECT KNOWLEDGE BASE:\n\n";
        
        // Fetch Tasks
        const tasksSnap = await getDocs(query(collection(db, 'tasks'), where('projectId', '==', projectId)));
        context += "--- TASKS ---\n";
        tasksSnap.forEach(doc => {
          const data = doc.data();
          if (!data.isDeleted) {
            context += `Task: ${data.title}\nStatus: ${data.status}\nAssignee: ${data.assigneeId}\nDescription: ${data.description}\n\n`;
          }
        });

        // Fetch Activity
        const activitySnap = await getDocs(query(collection(db, 'projectActivity'), where('projectId', '==', projectId)));
        context += "--- RECENT ACTIVITY ---\n";
        let count = 0;
        activitySnap.forEach(doc => {
          if (count > 20) return;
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
  }, [isOpen, activeNote, projectId]);


  const handleSend = async (text: string) => {
    if (!text.trim() || isGenerating) return;
    
    const newMessages = [...messages, { role: 'user' as const, content: text }];
    setMessages(newMessages);
    setQueryText("");
    setIsGenerating(true);
    setElapsedTime(0);
    
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => setElapsedTime(prev => prev + 1), 1000);

    try {
      let selectedText = "";
      if (editor) {
        const { from, to } = editor.state.selection;
        selectedText = editor.state.doc.textBetween(from, to, ' ');
      }

      // Build context
      const context = `
        Current Note Title: ${activeNote?.title || 'Untitled'}
        Current Note Content: ${activeNote?.content || ''}
        Selected Text (if any): ${selectedText}
        
        Additional Project Context:
        ${projectContext}
      `;

      // Call API
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          context: context,
          stream: true
        })
      });

      if (!res.ok) throw new Error('API Error');
      
      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      if (!reader) throw new Error('No reader');

      setMessages([...newMessages, { role: 'assistant', content: "", isStreaming: true }]);
      
      let accumulated = "";
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        buffer += decoder.decode(value, { stream: true });
        let boundary = buffer.indexOf('\\n\\n');
        
        while (boundary !== -1) {
          const line = buffer.slice(0, boundary).trim();
          buffer = buffer.slice(boundary + 2);
          
          if (line.startsWith('data: ')) {
            const dataStr = line.slice(6);
            if (dataStr === '[DONE]') break;
            try {
              const data = JSON.parse(dataStr);
              if (data.text) {
                accumulated += data.text;
                setMessages(prev => {
                  const last = prev[prev.length - 1];
                  if (last.role === 'assistant') {
                    return [...prev.slice(0, -1), { ...last, content: accumulated }];
                  }
                  return prev;
                });
              }
            } catch (e) {
              console.error(e);
            }
          }
          boundary = buffer.indexOf('\\n\\n');
        }
      }
      
      // Check for action items/tasks simple parsing
      let actionItems: string[] = [];
      const lines = accumulated.split('\\n');
      lines.forEach(l => {
        const t = l.trim();
        if (t.startsWith('- [ ]') || t.startsWith('* [ ]')) {
          actionItems.push(t.replace(/^[-*] \\[ \\] /, ''));
        }
      });
      
      setMessages(prev => {
        const last = prev[prev.length - 1];
        if (last.role === 'assistant') {
          return [...prev.slice(0, -1), { ...last, content: accumulated, isStreaming: false, actionItems: actionItems.length > 0 ? actionItems : undefined }];
        }
        return prev;
      });

    } catch (e) {
      console.error(e);
      setMessages([...newMessages, { role: 'assistant', content: "An error occurred.", isStreaming: false }]);
    } finally {
      setIsGenerating(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const insertText = (text: string, mode: 'replace' | 'below' | 'above' | 'end') => {
    if (!editor) return;
    const { from, to } = editor.state.selection;
    
    const preContent = editor.getHTML();
    
    if (mode === 'replace') {
      editor.chain().focus().deleteRange({ from, to }).insertContentAt(from, text).run();
    } else if (mode === 'below') {
      editor.chain().focus().insertContentAt(to, '<p></p>' + text).run();
    } else if (mode === 'above') {
      editor.chain().focus().insertContentAt(from, text + '<p></p>').run();
    } else if (mode === 'end') {
      const docSize = editor.state.doc.content.size;
      editor.chain().focus().insertContentAt(docSize, '<p></p>' + text).run();
    }
    
    if (onVersionCreated) {
      onVersionCreated(preContent); // store previous state for restore
    }
    toast.success('Inserted into editor');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 w-[420px] bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-800 shadow-2xl z-50 flex flex-col transform transition-transform duration-300">
      <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between bg-primary-50 dark:bg-primary-900/10">
        <div>
          <div className="flex items-center gap-2 text-primary-700 dark:text-primary-300 font-semibold">
            <Sparkles className="w-5 h-5 text-purple-500" />
            AI Assistant
          </div>
          <p className="text-xs text-gray-500 mt-0.5">Ask anything about this note.</p>
        </div>
        <div className="flex items-center gap-2">
           <span className="text-[10px] font-medium bg-white/50 dark:bg-gray-800/50 px-2 py-1 rounded-md text-gray-500 border border-gray-200/50 dark:border-gray-700">
             {noteType}
           </span>
           <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8 text-primary-600">
             <X className="w-4 h-4" />
           </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar bg-gray-50/30 dark:bg-gray-900/30">
        {messages.length === 0 && (
          <div className="text-center py-10">
             <Bot className="w-12 h-12 text-gray-300 mx-auto mb-4" />
             <h3 className="text-gray-500 font-medium mb-2">How can I help you today?</h3>
             <p className="text-sm text-gray-400 mb-6">Select text in the editor to refine it, or ask a question.</p>
             <div className="flex flex-wrap gap-2 justify-center">
               {PROMPT_EXAMPLES.map(ex => (
                 <button key={ex} onClick={() => handleSend(ex)} className="text-xs bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full px-3 py-1.5 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                   {ex}
                 </button>
               ))}
             </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={cn("flex flex-col gap-2", msg.role === 'user' ? "items-end" : "items-start")}>
            <div className={cn("max-w-[90%] rounded-2xl p-4 text-sm", 
              msg.role === 'user' 
                ? 'bg-primary-600 text-white rounded-tr-sm' 
                : 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-700 rounded-tl-sm shadow-sm'
            )}>
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <Markdown>{msg.content}</Markdown>
              </div>
              
              {msg.isStreaming && (
                <div className="flex items-center gap-2 mt-3 text-xs text-gray-400 font-mono">
                   <Loader2 className="w-3 h-3 animate-spin" /> Generating... {elapsedTime}s
                </div>
              )}
            </div>

            {msg.role === 'assistant' && !msg.isStreaming && msg.content && (
              <div className="flex flex-wrap gap-2 mt-1 px-1">
                 <button onClick={() => insertText(msg.content, 'replace')} className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider font-semibold text-gray-500 hover:text-primary-600 transition-colors bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 px-2 py-1 rounded-md shadow-sm">
                   <ArrowDown className="w-3 h-3" /> Replace Selection
                 </button>
                 <button onClick={() => insertText(msg.content, 'below')} className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider font-semibold text-gray-500 hover:text-primary-600 transition-colors bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 px-2 py-1 rounded-md shadow-sm">
                   <ArrowDown className="w-3 h-3" /> Insert Below
                 </button>
                 <button onClick={() => insertText(msg.content, 'above')} className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider font-semibold text-gray-500 hover:text-primary-600 transition-colors bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 px-2 py-1 rounded-md shadow-sm">
                   <ArrowUp className="w-3 h-3" /> Insert Above
                 </button>
                 <button onClick={() => insertText(msg.content, 'end')} className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider font-semibold text-gray-500 hover:text-primary-600 transition-colors bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 px-2 py-1 rounded-md shadow-sm">
                   <ArrowDown className="w-3 h-3" /> Append End
                 </button>
                 <button onClick={() => { navigator.clipboard.writeText(msg.content); toast.success("Copied to clipboard") }} className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider font-semibold text-gray-500 hover:text-primary-600 transition-colors bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 px-2 py-1 rounded-md shadow-sm">
                   <Copy className="w-3 h-3" /> Copy
                 </button>
                 <button onClick={() => setMessages(prev => prev.filter((_, idx) => idx !== i))} className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider font-semibold text-red-500 hover:text-red-600 transition-colors bg-white dark:bg-gray-800 border border-red-200 dark:border-red-800/50 px-2 py-1 rounded-md shadow-sm">
                   <XCircle className="w-3 h-3" /> Reject
                 </button>
              </div>
            )}
            
            {msg.actionItems && msg.actionItems.length > 0 && (
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-lg p-3 w-full max-w-[90%] mt-2">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-blue-700 dark:text-blue-300 uppercase tracking-wider flex items-center gap-1">
                    <Check className="w-3 h-3" /> Detected Tasks
                  </span>
                  <Button size="sm" variant="outline" className="h-6 text-[10px] bg-white text-blue-600 border-blue-200 hover:bg-blue-50" onClick={() => {
                    msg.actionItems?.forEach(item => onCreateTask(item));
                    toast.success("Tasks created!");
                  }}>
                    Create Tasks
                  </Button>
                </div>
                <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1 list-disc pl-4">
                  {msg.actionItems.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="p-3 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-[0_-4px_10px_rgba(0,0,0,0.02)]">
        <div className="flex gap-2 overflow-x-auto pb-3 custom-scrollbar text-xs">
           {QUICK_ACTIONS.map(action => (
             <button key={action} onClick={() => handleSend(action)} className="shrink-0 px-3 py-1.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full hover:bg-purple-50 dark:hover:bg-purple-900/20 hover:text-purple-600 dark:hover:text-purple-400 hover:border-purple-200 dark:hover:border-purple-800 text-gray-600 dark:text-gray-300 transition-colors whitespace-nowrap">
               {action}
             </button>
           ))}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); handleSend(queryText); }} className="relative mt-1">
          <input
            type="text"
            value={queryText}
            onChange={e => setQueryText(e.target.value)}
            placeholder="Ask AI anything..."
            className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl pl-4 pr-12 py-3 text-sm focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 dark:text-gray-100 shadow-sm transition-all"
          />
          <button 
             type="submit" 
             disabled={!queryText.trim() || isGenerating}
            className="absolute right-1.5 top-1.5 bottom-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg w-9 flex items-center justify-center disabled:opacity-50 transition-colors shadow-sm"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
