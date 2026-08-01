import React, { useState } from "react";
import { Note } from "../../types";
import { Button } from "../ui/button";
import { Sparkles, Send, Bot, FileText, CheckSquare, AlignLeft, RefreshCw, Languages, Search } from "lucide-react";

interface Props {
  activeNote?: Note;
  onUpdateNote?: (updates: Partial<Note>) => void;
}

export function KnowledgeAssistant({ activeNote, onUpdateNote }: Props) {
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState<{ role: 'user' | 'ai', content: string }[]>([
    { role: 'ai', content: "Hi! I'm your Knowledge Assistant. I can help you summarize, improve writing, generate templates, or answer questions based on your organization's knowledge base." }
  ]);

  const handleSend = () => {
    if (!prompt.trim()) return;
    setMessages([...messages, { role: 'user', content: prompt }]);
    setPrompt("");
    
    // Fake response for now
    setTimeout(() => {
      setMessages(prev => [...prev, { role: 'ai', content: "I can help with that. Since I'm currently a mock assistant, I cannot perform real AI actions just yet, but the integration point is ready." }]);
    }, 1000);
  };

  const quickActions = [
    { label: "Summarize", icon: AlignLeft },
    { label: "Improve Writing", icon: Sparkles },
    { label: "Extract Tasks", icon: CheckSquare },
    { label: "Translate", icon: Languages },
    { label: "Find Related", icon: Search },
  ];

  return (
    <div className="flex flex-col h-full bg-gray-50/50 dark:bg-[#111111]/50 relative border-l border-gray-200 dark:border-gray-800">
      <div className="p-4 border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-[#0a0a0a]/80 backdrop-blur-md sticky top-0 z-10 flex items-center gap-2">
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center shadow-sm">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <h3 className="font-semibold text-gray-900 dark:text-white">AI Assistant</h3>
      </div>
      
      <div className="flex-1 p-4" style={{ overflowY: "auto" }}>
        <div className="space-y-4 pb-4">
          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'ai' ? 'bg-emerald-100 dark:bg-emerald-900/30' : 'bg-gray-200 dark:bg-gray-800'}`}>
                {msg.role === 'ai' ? <Bot className="w-4 h-4 text-emerald-700 dark:text-emerald-400" /> : <div className="w-4 h-4 rounded-full bg-gray-400" />}
              </div>
              <div className={`px-4 py-3 rounded-2xl text-sm ${msg.role === 'user' ? 'bg-emerald-600 text-white' : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 shadow-sm'}`}>
                {msg.content}
              </div>
            </div>
          ))}
        </div>
        
        {activeNote && (
          <div className="mt-4 mb-2">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 px-1">Quick Actions</p>
            <div className="grid grid-cols-2 gap-2">
              {quickActions.map(action => (
                <Button key={action.label} variant="outline" size="sm" className="justify-start h-8 text-xs bg-white dark:bg-gray-800" onClick={() => setPrompt(`Please ${action.label.toLowerCase()} this document.`)}>
                  <action.icon className="w-3 h-3 mr-2 text-emerald-500" />
                  {action.label}
                </Button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-white dark:bg-[#0a0a0a] border-t border-gray-200 dark:border-gray-800">
        <div className="relative flex items-end gap-2 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 focus-within:ring-2 focus-within:ring-emerald-500/20 focus-within:border-emerald-500 transition-all">
          <textarea 
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Ask AI or give a command..."
            className="min-h-[44px] max-h-32 bg-transparent border-none resize-none py-3 px-4 focus-visible:ring-0 text-sm shadow-none"
            rows={1}
          />
          <div className="p-2 shrink-0">
            <Button size="icon" className="w-8 h-8 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white" onClick={handleSend} disabled={!prompt.trim()}>
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
