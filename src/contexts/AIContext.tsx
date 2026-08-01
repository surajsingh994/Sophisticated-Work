import React, { createContext, useContext, useState, useEffect } from "react";
import type { AIConversation, AIPrompt, AITemplate, AIMessage } from "../types";
import { db } from "../lib/firebase";
import { collection, onSnapshot, query, where, addDoc, doc, updateDoc, deleteDoc, orderBy } from "firebase/firestore";
import { useAuth } from "./AuthContext";
import { useWorkspace } from "./WorkspaceContext";

interface AIContextType {
  isSidebarOpen: boolean;
  setIsSidebarOpen: (isOpen: boolean) => void;
  conversations: AIConversation[];
  prompts: AIPrompt[];
  templates: AITemplate[];
  activeConversation: AIConversation | null;
  setActiveConversation: (conv: AIConversation | null) => void;
  addMessage: (conversationId: string, message: Omit<AIMessage, "id">) => Promise<void>;
  createConversation: (title?: string) => Promise<AIConversation | null>;
  deleteConversation: (id: string) => Promise<void>;
  togglePinConversation: (id: string) => Promise<void>;
}

const AIContext = createContext<AIContextType | null>(null);

export const AIProvider = ({ children }: { children: React.ReactNode }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [conversations, setConversations] = useState<AIConversation[]>([]);
  const [prompts, setPrompts] = useState<AIPrompt[]>([]);
  const [templates, setTemplates] = useState<AITemplate[]>([]);
  const [activeConversation, setActiveConversation] = useState<AIConversation | null>(null);

  const { user } = useAuth();
  const { currentWorkspace } = useWorkspace();

  useEffect(() => {
    if (!user || !currentWorkspace) {
      setConversations([]);
      setPrompts([]);
      setTemplates([]);
      return;
    }

    const unsubs: (() => void)[] = [];

    const convQuery = query(
      collection(db, "aiConversations"),
      where("workspaceId", "==", currentWorkspace.id),
      where("ownerId", "==", user.id),
      orderBy("updatedAt", "desc")
    );
    unsubs.push(onSnapshot(convQuery, (snap) => {
      const convs = snap.docs.map(d => ({ id: d.id, ...d.data() } as AIConversation));
      setConversations(convs);
      
      // Update active conversation if it changed
      setActiveConversation(prev => {
        if (!prev) return prev;
        const updated = convs.find(c => c.id === prev.id);
        return updated || prev;
      });
    }));

    const promptsQuery = query(
      collection(db, "aiPrompts"),
      where("workspaceId", "==", currentWorkspace.id)
    );
    unsubs.push(onSnapshot(promptsQuery, (snap) => {
      setPrompts(snap.docs.map(d => ({ id: d.id, ...d.data() } as AIPrompt)));
    }));

    const templatesQuery = query(
      collection(db, "aiTemplates"),
      // Assuming templates can be global or workspace specific, but for now fetching all in workspace
    );
    unsubs.push(onSnapshot(templatesQuery, (snap) => {
      setTemplates(snap.docs.map(d => ({ id: d.id, ...d.data() } as AITemplate)));
    }));

    return () => unsubs.forEach(u => u());
  }, [user, currentWorkspace]);

  const createConversation = async (title = "New Conversation") => {
    if (!user || !currentWorkspace) return null;
    
    const newConvData = {
      title,
      messages: [
        {
          id: `m-${Date.now()}`,
          role: "assistant",
          content: "Hello! I am your Enterprise AI Assistant. How can I help you today?",
          timestamp: new Date().toISOString(),
        }
      ],
      isPinned: false,
      isArchived: false,
      workspaceId: currentWorkspace.id,
      ownerId: user.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    const docRef = await addDoc(collection(db, "aiConversations"), newConvData);
    const newConv = { id: docRef.id, ...newConvData } as AIConversation;
    setActiveConversation(newConv);
    return newConv;
  };

  const deleteConversation = async (id: string) => {
    if (activeConversation?.id === id) {
      setActiveConversation(null);
    }
    await deleteDoc(doc(db, "aiConversations", id));
  };

  const togglePinConversation = async (id: string) => {
    const conv = conversations.find(c => c.id === id);
    if (conv) {
      await updateDoc(doc(db, "aiConversations", id), {
        isPinned: !conv.isPinned,
        updatedAt: new Date().toISOString()
      });
    }
  };

  const addMessage = async (conversationId: string, messageData: Omit<AIMessage, "id">) => {
    const conv = conversations.find(c => c.id === conversationId);
    if (!conv) return;

    const message: AIMessage = {
      ...messageData,
      id: `m-${Date.now()}`
    };

    const newMessages = [...conv.messages, message];
    
    await updateDoc(doc(db, "aiConversations", conversationId), {
      messages: newMessages,
      updatedAt: new Date().toISOString()
    });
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

export function useAI() {
  const context = useContext(AIContext);
  if (!context) {
    throw new Error("useAI must be used within an AIProvider");
  }
  return context;
}
