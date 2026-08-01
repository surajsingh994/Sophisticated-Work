import React, { useState, useRef, useEffect } from "react";
import {
  Send,
  Bot,
  User,
  Paperclip,
  MoreHorizontal,
  Maximize2,
  Hash,
  Command,
  Sparkles,
  ChevronDown,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { useAI } from "../../contexts/AIContext";
import { cn } from "../../lib/utils";
import ReactMarkdown from "react-markdown";

export function AIChat() {
  const { activeConversation, addMessage, createConversation } = useAI();
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const conversation = activeConversation;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversation?.messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim()) return;

    let targetConv = conversation;
    if (!targetConv) {
      targetConv = await createConversation();
    }
    if (!targetConv) return;

    addMessage(targetConv.id, {
      role: "user",
      content: input,
      timestamp: new Date().toISOString(),
    });

    setInput("");
    setIsTyping(true);

    // Mock response
    setTimeout(() => {
      if (targetConv) {
        addMessage(targetConv.id, {
          role: "assistant",
          content:
            "I understand. Let me help you with that. Here is a summary of the current project status based on your request:\n\n*   **Total Tasks**: 24\n*   **Completed**: 12\n*   **At Risk**: 3\n\nIs there anything specific you would like me to adjust?",
          timestamp: new Date().toISOString(),
        });
      }
      setIsTyping(false);
    }, 1500);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex h-[calc(100vh-14rem)] bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden animate-in fade-in duration-300 relative">
      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="h-14 border-b border-gray-100 flex items-center justify-between px-6 shrink-0 bg-white dark:bg-gray-900 z-10">
          <div className="flex items-center gap-3">
            <h2 className="font-semibold text-gray-900 dark:text-gray-50">
              {conversation?.title || "New Conversation"}
            </h2>
            <span className="px-2 py-0.5 rounded text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-500 flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> GPT-4 Enterprise
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" className="text-gray-500">
              <Hash className="w-4 h-4 mr-1.5" /> Project Context
            </Button>
            <Button variant="ghost" size="icon" className="text-gray-400">
              <MoreHorizontal className="w-5 h-5" />
            </Button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-gray-50 dark:bg-gray-800/30">
          {conversation?.messages?.map((msg) => (
            <div
              key={msg.id}
              className={cn(
                "flex gap-4 max-w-4xl",
                msg.role === "user" ? "ml-auto flex-row-reverse" : "",
              )}
            >
              <div
                className={cn(
                  "w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-1",
                  msg.role === "user"
                    ? "bg-primary-600 text-white"
                    : "bg-primary-100 text-primary-700",
                )}
              >
                {msg.role === "user" ? (
                  <User className="w-5 h-5" />
                ) : (
                  <Bot className="w-5 h-5" />
                )}
              </div>
              <div
                className={cn(
                  "px-5 py-4 rounded-2xl text-sm shadow-sm",
                  msg.role === "user"
                    ? "bg-primary-600 text-white rounded-tr-sm"
                    : "bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-200 rounded-tl-sm",
                )}
              >
                {msg.role === "assistant" ? (
                  <div className="markdown-body text-sm prose prose-sm max-w-none">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                ) : (
                  <div className="whitespace-pre-wrap">{msg.content}</div>
                )}

                <div
                  className={cn(
                    "text-[10px] mt-2 opacity-60",
                    msg.role === "user"
                      ? "text-primary-100 text-right"
                      : "text-gray-400",
                  )}
                >
                  {new Date(msg.timestamp).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </div>
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex gap-4 max-w-3xl">
              <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-700 flex items-center justify-center shrink-0 mt-1">
                <Bot className="w-5 h-5" />
              </div>
              <div className="px-5 py-4 rounded-2xl text-sm bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-200 rounded-tl-sm flex items-center gap-1.5 shadow-sm">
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
          <div ref={bottomRef} />
        </div>

        <div className="p-4 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 shrink-0">
          <div className="max-w-4xl mx-auto relative">
            <div className="absolute top-[-40px] left-0 flex gap-2">
              <button className="text-xs bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 shadow-sm rounded-full px-3 py-1.5 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:bg-gray-800 flex items-center gap-1.5 transition-colors">
                <Command className="w-3 h-3" /> Type / for commands
              </button>
            </div>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask anything or use / to select context..."
              className="w-full pl-4 pr-24 py-3.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white dark:bg-gray-900 resize-none h-14 min-h-[56px] text-sm"
              rows={1}
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-10 w-10 text-gray-400 hover:text-gray-600 dark:text-gray-400"
              >
                <Paperclip className="w-5 h-5" />
              </Button>
              <Button
                size="icon"
                className="h-10 w-10 bg-primary-600 hover:bg-primary-700 text-white rounded-lg shadow-sm"
                onClick={handleSend}
                disabled={!input.trim() || isTyping}
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <div className="text-center mt-2">
            <p className="text-[10px] text-gray-400">
              AI can make mistakes. Consider verifying critical information.
            </p>
          </div>
        </div>
      </div>

      {/* Context Sidebar (Optional internal sidebar for Chat) */}
      <div className="hidden lg:block w-72 border-l border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-4 overflow-y-auto">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">
          Workspace Context
        </h3>
        <div className="space-y-4">
          <div className="p-3 bg-gray-50 dark:bg-gray-800 border border-gray-100 rounded-lg">
            <h4 className="text-sm font-medium text-gray-900 dark:text-gray-50 mb-2 flex items-center gap-2">
              <Hash className="w-4 h-4 text-primary-500" /> Current Context
            </h4>
            <p className="text-xs text-gray-500">
              The AI is currently analyzing data from the entire workspace.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="w-full mt-3 bg-white dark:bg-gray-900 text-xs h-7"
            >
              Change Context
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
