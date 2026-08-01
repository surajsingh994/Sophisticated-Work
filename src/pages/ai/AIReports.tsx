import React, { useState } from "react";
import { Sparkles, FileText, Download, Loader2 } from "lucide-react";
import { Button } from "../../components/ui/button";
import { AIService } from "../../lib/aiClient";
import ReactMarkdown from "react-markdown";
import { useTasks } from "../../contexts/TaskContext";
import { useProjects } from "../../contexts/ProjectContext";

export function AIReports() {
  const [report, setReport] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const { tasks } = useTasks();
  const { projects } = useProjects();

  const generateReport = async (type: string) => {
    setLoading(true);
    setError(null);
    try {
      const result = await AIService.report(type, { tasks, projects });
      setReport(result);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-50 flex items-center gap-2">
          <FileText className="w-6 h-6 text-primary-500" />
          AI Reports
        </h2>
        {report && (
          <Button variant="outline" className="gap-2">
            <Download className="w-4 h-4" /> Export Report
          </Button>
        )}
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          "Daily Summary",
          "Weekly Summary",
          "Executive Report",
          "Team Productivity"
        ].map(type => (
          <div key={type} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-4 shadow-sm flex flex-col justify-between h-32 hover:border-primary-300 transition-colors cursor-pointer" onClick={() => generateReport(type)}>
            <div className="font-semibold text-gray-900 dark:text-gray-50">{type}</div>
            <div className="text-right">
              <Button size="sm" variant="ghost" className="text-primary-600">Generate</Button>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm min-h-[400px] p-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-full py-20 text-gray-500">
             <Loader2 className="w-8 h-8 animate-spin mb-4 text-primary-500" />
             <p>Generating comprehensive report...</p>
          </div>
        ) : error ? (
          <div className="text-red-500 p-4 bg-red-50 rounded-lg">{error}</div>
        ) : report ? (
          <div className="prose prose-primary max-w-none">
            <ReactMarkdown>{report}</ReactMarkdown>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full py-20 text-gray-400">
            <Sparkles className="w-12 h-12 mb-4 text-gray-300" />
            <p>Select a report type above to generate an AI-powered summary.</p>
          </div>
        )}
      </div>
    </div>
  );
}
