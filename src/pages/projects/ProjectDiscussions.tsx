import React, { useState, useEffect } from "react";
import type { Project } from "../../types";
import { Card, CardHeader, CardTitle, CardContent } from "../../components/ui/card";
import { MessageSquare, Send } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { db } from "../../lib/firebase";
import { collection, query, where, orderBy, onSnapshot, addDoc, serverTimestamp } from "firebase/firestore";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";

interface ProjectDiscussionsProps {
  project: Project;
}

export function ProjectDiscussions({ project }: ProjectDiscussionsProps) {
  const { user } = useAuth();
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, "projectDiscussions"),
      where("projectId", "==", project.id),
      orderBy("createdAt", "asc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setMessages(docs);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching discussions:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [project.id]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user) return;

    try {
      await addDoc(collection(db, "projectDiscussions"), {
        projectId: project.id,
        text: newMessage,
        userId: user.id,
        userName: user.name,
        createdAt: serverTimestamp(),
      });
      setNewMessage("");
    } catch (error) {
      console.error("Error sending message:", error);
      import("sonner").then(({ toast }) => toast.error("Failed to send message"));
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500 pb-20">
      <div className="flex items-center gap-2 mb-6">
        <MessageSquare className="w-5 h-5 text-gray-400" />
        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-50">Discussions</h2>
      </div>
      <Card className="flex flex-col h-[600px]">
        <CardHeader className="border-b shrink-0">
          <CardTitle>Project Chat</CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {loading ? (
              <div className="text-center text-gray-500 text-sm mt-4">Loading messages...</div>
            ) : messages.length === 0 ? (
              <div className="text-center text-gray-500 text-sm mt-4">
                No discussions yet. Start the conversation!
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.userId === user?.id ? "items-end" : "items-start"
                  }`}
                >
                  <div className="text-xs text-gray-500 mb-1">{msg.userName}</div>
                  <div
                    className={`px-4 py-2 rounded-lg max-w-[80%] ${
                      msg.userId === user?.id
                        ? "bg-primary-600 text-white"
                        : "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-50"
                    }`}
                  >
                    {msg.text}
                  </div>
                  <div className="text-[10px] text-gray-400 mt-1">
                    {msg.createdAt?.toDate ? msg.createdAt.toDate().toLocaleTimeString() : ""}
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="p-4 border-t bg-gray-50 dark:bg-gray-800 shrink-0">
            <form onSubmit={handleSend} className="flex gap-2">
              <Input
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type your message..."
                className="flex-1"
              />
              <Button type="submit" disabled={!newMessage.trim()}>
                <Send className="w-4 h-4 mr-2" />
                Send
              </Button>
            </form>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
