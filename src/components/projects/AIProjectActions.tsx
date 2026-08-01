import React, { useState } from "react";
import { Sparkles, Loader2 } from "lucide-react";
import { Button } from "../../components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuLabel, DropdownMenuSeparator } from "../../components/ui/dropdown-menu";
import type { Project } from "../../types";
import { AIService } from "../../lib/aiClient";
import { toast } from "sonner";
import { useTasks } from "../../contexts/TaskContext";

interface AIProjectActionsProps {
  project: Project;
}

export function AIProjectActions({ project }: AIProjectActionsProps) {
  const [loading, setLoading] = useState(false);
  const { getProjectTasks } = useTasks();
  const tasks = getProjectTasks(project.id);

  const handleAIAction = async (action: string) => {
    setLoading(true);
    try {
      let result = "";
      if (action === "generate-plan") {
        result = await AIService.projectPlan(project);
      } else if (action === "summarize-progress") {
        result = await AIService.summarize("project-progress", { project, tasks });
      } else if (action === "detect-blockers") {
        result = await AIService.report("project-blockers", { project, tasks });
      } else if (action === "generate-milestones") {
         result = await AIService.projectPlan({...project, description: project.description + " Focus specifically on generating milestones."});
      } else {
         result = await AIService.report(action, { project, tasks });
      }
      
      toast.success("AI Action Complete", { description: result, duration: 10000 });
    } catch (err: any) {
      toast.error("AI Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="gap-2 text-primary-600 bg-primary-50 border-primary-200 hover:bg-primary-100 hover:text-primary-700 transition-colors">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          Ask AI
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Project Assistant</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => handleAIAction("generate-plan")} disabled={loading}>
          Generate Project Plan
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleAIAction("generate-milestones")} disabled={loading}>
          Generate Milestones
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleAIAction("summarize-progress")} disabled={loading}>
          Summarize Progress
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleAIAction("detect-blockers")} disabled={loading}>
          Detect Blockers
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleAIAction("project-health")} disabled={loading}>
          Estimate Risks
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleAIAction("weekly-status")} disabled={loading}>
          Generate Weekly Status
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
