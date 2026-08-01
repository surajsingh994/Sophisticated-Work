import React, { useState, useEffect } from "react";
import { Sparkles, Loader2, RefreshCw, AlertTriangle, ArrowRight } from "lucide-react";
import { Button } from "../../components/ui/button";
import { AIService } from "../../lib/aiClient";
import ReactMarkdown from "react-markdown";
import { useTasks } from "../../contexts/TaskContext";
import { formatDistanceToNow } from "date-fns";


export function AIDailyBrief() {
  const [brief, setBrief] = useState<string | null>(() => {
    return localStorage.getItem("ai_daily_brief_cache");
  });
  const [lastUpdated, setLastUpdated] = useState<number | null>(() => {
    const cachedTime = localStorage.getItem("ai_daily_brief_time");
    return cachedTime ? parseInt(cachedTime, 10) : null;
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<boolean>(false);
  

  const { tasks } = useTasks();

  const generateBrief = async () => {
    setLoading(true);
    setError(false);
    try {
      const result = await AIService.report("Compact Executive Daily Brief (max 2 short bullet points, very concise, no markdown headings)", { tasks });
      setBrief(result);
      const now = Date.now();
      setLastUpdated(now);
      localStorage.setItem("ai_daily_brief_cache", result);
      localStorage.setItem("ai_daily_brief_time", now.toString());
    } catch (err: any) {
      console.warn("AI generation failed, using fallback/cache if available");
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const oneHour = 60 * 60 * 1000;
    if (!brief || !lastUpdated || Date.now() - lastUpdated > oneHour) {
      generateBrief();
    }
  }, []);

  return (
    <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl p-5 border border-indigo-100 shadow-sm relative overflow-hidden flex flex-col min-h-[120px] max-h-[160px]">
      <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
         <Sparkles className="w-32 h-32 text-indigo-500" />
      </div>
      
      <div className="flex items-center justify-between mb-3 relative z-10 shrink-0">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-bold text-indigo-900 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-500" />
            AI Daily Brief
          </h2>
          {lastUpdated && !loading && (
            <span className="text-[10px] text-indigo-400 font-medium bg-white dark:bg-gray-900/50 px-1.5 py-0.5 rounded">
              Updated {formatDistanceToNow(lastUpdated, { addSuffix: true })}
            </span>
          )}
        </div>
        <Button variant="ghost" size="sm" onClick={generateBrief} disabled={loading} className="text-indigo-600 hover:bg-indigo-100 h-6 px-2 text-[10px]">
          <RefreshCw className={`w-3 h-3 mr-1 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      <div className="relative z-10 text-sm text-indigo-800 flex-1 overflow-y-auto custom-scrollbar">
        {loading && !brief ? (
          <div className="space-y-2 animate-pulse pt-1">
            <div className="h-2.5 bg-indigo-200/60 rounded w-3/4"></div>
            <div className="h-2.5 bg-indigo-200/60 rounded w-full"></div>
            <div className="h-2.5 bg-indigo-200/60 rounded w-5/6"></div>
          </div>
        ) : error && !brief ? (
          <div className="flex flex-col gap-2">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-amber-900 text-xs">AI Daily Brief is temporarily unavailable.</p>
                <p className="text-amber-700/80 text-[11px] mt-0.5">Your workspace continues to function normally.</p>
              </div>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <Button size="sm" variant="outline" className="h-6 text-[10px] border-amber-200 text-amber-700 hover:bg-amber-50 px-2" onClick={generateBrief}>
                Retry
              </Button>
              <Button size="sm" className="h-6 text-[10px] bg-indigo-600 hover:bg-indigo-700 text-white px-2" onClick={() => window.location.href = "/ai"}>
                Open AI Workspace <ArrowRight className="w-3 h-3 ml-1" />
              </Button>
            </div>
          </div>
        ) : brief ? (
          <div className="prose prose-sm prose-indigo max-w-none text-xs leading-relaxed line-clamp-3">
            <ReactMarkdown>{brief}</ReactMarkdown>
          </div>
        ) : null}
      </div>
    </div>
  );
}
