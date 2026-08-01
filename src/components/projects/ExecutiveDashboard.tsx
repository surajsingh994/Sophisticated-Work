import React, { useState, useEffect } from 'react';
import { ShieldAlert, TrendingUp, CheckCircle, Clock, Sparkles, Activity } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';
import { Project } from '../../types';

interface ExecutiveDashboardProps {
  project: Project;
}

export function ExecutiveDashboard({ project }: ExecutiveDashboardProps) {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchDashboard = async () => {
      setIsLoading(true);
      try {
        const res = await fetch('/api/ai/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: `Analyze project "${project.name}" and provide an Executive Dashboard JSON object. Format exactly like: {"healthScore": 85, "healthStatus": "Good", "risks": ["Risk 1"], "decisions": ["Decision 1"], "deadlines": ["Deadline 1"]}. Do not use markdown blocks.`,
            context: `Project: ${project.name}\nStatus: ${project.status}`
          })
        });
        const resData = await res.json();
        
        try {
          if (!res.ok) {
            console.error("AI API Error:", resData);
            return;
          }
          if (!resData.text) {
             console.error("No text returned from AI");
             return;
          }
          const parsed = JSON.parse(resData.text.replace(/\s*```json\s*/g, '').replace(/\s*```\s*/g, ''));
          setData(parsed);
        } catch (e) {
          console.error("Failed to parse dashboard", e);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    };
    if (project?.id) {
      fetchDashboard();
    }
  }, [project?.id]);

  if (isLoading) {
    return (
      <Card className="border-primary-100 dark:border-primary-900/30 bg-primary-50/30 dark:bg-primary-900/10">
        <CardContent className="p-6 flex items-center justify-center space-x-2 text-primary-600">
           <Sparkles className="w-5 h-5 animate-pulse" />
           <span className="text-sm font-medium">Generating Executive AI Dashboard...</span>
        </CardContent>
      </Card>
    );
  }

  if (!data) return null;

  return (
    <Card className="border-primary-100 dark:border-primary-900/30 bg-gradient-to-br from-white to-primary-50/30 dark:from-gray-900 dark:to-primary-900/10">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2 text-gray-900 dark:text-gray-100">
          <Sparkles className="w-5 h-5 text-primary-500" />
          AI Executive Dashboard
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="col-span-1 border-r border-gray-100 dark:border-gray-800 pr-6 flex flex-col justify-center">
            <div className="flex items-center gap-2 mb-2 text-sm font-medium text-gray-500">
              <Activity className="w-4 h-4" /> AI Health Score
            </div>
            <div className="flex items-baseline gap-2">
              <span className={`text-4xl font-bold ${data.healthScore >= 80 ? 'text-green-600' : data.healthScore >= 60 ? 'text-orange-500' : 'text-red-600'}`}>
                {data.healthScore}
              </span>
              <span className="text-sm font-medium text-gray-500">/ 100</span>
            </div>
            <p className="text-sm mt-1 text-gray-600 dark:text-gray-400">{data.healthStatus}</p>
          </div>
          
          <div className="col-span-1 space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
              <ShieldAlert className="w-4 h-4 text-red-500" /> Top Risks
            </div>
            <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
              {data.risks?.map((r: string, i: number) => <li key={i} className="flex items-start gap-2"><span className="text-red-400 mt-0.5">•</span> <span>{r}</span></li>)}
            </ul>
          </div>
          
          <div className="col-span-1 space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
              <CheckCircle className="w-4 h-4 text-green-500" /> Recent Decisions
            </div>
            <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
              {data.decisions?.map((d: string, i: number) => <li key={i} className="flex items-start gap-2"><span className="text-green-400 mt-0.5">•</span> <span>{d}</span></li>)}
            </ul>
          </div>
          
          <div className="col-span-1 space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
              <Clock className="w-4 h-4 text-orange-500" /> Deadlines
            </div>
            <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
              {data.deadlines?.map((d: string, i: number) => <li key={i} className="flex items-start gap-2"><span className="text-orange-400 mt-0.5">•</span> <span>{d}</span></li>)}
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
