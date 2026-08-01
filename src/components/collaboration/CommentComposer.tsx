import React, { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useOrganization } from "../../contexts/OrganizationContext";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Button } from "../ui/button";
import { Paperclip, Smile, Send } from "lucide-react";

interface CommentComposerProps {
  onSubmit: (content: string, mentions: string[]) => void;
  placeholder?: string;
  autoFocus?: boolean;
}

export function CommentComposer({
  onSubmit,
  placeholder = "Write a comment...",
  autoFocus = false,
}: CommentComposerProps) {
  const { user } = useAuth();
  const { employees } = useOrganization();
  const [content, setContent] = useState("");

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!content.trim()) return;

    // Extract mentions starting with @
    const mentionNames = Array.from(content.matchAll(/@([a-zA-Z0-9_]+)/g)).map(m => m[1]);
    
    // Map extracted names to actual user IDs
    const mentions: string[] = [];
    mentionNames.forEach(name => {
      // Very naive matching for prototype: match first name or full name without spaces
      const employee = employees.find(emp => 
        emp.name.replace(/\s+/g, '').toLowerCase().includes(name.toLowerCase())
      );
      if (employee) mentions.push(employee.userId);
    });

    onSubmit(content, mentions);
    setContent("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="flex gap-3 items-start animate-in fade-in duration-200">
      <Avatar className="h-8 w-8 mt-0.5 shrink-0">
        <AvatarImage src={user?.avatarUrl || undefined} alt={user?.name} />
        <AvatarFallback className="bg-primary-100 text-primary-700 text-xs font-semibold">
          {user?.name?.substring(0, 2).toUpperCase() || "U"}
        </AvatarFallback>
      </Avatar>

      <div className="flex-1 min-w-0">
        <form
          onSubmit={handleSubmit}
          className="relative border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-primary-500 focus-within:border-transparent transition-shadow bg-white dark:bg-gray-900"
        >
          <textarea
            className="w-full text-sm resize-none outline-none p-3 bg-transparent placeholder-gray-400 max-h-32 min-h-[80px]"
            placeholder={placeholder}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={handleKeyDown}
            autoFocus={autoFocus}
          />
          <div className="flex items-center justify-between px-3 py-2 bg-gray-50 dark:bg-gray-800 border-t border-gray-100">
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-gray-400 hover:text-gray-700 dark:text-gray-300 rounded"
              >
                <Paperclip className="w-3.5 h-3.5" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-gray-400 hover:text-gray-700 dark:text-gray-300 rounded"
              >
                <Smile className="w-3.5 h-3.5" />
              </Button>
            </div>

            <Button
              type="submit"
              size="sm"
              className="h-7 px-3 text-xs bg-primary-600 hover:bg-primary-700 text-white rounded-md gap-1"
              disabled={!content.trim()}
            >
              <Send className="w-3 h-3" />
              Comment
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
