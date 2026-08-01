import React, { useState } from "react";
import { X, Send, Bot, Sparkles, Hash, Command } from "lucide-react";
import { Button } from "../ui/button";
import { useAI } from "../../contexts/AIContext";
import { cn } from "../../lib/utils";
import ReactMarkdown from "react-markdown";
import { AIService } from "../../lib/aiClient";

export function AISidebar() {
  const { isSidebarOpen, setIsSidebarOpen } = useAI();
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<
    { role: "user" | "assistant"; content: string }[]
  >([
    {
      role: "assistant",
      content: "Hi there. How can I help you in your current context?",
    },
  ]);

  if (!isSidebarOpen) return null;

  const handleSend = async (messageText: string = input) => {
    if (!messageText.trim()) return;

    setMessages((prev) => [...prev, { role: "user", content: messageText }]);
    setInput("");
    setIsTyping(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: messageText, context: "Workspace Context", stream: true })
      });

      if (!res.ok) throw new Error("Failed to fetch");

      setMessages((prev) => [...prev, { role: "assistant", content: "" }]);
      
      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      
      if (reader) {
        setIsTyping(false);
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          
          const chunk = decoder.decode(value);
          const lines = chunk.split("\n\n");
          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const dataStr = line.replace("data: ", "");
              if (dataStr === "[DONE]") return;
              try {
                const data = JSON.parse(dataStr);
                if (data.text) {
                  setMessages(prev => {
                    const newMessages = [...prev];
                    newMessages[newMessages.length - 1].content += data.text;
                    return newMessages;
                  });
                } else if (data.error) {
                   throw new Error(data.error);
                }
              } catch (e) {}
            }
          }
        }
      }
    } catch (err: any) {
       setMessages((prev) => [
         ...prev,
         {
           role: "assistant",
           content: `Error: ${err.message}`,
         },
       ]);
    } finally {
       setIsTyping(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="w-80 lg:w-96 bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-700 flex flex-col h-full animate-in slide-in-from-right shadow-xl relative z-40">
      <div className="h-16 px-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2 font-semibold text-gray-900 dark:text-gray-50">
          <div className="p-1.5 bg-primary-100 text-primary-700 rounded-lg">
            <Bot className="w-4 h-4" />
          </div>
          AI Assistant
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsSidebarOpen(false)}
        >
          <X className="w-4 h-4" />
        </Button>
      </div>

      <div className="p-3 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between text-xs">
        <span className="flex items-center gap-1.5 text-gray-600 dark:text-gray-400 font-medium">
          <Hash className="w-3.5 h-3.5 text-primary-500" /> Current View Context
        </span>
        <Button
          variant="ghost"
          size="sm"
          className="h-6 text-[10px] uppercase tracking-wider text-primary-600 font-semibold px-2"
        >
          Change
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-white dark:bg-gray-900">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={cn(
              "flex gap-3",
              msg.role === "user" ? "ml-auto flex-row-reverse" : "",
            )}
          >
            <div
              className={cn(
                "w-6 h-6 rounded-md flex items-center justify-center shrink-0 mt-0.5",
                msg.role === "user"
                  ? "bg-primary-600 text-white"
                  : "bg-primary-100 text-primary-700",
              )}
            >
              {msg.role === "user" ? (
                <span className="text-[10px]">You</span>
              ) : (
                <Bot className="w-3.5 h-3.5" />
              )}
            </div>
            <div
              className={cn(
                "px-3 py-2 rounded-xl text-sm max-w-[85%]",
                msg.role === "user"
                  ? "bg-primary-600 text-white rounded-tr-sm"
                  : "bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-tl-sm",
              )}
            >
              <div className="prose prose-sm prose-p:leading-relaxed max-w-none text-sm">
                <ReactMarkdown>{msg.content}</ReactMarkdown>
              </div>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex gap-3">
            <div className="w-6 h-6 rounded-md bg-primary-100 text-primary-700 flex items-center justify-center shrink-0 mt-0.5">
              <Bot className="w-3.5 h-3.5" />
            </div>
            <div className="px-3 py-3 rounded-xl bg-gray-100 dark:bg-gray-800 rounded-tl-sm flex items-center gap-1">
              <div className="w-1.5 h-1.5 rounded-full bg-primary-400 animate-bounce"></div>
              <div
                className="w-1.5 h-1.5 rounded-full bg-primary-400 animate-bounce"
                style={{ animationDelay: "0.15s" }}
              ></div>
              <div
                className="w-1.5 h-1.5 rounded-full bg-primary-400 animate-bounce"
                style={{ animationDelay: "0.3s" }}
              ></div>
            </div>
          </div>
        )}
      </div>

      <div className="p-3 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
        <div className="mb-2 flex gap-2 overflow-x-auto hide-scrollbar pb-1">
          <button 
            onClick={() => handleSend("Summarize the current page")}
            disabled={isTyping}
            className="text-[10px] font-medium bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 text-gray-700 dark:text-gray-300 px-2.5 py-1.5 rounded-full whitespace-nowrap transition-colors">
            Summarize page
          </button>
          <button 
            onClick={() => handleSend("Find related tasks")}
            disabled={isTyping}
            className="text-[10px] font-medium bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 text-gray-700 dark:text-gray-300 px-2.5 py-1.5 rounded-full whitespace-nowrap transition-colors">
            Find related tasks
          </button>
        </div>
        <div className="relative">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask AI..."
            className="w-full pl-3 pr-10 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none h-10 min-h-[40px] text-sm"
            rows={1}
          />
          <Button
            size="icon"
            className="absolute right-1 top-1 h-8 w-8 bg-primary-600 hover:bg-primary-700 text-white rounded-md shadow-sm"
            onClick={() => handleSend()}
            disabled={!input.trim() || isTyping}
          >
            <Send className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
