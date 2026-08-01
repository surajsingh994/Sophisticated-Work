import os

code = """import React, { useState, useEffect, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useProductivity } from "../../contexts/ProductivityContext";
import { useTasks } from "../../contexts/TaskContext";
import { useProjects } from "../../contexts/ProjectContext";
import { useAuth } from "../../contexts/AuthContext";
import { useWorkspace } from "../../contexts/WorkspaceContext";
import { useTaskCompletion } from "../../contexts/TaskCompletionEngine";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { 
  Play, Pause, CheckCircle2, X, Target, BarChart2, 
  Music, SkipForward, Plus, Clock, Search,
  Check, Maximize2, Sparkles, Send, ArrowUp, ArrowDown, LogOut
} from "lucide-react";
import { cn } from "../../lib/utils";

const AMBIENT_SOUNDS = [
  { id: "silence", label: "Silence" },
  { id: "rain", label: "Rain" },
  { id: "cafe", label: "Café" },
  { id: "forest", label: "Forest" },
  { id: "brown", label: "Brown Noise" },
  { id: "white", label: "White Noise" },
  { id: "ocean", label: "Ocean" },
];

export function ExecutionMode() {
  const { completeTask } = useTaskCompletion();
  const { isExecutionModeActive, toggleExecutionMode, executionTaskId } = useProductivity();
  const { tasks, updateTask, addTask } = useTasks();
  const { user } = useAuth();
  const { currentWorkspace } = useWorkspace();
  const { projects } = useProjects();
  
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  
  // Stats
  const [focusTimeToday, setFocusTimeToday] = useState(0); 
  const [tasksFinishedToday, setTasksFinishedToday] = useState(0);
  const [currentStreak, setCurrentStreak] = useState(5); 
  const [distractionCaptures, setDistractionCaptures] = useState(0);

  // Deep Focus State
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [mode, setMode] = useState<"FOCUS" | "BREAK">("FOCUS");
  const [scratchpad, setScratchpad] = useState("");
  const [ambientSound, setAmbientSound] = useState<string>("silence");
  
  // Modals & Panels
  const [showQuickCapture, setShowQuickCapture] = useState(false);
  const [quickCaptureText, setQuickCaptureText] = useState("");
  
  const [showTaskSelector, setShowTaskSelector] = useState(false);
  const [taskSearch, setTaskSearch] = useState("");
  
  const [showTimerEndModal, setShowTimerEndModal] = useState(false);
  
  const [showAIAssistant, setShowAIAssistant] = useState(false);
  const [aiQuery, setAiQuery] = useState("");
  const [aiResponse, setAiResponse] = useState("");

  const [showSoundSelector, setShowSoundSelector] = useState(false);

  // Completion Animation
  const [showCompletion, setShowCompletion] = useState(false);
  const [completedTaskData, setCompletedTaskData] = useState<{title: string, duration: number} | null>(null);
  
  // Local checklists for deep work
  const [sessionChecklist, setSessionChecklist] = useState<{id: string, text: string, done: boolean}[]>([]);
  const [newChecklistItem, setNewChecklistItem] = useState("");

  // Start from context
  useEffect(() => {
    if (executionTaskId && isExecutionModeActive) {
      setActiveTaskId(executionTaskId);
      setIsRunning(true);
      setMode("FOCUS");
    }
  }, [executionTaskId, isExecutionModeActive]);

  // Restore state
  useEffect(() => {
    const saved = localStorage.getItem("execution_mode_state");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.activeTaskId) setActiveTaskId(parsed.activeTaskId);
        if (parsed.scratchpad) setScratchpad(parsed.scratchpad);
        if (parsed.timeLeft !== undefined) setTimeLeft(parsed.timeLeft);
        if (parsed.ambientSound) setAmbientSound(parsed.ambientSound);
        if (parsed.focusTimeToday) setFocusTimeToday(parsed.focusTimeToday);
        if (parsed.tasksFinishedToday) setTasksFinishedToday(parsed.tasksFinishedToday);
        if (parsed.sessionChecklist) setSessionChecklist(parsed.sessionChecklist);
      } catch (e) {}
    }
  }, []);

  // Save state
  useEffect(() => {
    if (activeTaskId !== null || focusTimeToday > 0) {
        localStorage.setItem("execution_mode_state", JSON.stringify({
        activeTaskId,
        scratchpad,
        timeLeft,
        ambientSound,
        focusTimeToday,
        tasksFinishedToday,
        sessionChecklist
        }));
    }
  }, [activeTaskId, scratchpad, timeLeft, ambientSound, focusTimeToday, tasksFinishedToday, sessionChecklist]);

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isInput = document.activeElement?.tagName === "TEXTAREA" || document.activeElement?.tagName === "INPUT";
      
      if (e.key === "Escape" && isExecutionModeActive) {
        if (showQuickCapture) setShowQuickCapture(false);
        else if (showTaskSelector) setShowTaskSelector(false);
        else if (showTimerEndModal) setShowTimerEndModal(false);
        else if (showAIAssistant) setShowAIAssistant(false);
        else if (showSoundSelector) setShowSoundSelector(false);
        else toggleExecutionMode();
      }
      
      if ((e.metaKey || e.ctrlKey) && e.key === "k" && isExecutionModeActive) {
        e.preventDefault();
        setShowTaskSelector(true);
      }
      
      if ((e.metaKey || e.ctrlKey) && e.key === "j" && isExecutionModeActive) {
        e.preventDefault();
        setShowQuickCapture(true);
      }
      
      if (e.key === "Enter" && isExecutionModeActive && !isRunning && !showQuickCapture && !showTaskSelector && !showTimerEndModal && !showAIAssistant && !isInput) {
        e.preventDefault();
        setIsRunning(true);
      }
      
      if (e.key === " " && isExecutionModeActive && !showQuickCapture && !showTaskSelector && !showTimerEndModal && !showAIAssistant && !isInput) {
        e.preventDefault();
        setIsRunning(r => !r);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isExecutionModeActive, showQuickCapture, showTaskSelector, showTimerEndModal, showAIAssistant, showSoundSelector, isRunning, toggleExecutionMode]);

  // Timer tick
  useEffect(() => {
    let interval: any;
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
        if (mode === "FOCUS") {
          setFocusTimeToday(prev => prev + 1);
        }
      }, 1000);
    } else if (isRunning && timeLeft === 0) {
      setIsRunning(false);
      setShowTimerEndModal(true);
    }
    return () => clearInterval(interval);
  }, [isRunning, timeLeft, mode]);

  // Queries
  const currentUserId = user?.id;
  const myTasks = useMemo(() => {
    return tasks.filter(t => 
       t.workspaceId === currentWorkspace?.id && 
       (t.assigneeId === currentUserId || (t as any).assigneeIds?.includes(currentUserId)) &&
      !t.isArchived && 
       t.status !== "COMPLETED" && t.status !== "DELETED"
    );
  }, [tasks, currentWorkspace, currentUserId]);

  const sortedTasks = useMemo(() => {
    return [...myTasks].sort((a, b) => {
      if (a.dueDate && b.dueDate) return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      if (a.dueDate) return -1;
      if (b.dueDate) return 1;
      const prioWeight = { URGENT: 4, HIGH: 3, MEDIUM: 2, LOW: 1, NONE: 0 };
      return (prioWeight[b.priority as string] || 0) - (prioWeight[a.priority as string] || 0);
    });
  }, [myTasks]);

  const aiRecommendedTask = sortedTasks[0];
  const activeTask = tasks.find(t => t.id === activeTaskId) || aiRecommendedTask;
  
  // Reorderable Queue
  const [queueOrder, setQueueOrder] = useState<string[]>([]);
  
  useEffect(() => {
     // sync queueOrder with available tasks
     const availableIds = sortedTasks.filter(t => t.id !== activeTaskId).map(t => t.id);
     // append new ones, keep existing order where possible
     const newOrder = [...queueOrder.filter(id => availableIds.includes(id))];
     availableIds.forEach(id => {
         if(!newOrder.includes(id)) newOrder.push(id);
     });
     setQueueOrder(newOrder);
  }, [sortedTasks, activeTaskId]);

  const queue = queueOrder.map(id => sortedTasks.find(t => t.id === id)).filter(Boolean) as Task[];

  const startSession = async (taskId: string) => {
    setActiveTaskId(taskId);
    if (!isExecutionModeActive) toggleExecutionMode();
    setIsRunning(true);
    setMode("FOCUS");
    if(timeLeft === 0) setTimeLeft(25 * 60);
    
    const task = tasks.find(t => t.id === taskId);
    if (task && task.status === "TODO") {
      await updateTask(taskId, { status: "IN_PROGRESS" });
    }
  };

  const handleCompleteTask = (e: React.MouseEvent | null) => {
    if (activeTask) {
      if(e) completeTask(activeTask.id, e);
      else completeTask(activeTask.id, { clientX: window.innerWidth / 2, clientY: window.innerHeight / 2 } as any);
      
      setTasksFinishedToday(prev => prev + 1);
      setCompletedTaskData({
        title: activeTask.title,
        duration: (25 * 60) - timeLeft
      });
      setShowCompletion(true);
      
      setTimeout(() => {
        setShowCompletion(false);
        if (queue.length > 0) {
          setActiveTaskId(queue[0].id);
          setTimeLeft(25 * 60);
          setIsRunning(true);
          setSessionChecklist([]);
        } else {
          setActiveTaskId(null);
          setIsRunning(false);
          toggleExecutionMode();
        }
      }, 2500); // reduced to 2.5s for snappier feel
    }
  };
  
  const handleSkip = () => {
      if (queue.length > 0) {
          setActiveTaskId(queue[0].id);
          setTimeLeft(25 * 60);
          setIsRunning(true);
          setSessionChecklist([]);
      } else {
          setActiveTaskId(null);
          setIsRunning(false);
          toggleExecutionMode();
      }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const formatHours = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    if (h > 0) return `${h}h ${m}m`;
    return `${m}m`;
  };

  if (!isExecutionModeActive) return null;

  // ---------------------------------------------------------------------------
  // RENDER: DEEP EXECUTION FULLSCREEN
  // ---------------------------------------------------------------------------
  if (isExecutionModeActive && isRunning || mode === "BREAK" || activeTaskId) {
    return (
      <div className="fixed inset-0 z-50 flex overflow-hidden bg-gray-50 dark:bg-gray-900 font-sans">
        
        {/* Fullscreen Completion Animation */}
        <AnimatePresence>
          {showCompletion && completedTaskData && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-[100] flex flex-col items-center justify-center bg-emerald-500/10 backdrop-blur-sm"
            >
              <motion.div
                initial={{ scale: 0.8, y: 50, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                exit={{ scale: 1.1, opacity: 0 }}
                transition={{ type: "spring", bounce: 0.5 }}
                className="bg-white dark:bg-gray-800 rounded-3xl p-12 shadow-2xl flex flex-col items-center border border-emerald-100 dark:border-emerald-900/50"
              >
                <div className="w-24 h-24 rounded-full bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center mb-6">
                   <motion.div
                     initial={{ pathLength: 0 }}
                     animate={{ pathLength: 1 }}
                     transition={{ duration: 0.5, delay: 0.2 }}
                   >
                     <CheckCircle2 className="w-12 h-12 text-emerald-600 dark:text-emerald-400" />
                   </motion.div>
                </div>
                <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2 text-center">Great Work!</h2>
                <p className="text-emerald-700 dark:text-emerald-400 font-medium text-lg text-center mb-1">
                  "{completedTaskData.title}" completed.
                </p>
                <p className="text-gray-500 dark:text-gray-400 text-sm">Loading next task...</p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* Main Execution Area */}
        <div className="flex-1 flex flex-col relative transition-all duration-500">
            {/* Pause Overlay */}
            <AnimatePresence>
                {!isRunning && !showTimerEndModal && !showCompletion && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 z-40 bg-gray-900/40 backdrop-blur-sm flex flex-col items-center justify-center"
                    >
                        <h2 className="text-4xl font-bold text-white mb-8 drop-shadow-lg tracking-tight">Paused</h2>
                        <div className="flex gap-4">
                            <Button onClick={() => setIsRunning(true)} className="h-14 px-8 bg-white text-gray-900 hover:bg-gray-100 rounded-xl text-lg font-medium shadow-xl">
                                <Play className="w-5 h-5 mr-2" /> Resume
                            </Button>
                            <Button onClick={() => { setIsRunning(false); setActiveTaskId(null); toggleExecutionMode(); }} variant="outline" className="h-14 px-8 border-white/20 text-white hover:bg-white/10 hover:text-white rounded-xl text-lg font-medium shadow-xl bg-gray-900/50 backdrop-blur-md">
                                <LogOut className="w-5 h-5 mr-2" /> Cancel Session
                            </Button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

          {/* Top Bar */}
          <div className="flex-none p-6 flex justify-between items-start z-30">
            <div className="flex flex-col max-w-2xl">
              <span className="text-sm font-bold tracking-widest text-primary-600 dark:text-primary-400 uppercase mb-2">
                {projects.find(p => p.id === activeTask?.projectId)?.name || "Personal"}
              </span>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white leading-tight mb-4">
                {activeTask?.title || "No task selected"}
              </h2>
              
              {/* Checklist */}
              <div className="flex flex-col gap-2 w-full max-w-md">
                 {sessionChecklist.map(item => (
                     <div key={item.id} className="flex items-center gap-3 group">
                         <button 
                             onClick={() => setSessionChecklist(prev => prev.map(i => i.id === item.id ? {...i, done: !i.done} : i))}
                             className={cn("w-5 h-5 rounded border flex items-center justify-center transition-colors", item.done ? "bg-primary-500 border-primary-500 text-white" : "border-gray-300 dark:border-gray-600 bg-transparent")}
                         >
                             {item.done && <Check className="w-3.5 h-3.5" />}
                         </button>
                         <span className={cn("text-sm transition-all", item.done ? "line-through text-gray-400" : "text-gray-700 dark:text-gray-300")}>{item.text}</span>
                         <button onClick={() => setSessionChecklist(prev => prev.filter(i => i.id !== item.id))} className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-opacity">
                             <X className="w-3.5 h-3.5" />
                         </button>
                     </div>
                 ))}
                 <form onSubmit={(e) => { e.preventDefault(); if(newChecklistItem.trim()) { setSessionChecklist([...sessionChecklist, {id: Date.now().toString(), text: newChecklistItem, done: false}]); setNewChecklistItem(""); } }}>
                     <Input 
                         value={newChecklistItem}
                         onChange={(e) => setNewChecklistItem(e.target.value)}
                         placeholder="Add checklist item..."
                         className="h-8 text-sm bg-transparent border-transparent hover:border-gray-200 dark:hover:border-gray-700 focus-visible:ring-1 focus-visible:border-gray-300 shadow-none px-2 -ml-2"
                     />
                 </form>
              </div>
            </div>

            <Button variant="ghost" onClick={() => { setActiveTaskId(null); setIsRunning(false); toggleExecutionMode(); }} className="text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full w-12 h-12 p-0 flex items-center justify-center shadow-sm border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
              <LogOut className="w-5 h-5" />
            </Button>
          </div>

          {/* Center Timer */}
          <div className="flex-1 flex flex-col items-center justify-center pb-20 relative z-20">
            <div className="text-[12rem] font-bold text-gray-900 dark:text-white tracking-tighter leading-none tabular-nums" style={{ fontVariantNumeric: 'tabular-nums' }}>
              {formatTime(timeLeft)}
            </div>
            <p className="text-gray-500 font-medium tracking-widest uppercase mt-4">
              {mode === "FOCUS" ? "Deep Work" : "Break"}
            </p>
          </div>

          {/* Bottom Controls */}
          <div className="flex-none p-8 flex items-center justify-center gap-4 z-30">
            <Button onClick={() => setIsRunning(!isRunning)} variant={isRunning ? "outline" : "default"} className={cn("h-16 px-8 rounded-2xl text-lg font-medium shadow-md transition-all", isRunning ? "border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 bg-white dark:bg-gray-900" : "bg-primary-600 hover:bg-primary-700 text-white")}>
              {isRunning ? <Pause className="w-6 h-6 mr-2" /> : <Play className="w-6 h-6 mr-2" />}
              {isRunning ? "Pause" : "Resume"}
            </Button>
            
            <Button onClick={handleCompleteTask} className="h-16 px-8 rounded-2xl text-lg font-medium shadow-md bg-emerald-600 hover:bg-emerald-700 text-white transition-all">
              <CheckCircle2 className="w-6 h-6 mr-2" /> Complete
            </Button>

            <Button onClick={handleSkip} variant="outline" className="h-16 px-6 rounded-2xl text-lg font-medium shadow-sm bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800">
              <SkipForward className="w-6 h-6 mr-2" /> Skip
            </Button>
          </div>
        </div>

        {/* Right Sidebar: Notes & Tools */}
        <div className="w-[400px] flex-none bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-800 shadow-2xl flex flex-col z-30 relative">
          <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-gray-50/50 dark:bg-gray-900/50">
             <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => setShowSoundSelector(!showSoundSelector)} className="text-xs h-8 bg-white dark:bg-gray-800 relative">
                  <Music className="w-3.5 h-3.5 mr-1.5 text-primary-500" />
                  {AMBIENT_SOUNDS.find(s => s.id === ambientSound)?.label}
                </Button>
                <Button size="sm" variant="outline" onClick={() => setShowAIAssistant(!showAIAssistant)} className={cn("text-xs h-8 transition-colors", showAIAssistant ? "bg-primary-50 border-primary-200 text-primary-700" : "bg-white dark:bg-gray-800")}>
                  <Sparkles className="w-3.5 h-3.5 mr-1.5 text-amber-500" />
                  Ask AI
                </Button>
             </div>
             <Button size="sm" variant="ghost" onClick={() => setShowTaskSelector(true)} className="text-xs h-8 text-gray-500">
                <Search className="w-3.5 h-3.5 mr-1.5" />
                Switch Task
             </Button>
          </div>
          
          {/* Ambient Sound Dropdown (Floating) */}
          <AnimatePresence>
              {showSoundSelector && (
                  <motion.div 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute top-16 left-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-xl rounded-xl p-2 w-48 z-50 flex flex-col gap-1"
                  >
                      {AMBIENT_SOUNDS.map(sound => (
                          <button
                              key={sound.id}
                              onClick={() => { setAmbientSound(sound.id); setShowSoundSelector(false); }}
                              className={cn("text-left px-3 py-2 rounded-lg text-sm transition-colors flex items-center justify-between", ambientSound === sound.id ? "bg-primary-50 text-primary-700 font-medium dark:bg-primary-900/30 dark:text-primary-400" : "hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300")}
                          >
                              {sound.label}
                              {ambientSound === sound.id && <Check className="w-3.5 h-3.5" />}
                          </button>
                      ))}
                  </motion.div>
              )}
          </AnimatePresence>

          <div className="flex-1 flex flex-col p-6 overflow-hidden relative">
            <AnimatePresence mode="wait">
                {showAIAssistant ? (
                    <motion.div 
                        key="ai"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        className="flex flex-col h-full absolute inset-0 bg-white dark:bg-gray-900 z-10"
                    >
                        <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-amber-50/30 dark:bg-amber-900/10">
                            <h3 className="text-sm font-bold text-gray-900 dark:text-white flex items-center"><Sparkles className="w-4 h-4 mr-2 text-amber-500" /> Execution Assistant</h3>
                            <Button variant="ghost" size="sm" onClick={() => setShowAIAssistant(false)} className="h-6 w-6 p-0"><X className="w-4 h-4" /></Button>
                        </div>
                        <div className="flex-1 p-4 overflow-y-auto text-sm text-gray-600 dark:text-gray-400">
                            {aiResponse ? (
                                <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 text-gray-800 dark:text-gray-200 whitespace-pre-wrap">
                                    {aiResponse}
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center h-full opacity-50">
                                    <Sparkles className="w-8 h-8 mb-4 text-gray-400" />
                                    <p className="text-center">Stuck? Ask the AI to break down the task or suggest next steps.</p>
                                </div>
                            )}
                        </div>
                        <div className="p-4 border-t border-gray-100 dark:border-gray-800">
                            <form onSubmit={(e) => { e.preventDefault(); setAiResponse("Mock AI Response: Breaking down the task into smaller chunks:\\n1. Review the current code\\n2. Identify the bottleneck\\n3. Write a test case\\n4. Implement the fix."); setAiQuery(""); }} className="flex gap-2">
                                <Input value={aiQuery} onChange={e => setAiQuery(e.target.value)} placeholder="E.g., Break this task into three steps..." className="text-sm bg-gray-50 dark:bg-gray-800 border-transparent focus-visible:ring-primary-500" />
                                <Button type="submit" size="sm" className="bg-amber-500 hover:bg-amber-600 text-white"><Send className="w-4 h-4" /></Button>
                            </form>
                        </div>
                    </motion.div>
                ) : (
                    <motion.div 
                        key="notes"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="flex flex-col h-full"
                    >
                        <h3 className="text-sm font-bold tracking-widest text-gray-500 dark:text-gray-400 uppercase mb-4 flex items-center">
                          Scratchpad
                        </h3>
                        <textarea
                          value={scratchpad}
                          onChange={(e) => setScratchpad(e.target.value)}
                          placeholder="Jot down quick thoughts, findings, or links..."
                          className="w-full flex-1 resize-none bg-transparent text-sm focus:outline-none text-gray-900 dark:text-gray-100 placeholder:text-gray-400 leading-relaxed"
                        />
                    </motion.div>
                )}
            </AnimatePresence>
          </div>
        </div>

        {/* Modals */}
        
        {/* Quick Capture */}
        <AnimatePresence>
          {showQuickCapture && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] bg-gray-900/60 backdrop-blur-sm flex items-start justify-center pt-[20vh]"
              onClick={() => setShowQuickCapture(false)}
            >
              <motion.div 
                initial={{ opacity: 0, y: -20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.95 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-xl bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-800 overflow-hidden"
              >
                <form onSubmit={async (e) => {
                    e.preventDefault();
                    if (!quickCaptureText.trim() || !user || !currentWorkspace) return;
                    await addTask({
                      title: quickCaptureText,
                      workspaceId: currentWorkspace.id,
                      status: "TODO",
                      priority: "NONE",
                      tags: [],
                      followerIds: []
                    });
                    setDistractionCaptures(prev => prev + 1);
                    setQuickCaptureText("");
                    setShowQuickCapture(false);
                }}>
                  <div className="p-4 border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400 flex items-center">
                      <Target className="w-3.5 h-3.5 mr-2" /> Capture Distraction
                    </span>
                    <span className="text-xs text-gray-400 dark:text-gray-500 border border-gray-200 dark:border-gray-700 rounded px-1.5 py-0.5 bg-white dark:bg-gray-800">ESC to close</span>
                  </div>
                  <div className="p-4">
                    <input
                      type="text"
                      autoFocus
                      value={quickCaptureText}
                      onChange={(e) => setQuickCaptureText(e.target.value)}
                      placeholder="What's on your mind?"
                      className="w-full bg-transparent text-xl focus:outline-none placeholder:text-gray-300 dark:placeholder:text-gray-600 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div className="p-3 bg-gray-50 dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 flex justify-end">
                    <Button type="submit" size="sm" className="bg-primary-900 dark:bg-primary-600 text-white hover:bg-primary-800 dark:hover:bg-primary-700">Save to Inbox (Enter)</Button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Task Selector Modal */}
        <AnimatePresence>
          {showTaskSelector && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] bg-gray-900/60 backdrop-blur-sm flex items-start justify-center pt-[10vh] pb-[10vh]"
              onClick={() => setShowTaskSelector(false)}
            >
              <motion.div 
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.95 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-2xl bg-white dark:bg-gray-900 rounded-3xl shadow-2xl border border-gray-200 dark:border-gray-800 overflow-hidden flex flex-col max-h-full"
              >
                  <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
                      <h2 className="text-xl font-bold text-gray-900 dark:text-white">Choose Task</h2>
                      <Button variant="ghost" size="sm" onClick={() => setShowTaskSelector(false)} className="h-8 w-8 p-0 rounded-full"><X className="w-5 h-5 text-gray-500" /></Button>
                  </div>
                  <div className="p-4 border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50">
                      <div className="relative">
                          <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                          <Input autoFocus value={taskSearch} onChange={e => setTaskSearch(e.target.value)} placeholder="Search tasks..." className="pl-10 h-12 text-base rounded-xl bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700" />
                      </div>
                  </div>
                  <div className="flex-1 overflow-y-auto p-4 space-y-2">
                      {sortedTasks.filter(t => t.title.toLowerCase().includes(taskSearch.toLowerCase())).map(task => (
                          <div key={task.id} onClick={() => { setActiveTaskId(task.id); setShowTaskSelector(false); if(!isRunning) setIsRunning(true); }} className={cn("p-4 rounded-xl border flex items-center justify-between cursor-pointer transition-all hover:shadow-md", activeTaskId === task.id ? "border-primary-500 bg-primary-50 dark:bg-primary-900/20" : "border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 hover:border-gray-300 dark:hover:border-gray-700")}>
                              <div>
                                  <h4 className="font-medium text-gray-900 dark:text-white">{task.title}</h4>
                                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{projects.find(p => p.id === task.projectId)?.name || "Personal"}</p>
                              </div>
                              <Button size="sm" variant={activeTaskId === task.id ? "default" : "outline"} className={cn("rounded-full", activeTaskId === task.id ? "bg-primary-600" : "")}>
                                  Select
                              </Button>
                          </div>
                      ))}
                      {sortedTasks.length === 0 && (
                          <div className="text-center py-12 text-gray-500">No tasks found.</div>
                      )}
                  </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Timer End Modal */}
        <AnimatePresence>
          {showTimerEndModal && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[110] bg-gray-900/80 backdrop-blur-md flex items-center justify-center"
            >
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="w-full max-w-md bg-white dark:bg-gray-900 rounded-3xl shadow-2xl p-8 flex flex-col items-center"
              >
                  <div className="w-20 h-20 rounded-full bg-primary-100 dark:bg-primary-900/50 text-primary-600 flex items-center justify-center mb-6">
                      <Sparkles className="w-10 h-10" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Great Work!</h2>
                  <p className="text-gray-500 dark:text-gray-400 text-center mb-8">You've completed a focus session on "{activeTask?.title}". What's next?</p>
                  
                  <div className="w-full space-y-3">
                      <Button onClick={() => { setShowTimerEndModal(false); handleCompleteTask(null); }} className="w-full h-12 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-lg">
                          <CheckCircle2 className="w-5 h-5 mr-2" /> Complete Task
                      </Button>
                      <Button onClick={() => { setShowTimerEndModal(false); setTimeLeft(10 * 60); setIsRunning(true); }} variant="outline" className="w-full h-12 border-gray-200 dark:border-gray-700 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 text-base">
                          Continue for 10 min
                      </Button>
                      <Button onClick={() => { setShowTimerEndModal(false); setMode("BREAK"); setTimeLeft(5 * 60); setIsRunning(true); }} variant="outline" className="w-full h-12 border-gray-200 dark:border-gray-700 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 text-base">
                          Take a 5 min Break
                      </Button>
                      <Button onClick={() => { setShowTimerEndModal(false); setShowTaskSelector(true); }} variant="ghost" className="w-full h-12 text-gray-500 hover:text-gray-900 dark:hover:text-white text-base rounded-xl">
                          Switch Task
                      </Button>
                  </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // RENDER: ENTRY DASHBOARD
  // ---------------------------------------------------------------------------
  return (
    <div className="max-w-6xl mx-auto h-[calc(100vh-12rem)] flex flex-col lg:flex-row gap-8 p-4 md:p-8 font-sans">
      
      {/* Left Column: Execution Focus */}
      <div className="flex-1 flex flex-col gap-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Execution Mode</h1>
          <p className="text-gray-500 dark:text-gray-400 text-lg">One click to start working. Zero distractions until you're done.</p>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-200 dark:border-gray-800 p-8 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Target className="w-6 h-6 text-primary-600 dark:text-primary-400" /> 
              {activeTaskId ? "Continue where you left off" : "Today's Focus"}
            </h2>
            {!activeTaskId && aiRecommendedTask && <span className="text-xs font-semibold tracking-widest text-primary-600 dark:text-primary-400 uppercase bg-primary-50 dark:bg-primary-900/30 px-3 py-1 rounded-full">AI Recommended</span>}
          </div>

          {(activeTask) ? (
            <div className="flex flex-col gap-8">
              <div>
                <p className="text-sm font-bold tracking-widest text-primary-600 dark:text-primary-400 uppercase mb-2">
                  {projects.find(p => p.id === activeTask.projectId)?.name || "Personal"}
                </p>
                <h3 className="text-2xl font-semibold text-gray-900 dark:text-white leading-tight">{activeTask.title}</h3>
              </div>
              
              <div className="flex items-center gap-6 flex-wrap">
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-gray-500 uppercase mb-1">Priority</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-gray-200 capitalize">{activeTask.priority.toLowerCase()}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-gray-500 uppercase mb-1">Deadline</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-gray-200">{activeTask.dueDate ? new Date(activeTask.dueDate).toLocaleDateString() : "Today"}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-gray-500 uppercase mb-1">Est. Time</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-gray-200">{activeTask.estimatedMinutes ? `${activeTask.estimatedMinutes} min` : "25 min"}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
                <Button 
                   onClick={() => startSession(activeTask.id)}
                  className="h-14 px-8 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-lg font-medium shadow-md transition-all hover:shadow-lg"
                >
                  <Play className="w-5 h-5 mr-2" /> 
                  {activeTaskId && timeLeft < 25 * 60 ? `Resume (${Math.floor(timeLeft / 60)}m left)` : "Start Execution Session"}
                </Button>
                
                <Button onClick={() => setShowTaskSelector(true)} variant="ghost" className="text-gray-500 hover:text-gray-900 dark:hover:text-white font-medium">
                  Choose Different Task
                </Button>
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <CheckCircle2 className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-1">You're all caught up!</h3>
              <p className="text-gray-500 dark:text-gray-400 mb-6">No actionable tasks right now.</p>
              <div className="flex justify-center gap-4">
                 <Button variant="outline" className="rounded-xl border-gray-200 dark:border-gray-700">Create a Task</Button>
                 <Button className="rounded-xl bg-primary-600 text-white">Plan Today</Button>
              </div>
            </div>
          )}
        </div>

        {/* Next Up Queue */}
        {queue.length > 0 && (
          <div>
            <h3 className="text-sm font-bold tracking-widest text-gray-500 uppercase mb-4">Next Up</h3>
            <div className="grid gap-3">
              {queue.map((task, index) => (
                <div key={task.id} onClick={() => setActiveTaskId(task.id)} className={cn("bg-white dark:bg-gray-900 border rounded-xl p-4 flex items-center justify-between hover:border-gray-300 dark:hover:border-gray-600 transition-colors cursor-pointer", activeTaskId === task.id ? "border-primary-500" : "border-gray-100 dark:border-gray-800")}>
                  <div>
                    <h4 className={cn("font-medium", activeTaskId === task.id ? "text-primary-700 dark:text-primary-400" : "text-gray-900 dark:text-white")}>{task.title}</h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{projects.find(p => p.id === task.projectId)?.name || "Personal"}</p>
                  </div>
                  <div className="flex items-center gap-2">
                     <div className="flex flex-col gap-1 mr-2 opacity-0 group-hover:opacity-100">
                        {/* Mock Drag Controls */}
                        <button onClick={(e) => { e.stopPropagation(); const newQ = [...queueOrder]; if(index>0){ [newQ[index-1], newQ[index]] = [newQ[index], newQ[index-1]]; setQueueOrder(newQ); } }} className="text-gray-400 hover:text-gray-900"><ArrowUp className="w-3 h-3" /></button>
                        <button onClick={(e) => { e.stopPropagation(); const newQ = [...queueOrder]; if(index<queueOrder.length-1){ [newQ[index+1], newQ[index]] = [newQ[index], newQ[index+1]]; setQueueOrder(newQ); } }} className="text-gray-400 hover:text-gray-900"><ArrowDown className="w-3 h-3" /></button>
                     </div>
                     <Button variant="ghost" size="sm" className="text-primary-600 hover:text-primary-800 hover:bg-primary-50 dark:hover:bg-primary-900/30">
                       Start Now
                     </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Right Column: Daily Execution Plan & Stats */}
      <div className="w-full lg:w-[320px] xl:w-[380px] flex flex-col gap-6">
        
        {/* Daily Execution Plan */}
        <div className="bg-primary-900 dark:bg-primary-950 rounded-3xl p-6 text-white shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Target className="w-24 h-24" />
          </div>
          <h3 className="text-lg font-bold mb-6 relative z-10">Today's Execution Plan</h3>
          
          <div className="space-y-4 relative z-10 mb-6 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
            {myTasks.map(task => (
              <div key={task.id} onClick={() => setActiveTaskId(task.id)} className="flex justify-between items-center text-sm cursor-pointer group rounded-lg -mx-2 px-2 py-1.5 hover:bg-white/10 transition-colors">
                <span className={cn("truncate pr-4 transition-colors", activeTaskId === task.id ? "text-primary-200 font-bold" : "opacity-90 group-hover:opacity-100")}>{task.title}</span>
                <span className="font-semibold opacity-100 whitespace-nowrap text-primary-200">{task.estimatedMinutes || 25} m</span>
              </div>
            ))}
            {myTasks.length === 0 && <div className="text-sm opacity-70">No tasks planned for today.</div>}
          </div>
          
          <div className="pt-4 border-t border-primary-800 dark:border-primary-800/50 relative z-10 flex justify-between items-center">
            <span className="text-sm font-medium opacity-80">Total Focus Time</span>
            <span className="text-lg font-bold">{formatHours(myTasks.reduce((acc, t) => acc + (t.estimatedMinutes || 25)*60, 0))}</span>
          </div>
        </div>

        {/* Session Statistics */}
        <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-200 dark:border-gray-800 p-6 shadow-sm">
          <h3 className="text-sm font-bold tracking-widest text-gray-500 dark:text-gray-400 uppercase mb-6 flex items-center"><BarChart2 className="w-4 h-4 mr-2" /> Session Statistics</h3>
          
          <div className="grid grid-cols-2 gap-x-4 gap-y-6">
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Focus Time Today</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white tabular-nums">{formatHours(focusTimeToday)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Tasks Finished</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white tabular-nums">{tasksFinishedToday}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Current Streak</p>
              <p className="text-xl font-bold text-gray-900 dark:text-white tabular-nums">{currentStreak} days</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Distractions Captured</p>
              <p className="text-xl font-bold text-gray-900 dark:text-white tabular-nums">{distractionCaptures}</p>
            </div>
          </div>
        </div>
        
        {/* Keyboard Shortcuts Guide Mini */}
        <div className="text-xs text-gray-400 dark:text-gray-500 text-center flex flex-col gap-1 mt-auto">
            <p><kbd className="px-1.5 py-0.5 rounded border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">Space</kbd> Pause/Resume &nbsp; <kbd className="px-1.5 py-0.5 rounded border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">⌘ J</kbd> Quick Capture</p>
            <p><kbd className="px-1.5 py-0.5 rounded border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">⌘ K</kbd> Switch Task &nbsp; <kbd className="px-1.5 py-0.5 rounded border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">Esc</kbd> Exit</p>
        </div>

      </div>
    </div>
  );
}
"""

with open("src/pages/productivity/ExecutionMode.tsx", "w") as f:
    f.write(code)

