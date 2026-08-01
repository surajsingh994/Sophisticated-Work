import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "./ui/dialog";
import { Sparkles, Loader2 } from "lucide-react";
import { AIService } from "../lib/aiClient";
import ReactMarkdown from "react-markdown";
import { useTasks } from "../contexts/TaskContext";
import { useProjects } from "../contexts/ProjectContext";

interface AISearchResultsModalProps {
  isOpen: boolean;
  onClose: () => void;
  query: string;
}

export function AISearchResultsModal({ isOpen, onClose, query }: AISearchResultsModalProps) {
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { tasks } = useTasks();
  const { projects } = useProjects();

  useEffect(() => {
    if (isOpen && query) {
      const search = async () => {
        setLoading(true);
        setError(null);
        try {
          const res = await AIService.search(query, { tasks, projects });
          setResult(res);
        } catch (err: any) {
          setError(err.message);
        } finally {
          setLoading(false);
        }
      };
      search();
    }
  }, [isOpen, query]);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary-500" />
            AI Search Results
          </DialogTitle>
          <DialogDescription>
            Results for "{query}"
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-8 text-gray-500">
               <Loader2 className="w-8 h-8 animate-spin mb-4 text-primary-500" />
               <p>Searching workspace data...</p>
            </div>
          ) : error ? (
            <div className="text-red-500 p-4 bg-red-50 rounded-lg">{error}</div>
          ) : result ? (
             typeof result === 'string' ? (
                <div className="prose prose-sm max-w-none prose-primary">
                  <ReactMarkdown>{result}</ReactMarkdown>
                </div>
             ) : (
                <div className="space-y-4">
                  {Object.entries(result).map(([key, value]) => (
                    <div key={key} className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-100">
                      <h4 className="font-semibold text-gray-900 dark:text-gray-50 mb-2 capitalize">{key.replace(/_/g, ' ')}</h4>
                      {typeof value === 'string' ? (
                        <div className="prose prose-sm max-w-none text-gray-700 dark:text-gray-300">
                           <ReactMarkdown>{value}</ReactMarkdown>
                        </div>
                      ) : (
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                           {Array.isArray(value) ? (
                             <ul className="list-disc pl-5 space-y-1">
                               {value.map((item, i) => (
                                 <li key={i}>{typeof item === 'object' ? item.title || item.name || 'Item' : String(item)}</li>
                               ))}
                             </ul>
                           ) : (
                             <p>Data found</p>
                           )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
             )
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
