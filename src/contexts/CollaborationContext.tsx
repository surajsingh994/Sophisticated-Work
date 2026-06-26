import React, { createContext, useContext, useState, useEffect } from "react";
import {
  Comment,
  Activity,
  Attachment,
  Notification,
  NotificationType,
  ActivityType,
} from "../types";
import { useAuth } from "./AuthContext";

interface CollaborationContextType {
  comments: Comment[];
  activities: Activity[];
  attachments: Attachment[];
  notifications: Notification[];

  // Comments
  getTaskComments: (taskId: string) => Comment[];
  addComment: (
    taskId: string,
    content: string,
    parentId?: string,
    mentions?: string[],
  ) => void;
  updateComment: (id: string, content: string) => void;
  deleteComment: (id: string) => void;
  toggleReaction: (commentId: string, emoji: string) => void;

  // Activities
  getTaskActivities: (taskId: string) => Activity[];
  addActivity: (taskId: string, type: ActivityType, metadata?: any) => void;

  // Attachments
  getTaskAttachments: (taskId: string) => Attachment[];
  addAttachment: (taskId: string, file: File) => void;
  deleteAttachment: (id: string) => void;

  // Notifications
  unreadCount: number;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
}

const CollaborationContext = createContext<
  CollaborationContextType | undefined
>(undefined);

export function CollaborationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = useAuth();

  const [comments, setComments] = useState<Comment[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Mock initial data
  useEffect(() => {
    if (!user) return;

    // Mock Notification
    setNotifications([
      {
        id: "n1",
        recipientId: user.id,
        actorId: "mock-user-2",
        type: "MENTIONED",
        title: "You were mentioned",
        body: "Can you take a look at the latest designs?",
        isRead: false,
        createdAt: new Date().toISOString(),
      },
      {
        id: "n2",
        recipientId: user.id,
        type: "ASSIGNED_TASK",
        title: "Task Assigned",
        body: 'You were assigned to "Update branding guidelines"',
        isRead: true,
        createdAt: new Date(Date.now() - 86400000).toISOString(),
      },
    ]);
  }, [user]);

  // Comments
  const getTaskComments = (taskId: string) =>
    comments
      .filter((c) => c.taskId === taskId)
      .sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      );

  const addComment = (
    taskId: string,
    content: string,
    parentId?: string,
    mentions: string[] = [],
  ) => {
    if (!user) return;
    const newComment: Comment = {
      id: Math.random().toString(36).substr(2, 9),
      taskId,
      authorId: user.id,
      content,
      reactions: [],
      mentions,
      parentId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setComments((prev) => [...prev, newComment]);
    addActivity(taskId, "COMMENT_ADDED");
  };

  const updateComment = (id: string, content: string) => {
    setComments((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              content,
              isEdited: true,
              updatedAt: new Date().toISOString(),
            }
          : c,
      ),
    );
  };

  const deleteComment = (id: string) => {
    setComments((prev) => prev.filter((c) => c.id !== id && c.parentId !== id));
  };

  const toggleReaction = (commentId: string, emoji: string) => {
    if (!user) return;
    setComments((prev) =>
      prev.map((c) => {
        if (c.id !== commentId) return c;
        const reactionIndex = c.reactions.findIndex((r) => r.emoji === emoji);
        let newReactions = [...c.reactions];

        if (reactionIndex >= 0) {
          const userIndex = newReactions[reactionIndex].userIds.indexOf(
            user.id,
          );
          if (userIndex >= 0) {
            newReactions[reactionIndex].userIds = newReactions[
              reactionIndex
            ].userIds.filter((id) => id !== user.id);
            if (newReactions[reactionIndex].userIds.length === 0) {
              newReactions = newReactions.filter((r) => r.emoji !== emoji);
            }
          } else {
            newReactions[reactionIndex].userIds.push(user.id);
          }
        } else {
          newReactions.push({ emoji, userIds: [user.id] });
        }

        return { ...c, reactions: newReactions };
      }),
    );
  };

  // Activities
  const getTaskActivities = (taskId: string) =>
    activities
      .filter((a) => a.taskId === taskId)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );

  const addActivity = (taskId: string, type: ActivityType, metadata?: any) => {
    if (!user) return;
    const newActivity: Activity = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      actorId: user.id,
      taskId,
      metadata,
      createdAt: new Date().toISOString(),
    };
    setActivities((prev) => [newActivity, ...prev]);
  };

  // Attachments
  const getTaskAttachments = (taskId: string) =>
    attachments.filter((a) => a.taskId === taskId);

  const addAttachment = (taskId: string, file: File) => {
    if (!user) return;
    const newAttachment: Attachment = {
      id: Math.random().toString(36).substr(2, 9),
      taskId,
      uploaderId: user.id,
      filename: file.name,
      url: URL.createObjectURL(file), // Mock URL
      size: file.size,
      mimeType: file.type,
      createdAt: new Date().toISOString(),
    };
    setAttachments((prev) => [...prev, newAttachment]);
    addActivity(taskId, "ATTACHMENT_ADDED", { filename: file.name });
  };

  const deleteAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  };

  // Notifications
  const unreadCount = notifications.filter(
    (n) => !n.isRead && !n.isArchived,
  ).length;

  const markAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
    );
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  return (
    <CollaborationContext.Provider
      value={{
        comments,
        activities,
        attachments,
        notifications,
        getTaskComments,
        addComment,
        updateComment,
        deleteComment,
        toggleReaction,
        getTaskActivities,
        addActivity,
        getTaskAttachments,
        addAttachment,
        deleteAttachment,
        unreadCount,
        markAsRead,
        markAllAsRead,
      }}
    >
      {children}
    </CollaborationContext.Provider>
  );
}

export function useCollaboration() {
  const context = useContext(CollaborationContext);
  if (context === undefined) {
    throw new Error(
      "useCollaboration must be used within a CollaborationProvider",
    );
  }
  return context;
}
