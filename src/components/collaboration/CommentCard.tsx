import React, { useState } from "react";
import { Comment } from "../../types";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Button } from "../ui/button";
import { formatDistanceToNow } from "date-fns";
import { MoreHorizontal, Smile, Reply, Pencil, Trash2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { useAuth } from "../../contexts/AuthContext";
import { useCollaboration } from "../../contexts/CollaborationContext";
import { cn } from "../../lib/utils";
import { CommentComposer } from "./CommentComposer";

interface CommentCardProps {
  key?: string;
  comment: Comment;
  isReply?: boolean;
}

export function CommentCard({ comment, isReply = false }: CommentCardProps) {
  const { user } = useAuth();
  const { deleteComment, toggleReaction } = useCollaboration();
  const [isEditing, setIsEditing] = useState(false);
  const [isReplying, setIsReplying] = useState(false);

  const isAuthor = user?.id === comment.authorId;
  const timeAgo = formatDistanceToNow(new Date(comment.createdAt), {
    addSuffix: true,
  });

  // For this mock, we'll pretend all comments are by the current user
  // or a system user for display purposes.

  return (
    <div
      className={cn(
        "group animate-in fade-in duration-300",
        isReply ? "ml-11 mt-3" : "mt-6",
      )}
    >
      <div className="flex gap-3 items-start">
        <Avatar
          className={cn(
            "shrink-0",
            isReply ? "w-6 h-6 mt-1" : "w-8 h-8 mt-0.5",
          )}
        >
          <AvatarFallback className="bg-primary-100 text-primary-700 text-xs font-semibold">
            {comment.authorId.substring(0, 2).toUpperCase() || "U"}
          </AvatarFallback>
        </Avatar>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-gray-900">
                User {comment.authorId.substring(0, 4)}
              </span>
              <span className="text-xs text-gray-400">{timeAgo}</span>
              {comment.isEdited && (
                <span className="text-[10px] text-gray-400 font-medium">
                  (edited)
                </span>
              )}
            </div>

            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 text-gray-400 hover:text-gray-700 rounded"
                onClick={() => toggleReaction(comment.id, "👍")}
              >
                <Smile className="w-3.5 h-3.5" />
              </Button>
              {!isReply && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 text-gray-400 hover:text-gray-700 rounded"
                  onClick={() => setIsReplying(!isReplying)}
                >
                  <Reply className="w-3.5 h-3.5" />
                </Button>
              )}
              {isAuthor && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-gray-400 hover:text-gray-700 rounded"
                    >
                      <MoreHorizontal className="w-3.5 h-3.5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-40">
                    <DropdownMenuItem onClick={() => setIsEditing(true)}>
                      <Pencil className="w-4 h-4 mr-2" /> Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="text-danger focus:text-danger focus:bg-red-50"
                      onClick={() => deleteComment(comment.id)}
                    >
                      <Trash2 className="w-4 h-4 mr-2" /> Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </div>

          <div className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
            {comment.content}
          </div>

          {comment.reactions.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {comment.reactions.map((reaction) => {
                const hasReacted = user && reaction.userIds.includes(user.id);
                return (
                  <button
                    key={reaction.emoji}
                    onClick={() => toggleReaction(comment.id, reaction.emoji)}
                    className={cn(
                      "flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium border transition-colors",
                      hasReacted
                        ? "bg-primary-50 border-primary-200 text-primary-700"
                        : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100",
                    )}
                  >
                    <span>{reaction.emoji}</span>
                    <span>{reaction.userIds.length}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {isReplying && (
        <div className="mt-4 ml-11">
          <CommentComposer
            autoFocus
            placeholder="Reply to comment..."
            onSubmit={(content) => {
              // Add reply logic here or handle it in parent
              setIsReplying(false);
            }}
          />
        </div>
      )}
    </div>
  );
}
