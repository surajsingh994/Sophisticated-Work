import React, { useState, useEffect } from 'react';
import { Sparkles, Clock, CheckSquare, Users, FileText, Activity } from 'lucide-react';
import { Button } from '../ui/button';

interface InsightData {
  summary: string;
  readingTime: string;
  keyDecisions: string[];
  peopleMentioned: string[];
  tasksIdentified: string[];
}

export function DocumentInsights({ 
  content, 
  title, 
  onClose,
  onCreateTask 
}: { 
  content: string; 
  title: string; 
  onClose: () => void;
  onCreateTask: (taskName: string) => void;
}) {
  const [insights, setInsights] = useState<InsightData | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchInsights = async () => {
      setIsLoading(true);
      try {
        const res = await fetch('/api/ai/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: `Analyze this document and provide a JSON object exactly matching this format, with no markdown block formatting: {"summary": "Brief summary", "readingTime": "X min read", "keyDecisions": ["Decision 1"], "peopleMentioned": ["Person 1"], "tasksIdentified": ["Task 1"]}. The document title is "${title}" and content is: ${content.substring(0, 30000)}`
          })
        });
        const data = await res.json();
        
        try {
          if (!res.ok) {
            console.error("AI API Error:", data);
            return;
          }
          if (!data.text) {
             console.error("No text returned from AI");
             return;
          }
          const parsed = JSON.parse(data.text.replace(/\s*```json\s*/g, '').replace(/\s*```\s*/g, ''));
          setInsights(parsed);
        } catch (e) {
          console.error("Failed to parse insights", e);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    };
    if (content) {
      fetchInsights();
    }
  }, [content, title]);

  return (
    <div className="w-80 border-l border-gray-200 dark:border-gray-800 bg-white dark:bg-[#111111] overflow-y-auto flex flex-col shrink-0">
      <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between sticky top-0 bg-white/80 dark:bg-[#111111]/80 backdrop-blur-sm z-10">
        <h3 className="font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-primary-600" />
          Document Insights
        </h3>
        <Button variant="ghost" size="sm" onClick={onClose} className="h-8 text-gray-500">Close</Button>
      </div>

      <div className="p-4 space-y-6">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-12 text-gray-400 space-y-4">
            <Sparkles className="w-8 h-8 animate-pulse text-primary-300" />
            <p className="text-sm">Analyzing document...</p>
          </div>
        ) : insights ? (
          <>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                <FileText className="w-4 h-4 text-blue-500" /> Summary
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800/50 p-3 rounded-lg border border-gray-100 dark:border-gray-800">
                {insights.summary}
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                <Clock className="w-4 h-4 text-green-500" /> Reading Time
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">{insights.readingTime}</p>
            </div>

            {insights.keyDecisions?.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                  <Activity className="w-4 h-4 text-purple-500" /> Key Decisions
                </div>
                <ul className="list-disc pl-4 space-y-1">
                  {insights.keyDecisions.map((d, i) => (
                    <li key={i} className="text-sm text-gray-600 dark:text-gray-400">{d}</li>
                  ))}
                </ul>
              </div>
            )}

            {insights.peopleMentioned?.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                  <Users className="w-4 h-4 text-orange-500" /> People Mentioned
                </div>
                <div className="flex flex-wrap gap-2">
                  {insights.peopleMentioned.map((p, i) => (
                    <span key={i} className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-orange-50 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400 border border-orange-100 dark:border-orange-800/30">
                      {p}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {insights.tasksIdentified?.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                  <CheckSquare className="w-4 h-4 text-primary-500" /> Action Items Identified
                </div>
                <div className="space-y-2">
                  {insights.tasksIdentified.map((t, i) => (
                    <div key={i} className="flex flex-col gap-2 p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm">
                      <p className="text-sm text-gray-800 dark:text-gray-200">{t}</p>
                      <Button size="sm" variant="outline" className="w-full text-xs h-7" onClick={() => onCreateTask(t)}>
                        Create Task
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
           <p className="text-sm text-gray-500 text-center py-8">No insights available.</p>
        )}
      </div>
    </div>
  );
}
