import React, { useState } from "react";
import { Sparkles, Loader2 } from "lucide-react";
import { Button } from "../ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../ui/dropdown-menu";
import type { Task } from "../../types";
import { AIService } from "../../lib/aiClient";
import { useTasks } from "../../contexts/TaskContext";
import { toast } from "sonner";
import { useCollaboration } from "../../contexts/CollaborationContext";

interface AITaskActionsProps {
  task: Task;
}

export function AITaskActions({ task }: AITaskActionsProps) {
  const [loading, setLoading] = useState(false);
  const { updateTask } = useTasks();
  const { getTaskComments } = useCollaboration();

  const comments = getTaskComments(task.id);

  const handleAIAction = async (action: string) => {
    setLoading(true);
    try {
      const result = await AIService.taskSuggest(action, task, comments);
      
      switch (action) {
        case "generate-description":
        case "rewrite-description":
        case "improve-writing":
          updateTask(task.id, { description: result });
          toast.success("Description updated by AI");
          break;
        case "summarize-comments":
          // Maybe append the summary as a comment or alert it?
          toast.success("Comments Summarized", { description: result, duration: 8000 });
          break;
        case "break-into-subtasks":
          // Need to create subtasks, but we might just append to description for now or create them if we have access to context
          // let's just append them to description
          try {
            const subtasks = JSON.parse(result);
            if (Array.isArray(subtasks)) {
               const newDesc = (task.description || "") + "\n\nAI Suggested Subtasks:\n" + subtasks.map(s => "- " + s).join("\n");
               updateTask(task.id, { description: newDesc });
               toast.success("Subtasks added to description");
            }
          } catch(e) {
            updateTask(task.id, { description: (task.description || "") + "\n\n" + result });
          }
          break;
        case "estimate-effort":
          toast.success("AI Effort Estimate", { description: result });
          break;
        default:
          toast.success("AI Action Complete", { description: result });
      }
    } catch (err: any) {
      toast.error("AI Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2 text-primary-600 bg-primary-50 border-primary-200 hover:bg-primary-100 hover:text-primary-700 transition-colors h-7 text-xs px-2">
          {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
          Ask AI
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem onClick={() => handleAIAction("generate-description")} disabled={loading}>
          Generate Description
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleAIAction("rewrite-description")} disabled={loading || !task.description}>
          Rewrite Description
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleAIAction("improve-writing")} disabled={loading || !task.description}>
          Improve Writing
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleAIAction("summarize-comments")} disabled={loading || comments.length === 0}>
          Summarize Comments
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleAIAction("break-into-subtasks")} disabled={loading}>
          Break into Subtasks
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleAIAction("estimate-effort")} disabled={loading}>
          Estimate Effort
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
