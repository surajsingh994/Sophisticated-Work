import React, { useState } from "react";
import { Sparkles, Loader2, Brain } from "lucide-react";
import { Button } from "../../components/ui/button";
import { AIService } from "../../lib/aiClient";
import ReactMarkdown from "react-markdown";
import type { Task } from "../../types";

interface AIWorkloadInsightsProps {
  tasks: Task[];
}

export function AIWorkloadInsights({ tasks }: AIWorkloadInsightsProps) {
  const [insights, setInsights] = useState<{ insights: string[], recommendations: string[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const analyzeWorkload = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await AIService.workload({ tasks });
      setInsights(result);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!insights && !loading && !error) {
    return (
      <Button variant="outline" className="w-full justify-start gap-2 text-primary-600 border-primary-200 bg-primary-50 hover:bg-primary-100" onClick={analyzeWorkload}>
        <Brain className="w-4 h-4" />
        Analyze Workload & Prioritize
      </Button>
    );
  }

  return (
    <div className="bg-gradient-to-r from-primary-50 to-indigo-50 border border-primary-100 rounded-xl p-6">
      <div className="flex items-center gap-2 font-bold text-primary-900 mb-4">
        <Sparkles className="w-5 h-5 text-primary-500" />
        AI Workload Insights
      </div>
      
      {loading ? (
        <div className="flex items-center gap-2 text-primary-600">
          <Loader2 className="w-4 h-4 animate-spin" />
          Analyzing your workload...
        </div>
      ) : error ? (
        <div className="text-red-500">{error}</div>
      ) : insights ? (
        <div className="space-y-4 text-sm">
          <div>
            <h4 className="font-semibold text-primary-800 mb-2">Key Insights</h4>
            <ul className="list-disc pl-5 space-y-1 text-primary-700">
               {insights.insights?.map((i, idx) => <li key={idx}>{i}</li>)}
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-emerald-800 mb-2">Recommendations</h4>
            <ul className="list-disc pl-5 space-y-1 text-emerald-700">
               {insights.recommendations?.map((r, idx) => <li key={idx}>{r}</li>)}
            </ul>
          </div>
        </div>
      ) : null}
    </div>
  );
}
