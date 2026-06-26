import React, { createContext, useContext, useState } from "react";
import { AIConversation, AIPrompt, AITemplate, AIMessage } from "../types";

interface AIContextType {
  isSidebarOpen: boolean;
  setIsSidebarOpen: (isOpen: boolean) => void;
  conversations: AIConversation[];
  prompts: AIPrompt[];
  templates: AITemplate[];
  activeConversation: AIConversation | null;
  setActiveConversation: (conv: AIConversation | null) => void;
  addMessage: (conversationId: string, message: AIMessage) => void;
  createConversation: (title?: string) => AIConversation;
  deleteConversation: (id: string) => void;
  togglePinConversation: (id: string) => void;
}

const mockPrompts: AIPrompt[] = [
  {
    id: "p1",
    title: "Summarize Meeting",
    content: "Summarize the following meeting notes and extract action items: ",
    category: "Summaries",
    isFavorite: true,
    workspaceId: "ws-1",
    ownerId: "user-1",
    createdAt: new Date().toISOString(),
  },
  {
    id: "p2",
    title: "Task Breakdown",
    content: "Break down this project into actionable tasks: ",
    category: "Project Management",
    isFavorite: false,
    workspaceId: "ws-1",
    ownerId: "user-1",
    createdAt: new Date().toISOString(),
  },
];

const mockTemplates: AITemplate[] = [
  {
    id: "t1",
    title: "Meeting Summary",
    description: "Extract key points and action items from meeting notes.",
    category: "Productivity",
    icon: "FileText",
  },
  {
    id: "t2",
    title: "Risk Analysis",
    description: "Identify potential risks and mitigation strategies.",
    category: "Project Management",
    icon: "ShieldAlert",
  },
  {
    id: "t3",
    title: "Weekly Report",
    description: "Generate a structured weekly progress report.",
    category: "Writing",
    icon: "BarChart",
  },
];

const AIContext = createContext<AIContextType | null>(null);

export const AIProvider = ({ children }: { children: React.ReactNode }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [conversations, setConversations] = useState<AIConversation[]>([]);
  const [prompts, setPrompts] = useState<AIPrompt[]>(mockPrompts);
  const [templates, setTemplates] = useState<AITemplate[]>(mockTemplates);
  const [activeConversation, setActiveConversation] =
    useState<AIConversation | null>(null);

  const createConversation = (title = "New Conversation") => {
    const newConv: AIConversation = {
      id: Math.random().toString(36).substring(2, 9),
      title,
      messages: [
        {
          id: "m1",
          role: "assistant",
          content:
            "Hello! I am your Enterprise AI Assistant. How can I help you today?",
          timestamp: new Date().toISOString(),
        },
      ],
      isPinned: false,
      isArchived: false,
      workspaceId: "ws-1",
      ownerId: "user-1",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setConversations((prev) => [newConv, ...prev]);
    return newConv;
  };

  const deleteConversation = (id: string) => {
    setConversations((prev) => prev.filter((c) => c.id !== id));
    if (activeConversation?.id === id) {
      setActiveConversation(null);
    }
  };

  const togglePinConversation = (id: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, isPinned: !c.isPinned } : c)),
    );
  };

  const addMessage = (conversationId: string, message: AIMessage) => {
    setConversations((prev) =>
      prev.map((c) => {
        if (c.id === conversationId) {
          return {
            ...c,
            messages: [...c.messages, message],
            updatedAt: new Date().toISOString(),
          };
        }
        return c;
      }),
    );

    if (activeConversation?.id === conversationId) {
      setActiveConversation((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          messages: [...prev.messages, message],
          updatedAt: new Date().toISOString(),
        };
      });
    }
  };

  return (
    <AIContext.Provider
      value={{
        isSidebarOpen,
        setIsSidebarOpen,
        conversations,
        prompts,
        templates,
        activeConversation,
        setActiveConversation,
        createConversation,
        deleteConversation,
        togglePinConversation,
        addMessage,
      }}
    >
      {children}
    </AIContext.Provider>
  );
};

export const useAI = () => {
  const context = useContext(AIContext);
  if (!context) {
    throw new Error("useAI must be used within an AIProvider");
  }
  return context;
};
