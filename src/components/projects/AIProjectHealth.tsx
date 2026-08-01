import React, { useState } from "react";
import { Sparkles, Loader2, Activity } from "lucide-react";
import { Button } from "../../components/ui/button";
import { AIService } from "../../lib/aiClient";
import ReactMarkdown from "react-markdown";
import type { Project, Task } from "../../types";
import { useTasks } from "../../contexts/TaskContext";

interface AIProjectHealthProps {
  project: Project;
}

export function AIProjectHealth({ project }: AIProjectHealthProps) {
  const [healthReport, setHealthReport] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { getProjectTasks } = useTasks();
  const tasks = getProjectTasks(project.id);

  const generateHealth = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await AIService.report("Project Health", { project, tasks });
      setHealthReport(result);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gradient-to-br from-primary-50 to-teal-50 rounded-xl p-6 border border-primary-100 shadow-sm mt-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-primary-900 flex items-center gap-2">
          <Activity className="w-5 h-5 text-primary-500" />
          AI Project Health
        </h2>
        {!healthReport && !loading && (
          <Button variant="outline" size="sm" onClick={generateHealth} className="text-primary-700 border-primary-200 bg-white dark:bg-gray-900 hover:bg-primary-50">
            <Sparkles className="w-4 h-4 mr-2" /> Evaluate Health
          </Button>
        )}
      </div>

      <div className="text-sm text-primary-800">
        {loading ? (
          <div className="flex items-center gap-2 py-4">
             <Loader2 className="w-5 h-5 animate-spin text-primary-500" />
             <span>Evaluating project health and forecasting...</span>
          </div>
        ) : error ? (
          <div className="text-red-500 py-4">{error}</div>
        ) : healthReport ? (
          <div className="prose prose-sm prose-primary max-w-none">
            <ReactMarkdown>{healthReport}</ReactMarkdown>
          </div>
        ) : (
          <p className="text-primary-700/70">Click evaluate to generate a deep analysis of schedule status, risks, and blockers.</p>
        )}
      </div>
    </div>
  );
}
