import React, { useState, useEffect, useRef } from "react";
import { Project } from "../../types";
import { 
  Bot, AlertTriangle, CheckCircle2, Clock, Users, Target, Activity, Zap, 
  Send, BarChart3, LineChart, Calendar, FileText, ArrowRight, XCircle, HeartPulse, Sparkles
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { db } from "../../lib/firebase";
import { collection, query, where, getDocs, orderBy, onSnapshot } from "firebase/firestore";
import { Button } from "../../components/ui/button";

export function ProjectCopilot({ project }: { project: Project }) {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showBriefModal, setShowBriefModal] = useState(false);
  const [briefContent, setBriefContent] = useState("");
  const [briefLoading, setBriefLoading] = useState(false);
  const [healthScore, setHealthScore] = useState(0);
  const [healthLevel, setHealthLevel] = useState("Calculating...");
  
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<any[]>([
    { role: "assistant", content: "Hello! I am your Project Copilot. I'm monitoring this project 24/7. What would you like to know?" }
  ]);
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  
  // Insights
  const [executiveSummary, setExecutiveSummary] = useState("");
  const [blockers, setBlockers] = useState<string[]>([]);
  const [risks, setRisks] = useState<string[]>([]);
  const [recommendations, setRecommendations] = useState<string[]>([]);
  const [forecast, setForecast] = useState("");

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  useEffect(() => {
    if (!project) return;
    
    // Fetch project tasks to analyze
    const q = query(
      collection(db, "tasks"),
      where("projectId", "==", project.id)
    );
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setTasks(data);
      analyzeProjectState(data);
      setLoading(false);
    });
    
    return () => unsubscribe();
  }, [project]);

  const analyzeProjectState = (tasksData: any[]) => {
    // Basic heuristics for health score
    const totalTasks = tasksData.length;
    const completedTasks = tasksData.filter(t => t.status === "DONE" || t.status === "COMPLETED").length;
    const overdueTasks = tasksData.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== "DONE" && t.status !== "COMPLETED").length;
    const blockedTasks = tasksData.filter(t => t.isBlocked).length;
    
    let score = 100;
    if (totalTasks > 0) {
      score -= (overdueTasks / totalTasks) * 40;
      score -= (blockedTasks / totalTasks) * 30;
      if (completedTasks / totalTasks > 0.8) score += 5; // Bonus for high completion
    }
    
    score = Math.max(0, Math.min(100, Math.round(score)));
    setHealthScore(score);
    
    if (score >= 90) setHealthLevel("Excellent");
    else if (score >= 75) setHealthLevel("Healthy");
    else if (score >= 50) setHealthLevel("Needs Attention");
    else if (score >= 30) setHealthLevel("At Risk");
    else setHealthLevel("Critical");

    // Mock AI Analysis (in real app, send to Gemini API)
    setExecutiveSummary(`Project "${project.name}" is currently ${score >= 75 ? "progressing well" : "facing some challenges"}. With ${completedTasks} completed tasks out of ${totalTasks}, the team is active, but there are ${overdueTasks} overdue items and ${blockedTasks} blocked tasks that require attention.`);
    
    setBlockers(blockedTasks > 0 ? ["Several tasks are currently blocked", "Missing design approvals for Phase 2"] : ["No major blockers detected"]);
    setRisks(overdueTasks > 0 ? ["Timeline Risk: Overdue tasks may delay the next milestone", "Resource Risk: Frontend team appears overloaded"] : ["Scope Creep: New requirements added recently", "Dependency Risk: Awaiting external vendor integration"]);
    setRecommendations(["Schedule a quick sync to clear blocked tasks", "Extend deadline for Task XYZ", "Reassign 2 tasks from Alice to Bob to balance workload"]);
    setForecast("Likely Finish Date: Next Friday. Delay Probability: 15%.");
  };

  
  const handleGenerateBrief = async () => {
    setShowBriefModal(true);
    setBriefLoading(true);
    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: "Generate a smart daily brief for this project. Include key accomplishments, overdue items, blockers, and priorities for today.",
          context: `Project "${project.name}". Health Score: ${healthScore}/100. Total Tasks: ${tasks.length}. ${blockers.length} blockers.`
        })
      });
      const data = await response.json();
      setBriefContent(data.text);
    } catch (err) {
      setBriefContent("Failed to generate brief.");
    } finally {
      setBriefLoading(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    
    const userMessage = chatInput;
    setChatMessages(prev => [...prev, { role: "user", content: userMessage }]);
    setChatInput("");
    setChatLoading(true);
    
    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMessage,
          context: `You are the AI Project Copilot for the project "${project.name}". Health Score: ${healthScore}/100. Total Tasks: ${tasks.length}. ${blockers.length} blockers. Provide concise, helpful insights.`
        })
      });
      const data = await response.json();
      setChatMessages(prev => [...prev, { role: "assistant", content: data.text }]);
    } catch (err) {
      console.error(err);
      setChatMessages(prev => [...prev, { role: "assistant", content: "Sorry, I couldn't process that request right now." }]);
    } finally {
      setChatLoading(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Loading AI Insights...</div>;

  return (
    <div className="flex flex-col lg:flex-row h-full overflow-hidden">
      {/* Main Insights Panel */}
      <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8 bg-gray-50 dark:bg-gray-900/50">
        
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Bot className="w-7 h-7 text-primary-500" />
              AI Project Copilot
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Continuous 24/7 monitoring, analysis, and recommendations.
            </p>
          </div>
          <Button variant="outline" onClick={handleGenerateBrief}>
            <FileText className="w-4 h-4 mr-2" />
            Generate Daily Brief
          </Button>
        </div>

        {/* Health & Executive Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm flex flex-col items-center justify-center text-center">
            <HeartPulse className={`w-10 h-10 mb-3 \${
              healthScore >= 75 ? 'text-primary-500' :
              healthScore >= 50 ? 'text-amber-500' : 'text-red-500'
            }`} />
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Project Health</h3>
            <div className="text-5xl font-extrabold text-gray-900 dark:text-white mb-2">{healthScore}</div>
            <div className={`px-3 py-1 rounded-full text-xs font-bold \${
              healthScore >= 75 ? 'bg-primary-100 text-primary-800 dark:bg-primary-900/40 dark:text-primary-400' :
              healthScore >= 50 ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-400' : 
              'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-400'
            }`}>
              {healthLevel}
            </div>
          </div>
          
          <div className="lg:col-span-2 bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-950/40 dark:to-blue-900/20 rounded-xl p-6 border border-indigo-100 dark:border-indigo-900 shadow-sm">
            <h3 className="text-lg font-semibold text-indigo-900 dark:text-indigo-100 flex items-center gap-2 mb-3">
              <Sparkles className="w-5 h-5 text-indigo-500" />
              Executive Summary
            </h3>
            <p className="text-indigo-800 dark:text-indigo-200 leading-relaxed text-sm md:text-base">
              {executiveSummary}
            </p>
            <div className="mt-4 flex gap-3">
              <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white">View Full Weekly Report</Button>
            </div>
          </div>
        </div>

        {/* AI Engines */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          {/* Blockers */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-5 border border-gray-200 dark:border-gray-700">
            <h3 className="font-semibold flex items-center gap-2 mb-4 text-gray-900 dark:text-white">
              <XCircle className="w-5 h-5 text-red-500" />
              Blocker Detection
            </h3>
            <ul className="space-y-3">
              {blockers.map((blocker, i) => (
                <li key={i} className="text-sm text-gray-600 dark:text-gray-300 flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-red-400 mt-1.5 shrink-0" />
                  {blocker}
                </li>
              ))}
            </ul>
          </div>

          {/* Risks */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-5 border border-gray-200 dark:border-gray-700">
            <h3 className="font-semibold flex items-center gap-2 mb-4 text-gray-900 dark:text-white">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              Risk Engine
            </h3>
            <ul className="space-y-3">
              {risks.map((risk, i) => (
                <li key={i} className="text-sm text-gray-600 dark:text-gray-300 flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                  {risk}
                </li>
              ))}
            </ul>
          </div>

          {/* Recommendations */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-5 border border-gray-200 dark:border-gray-700">
            <h3 className="font-semibold flex items-center gap-2 mb-4 text-gray-900 dark:text-white">
              <Zap className="w-5 h-5 text-blue-500" />
              Recommendations
            </h3>
            <ul className="space-y-3">
              {recommendations.map((rec, i) => (
                <li key={i} className="text-sm text-gray-600 dark:text-gray-300 flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-1.5 shrink-0" />
                  {rec}
                </li>
              ))}
            </ul>
          </div>

          {/* Forecast */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-5 border border-gray-200 dark:border-gray-700">
            <h3 className="font-semibold flex items-center gap-2 mb-4 text-gray-900 dark:text-white">
              <Target className="w-5 h-5 text-primary-500" />
              Timeline Forecast
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              {forecast}
            </p>
            <div className="mt-4 p-3 bg-primary-50 dark:bg-primary-900/20 rounded-lg border border-primary-100 dark:border-primary-800">
              <div className="text-xs font-semibold text-primary-800 dark:text-primary-400 mb-1">CRITICAL PATH</div>
              <p className="text-xs text-primary-700 dark:text-primary-300">On track. No major bottlenecks ahead.</p>
            </div>
          </div>
        </div>

        {/* Workload & Performance */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
             <div className="flex items-center justify-between mb-6">
                <h3 className="font-semibold flex items-center gap-2 text-gray-900 dark:text-white">
                  <Users className="w-5 h-5 text-indigo-500" />
                  Workload Analysis
                </h3>
             </div>
             <div className="space-y-4">
                {/* Mock Workload bars */}
                {[
                  { name: "Alice J.", load: 85, status: "Overloaded" },
                  { name: "Bob S.", load: 45, status: "Balanced" },
                  { name: "Charlie D.", load: 15, status: "Idle" }
                ].map(member => (
                  <div key={member.name}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium">{member.name}</span>
                      <span className={`text-xs font-medium \${
                        member.load > 80 ? 'text-red-500' : member.load < 30 ? 'text-amber-500' : 'text-primary-500'
                      }`}>{member.status} ({member.load}%)</span>
                    </div>
                    <div className="w-full h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full \${
                          member.load > 80 ? 'bg-red-500' : member.load < 30 ? 'bg-amber-500' : 'bg-primary-500'
                        }`}
                        style={{ width: `${member.load}%` }}
                      />
                    </div>
                  </div>
                ))}
             </div>
          </div>
          
          
        {/* Dependency Graph */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold flex items-center gap-2 text-gray-900 dark:text-white">
              <Activity className="w-5 h-5 text-indigo-500" />
              Dependency Graph
            </h3>
            <span className="text-xs px-2 py-1 bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300 rounded-full font-medium">Critical Path</span>
          </div>
          <div className="relative h-48 bg-gray-50 dark:bg-gray-900/50 rounded-lg border border-gray-100 dark:border-gray-800 overflow-hidden flex items-center justify-center">
            {/* Simple Mock Dependency Visual */}
            <svg className="w-full h-full" viewBox="0 0 400 200" preserveAspectRatio="xMidYMid meet">
              <path d="M 50 100 L 150 50" stroke="#cbd5e1" strokeWidth="2" fill="none" strokeDasharray="4" />
              <path d="M 50 100 L 150 150" stroke="#cbd5e1" strokeWidth="2" fill="none" />
              <path d="M 150 50 L 250 100" stroke="#cbd5e1" strokeWidth="2" fill="none" />
              <path d="M 150 150 L 250 100" stroke="#cbd5e1" strokeWidth="2" fill="none" />
              <path d="M 250 100 L 350 100" stroke="#818cf8" strokeWidth="3" fill="none" />
              
              <g transform="translate(50, 100)">
                <circle cx="0" cy="0" r="16" fill="#fff" stroke="#64748b" strokeWidth="2" />
                <text x="0" y="4" textAnchor="middle" fontSize="10" fill="#475569" fontWeight="bold">T1</text>
              </g>
              <g transform="translate(150, 50)">
                <circle cx="0" cy="0" r="16" fill="#fff" stroke="#64748b" strokeWidth="2" />
                <text x="0" y="4" textAnchor="middle" fontSize="10" fill="#475569" fontWeight="bold">T2</text>
              </g>
              <g transform="translate(150, 150)">
                <circle cx="0" cy="0" r="16" fill="#fff" stroke="#64748b" strokeWidth="2" />
                <text x="0" y="4" textAnchor="middle" fontSize="10" fill="#475569" fontWeight="bold">T3</text>
              </g>
              <g transform="translate(250, 100)">
                <circle cx="0" cy="0" r="16" fill="#eef2ff" stroke="#6366f1" strokeWidth="2" />
                <text x="0" y="4" textAnchor="middle" fontSize="10" fill="#4f46e5" fontWeight="bold">T4</text>
              </g>
              <g transform="translate(350, 100)">
                <circle cx="0" cy="0" r="16" fill="#fff" stroke="#64748b" strokeWidth="2" strokeDasharray="2" />
                <text x="0" y="4" textAnchor="middle" fontSize="10" fill="#475569" fontWeight="bold">T5</text>
              </g>
            </svg>
            <div className="absolute bottom-3 left-4 right-4 flex justify-between text-[10px] text-gray-500 font-medium">
              <span>Phase 1</span>
              <span>Phase 2</span>
              <span>Phase 3</span>
            </div>
          </div>
        </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
             <div className="flex items-center justify-between mb-6">
                <h3 className="font-semibold flex items-center gap-2 text-gray-900 dark:text-white">
                  <Activity className="w-5 h-5 text-indigo-500" />
                  Team Performance
                </h3>
             </div>
             <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                  <div className="text-xs text-gray-500 font-medium mb-1">Completion Rate</div>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">82%</div>
                </div>
                <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                  <div className="text-xs text-gray-500 font-medium mb-1">Avg Response</div>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">2.4h</div>
                </div>
                <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                  <div className="text-xs text-gray-500 font-medium mb-1">Overdue</div>
                  <div className="text-2xl font-bold text-red-600 dark:text-red-400">14%</div>
                </div>
                <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                  <div className="text-xs text-gray-500 font-medium mb-1">Productivity Trend</div>
                  <div className="text-2xl font-bold text-primary-600 dark:text-primary-400">↑ 8%</div>
                </div>
             </div>
          </div>
        </div>
      </div>

      
    </div>
  );
}