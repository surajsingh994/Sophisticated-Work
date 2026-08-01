import React from "react";
import { useCollaboration } from "../../contexts/CollaborationContext";
import { CommentCard } from "./CommentCard";
import { CommentComposer } from "./CommentComposer";
import { MessageSquare } from "lucide-react";

interface CommentThreadProps {
  taskId: string;
}

export function CommentThread({ taskId }: CommentThreadProps) {
  const { getTaskComments, addComment } = useCollaboration();
  const comments = getTaskComments(taskId);

  const rootComments = comments.filter((c) => !c.parentId);

  const handleSubmit = (content: string, mentions: string[]) => {
    addComment(taskId, content, undefined, mentions);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto pr-2 pb-6 space-y-6">
        {rootComments.length === 0 ? (
          <div className="py-8 flex flex-col items-center justify-center text-center">
            <div className="w-12 h-12 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center mb-3">
              <MessageSquare className="w-5 h-5 text-gray-400" />
            </div>
            <h4 className="text-sm font-medium text-gray-900 dark:text-gray-50 mb-1">
              No comments yet
            </h4>
            <p className="text-xs text-gray-500 max-w-[200px]">
              Start the conversation, mention your team, or leave a note.
            </p>
          </div>
        ) : (
          rootComments.map((comment) => {
            const replies = comments.filter((c) => c.parentId === comment.id);
            return (
              <div key={comment.id}>
                <CommentCard comment={comment} />
                {replies.map((reply) => (
                  <CommentCard key={reply.id} comment={reply} isReply />
                ))}
              </div>
            );
          })
        )}
      </div>

      <div className="pt-4 border-t border-gray-100 bg-white dark:bg-gray-900">
        <CommentComposer onSubmit={handleSubmit} />
      </div>
    </div>
  );
}
