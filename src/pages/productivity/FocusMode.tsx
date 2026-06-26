import React, { useState, useEffect } from "react";
import { useProductivity } from "../../contexts/ProductivityContext";
import {
  Play,
  Pause,
  Square,
  CheckCircle2,
  ChevronLeft,
  Volume2,
  ListTodo,
  StickyNote,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { cn } from "../../lib/utils";
import { useTasks } from "../../contexts/TaskContext";

export function FocusMode() {
  const { isFocusModeActive, toggleFocusMode } = useProductivity();
  const { tasks } = useTasks();

  const currentUserId = "usr-1";
  const myTasks = tasks.filter(
    (t) =>
      t.assigneeId === currentUserId &&
      !t.isArchived &&
      t.status !== "COMPLETED",
  );

  // Pomodoro state
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [mode, setMode] = useState<"FOCUS" | "BREAK">("FOCUS");

  const [activeTask, setActiveTask] = useState(myTasks[0]);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    let interval: any;
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      // timer ended
      setIsRunning(false);
      // could play sound here
    }
    return () => clearInterval(interval);
  }, [isRunning, timeLeft]);

  const toggleTimer = () => setIsRunning(!isRunning);

  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(mode === "FOCUS" ? 25 * 60 : 5 * 60);
  };

  const switchMode = (newMode: "FOCUS" | "BREAK") => {
    setMode(newMode);
    setIsRunning(false);
    setTimeLeft(newMode === "FOCUS" ? 25 * 60 : 5 * 60);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div
      className={cn(
        "transition-all duration-500",
        isFocusModeActive
          ? "fixed inset-0 z-50 bg-gray-900 flex flex-col"
          : "max-w-4xl mx-auto h-[calc(100vh-12rem)] flex flex-col",
      )}
    >
      {isFocusModeActive && (
        <div className="absolute inset-0 pointer-events-none opacity-20 bg-[url('https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072&auto=format&fit=crop')] bg-cover bg-center" />
      )}

      <div className="flex-none p-6 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            className={
              isFocusModeActive
                ? "text-gray-300 hover:text-white hover:bg-gray-800"
                : ""
            }
            onClick={toggleFocusMode}
          >
            {isFocusModeActive ? (
              <ChevronLeft className="w-5 h-5 mr-2" />
            ) : (
              <Play className="w-4 h-4 mr-2" />
            )}
            {isFocusModeActive ? "Exit Focus Mode" : "Enter Deep Focus"}
          </Button>
        </div>
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            className={
              isFocusModeActive
                ? "text-gray-300 hover:text-white hover:bg-gray-800"
                : "text-gray-500"
            }
          >
            <Volume2 className="w-5 h-5" />
          </Button>
        </div>
      </div>

      <div className="flex-1 flex flex-col md:flex-row relative z-10 overflow-hidden">
        {/* Main Timer Area */}
        <div className="flex-1 flex flex-col items-center justify-center p-8">
          <div className="flex items-center gap-2 mb-8 bg-black/10 p-1 rounded-full backdrop-blur-sm">
            <button
              onClick={() => switchMode("FOCUS")}
              className={cn(
                "px-4 py-1.5 rounded-full text-sm font-medium transition-colors",
                mode === "FOCUS"
                  ? isFocusModeActive
                    ? "bg-gray-800 text-white"
                    : "bg-white text-gray-900 shadow-sm"
                  : isFocusModeActive
                    ? "text-gray-400 hover:text-white"
                    : "text-gray-500 hover:text-gray-900",
              )}
            >
              Focus
            </button>
            <button
              onClick={() => switchMode("BREAK")}
              className={cn(
                "px-4 py-1.5 rounded-full text-sm font-medium transition-colors",
                mode === "BREAK"
                  ? isFocusModeActive
                    ? "bg-gray-800 text-white"
                    : "bg-white text-gray-900 shadow-sm"
                  : isFocusModeActive
                    ? "text-gray-400 hover:text-white"
                    : "text-gray-500 hover:text-gray-900",
              )}
            >
              Short Break
            </button>
          </div>

          <div
            className={cn(
              "text-8xl md:text-[12rem] font-bold tracking-tighter tabular-nums mb-12",
              isFocusModeActive ? "text-white" : "text-gray-900",
            )}
          >
            {formatTime(timeLeft)}
          </div>

          <div className="flex items-center gap-4">
            <Button
              size="lg"
              className={cn(
                "w-20 h-20 rounded-full flex items-center justify-center",
                isRunning
                  ? isFocusModeActive
                    ? "bg-gray-800 text-white hover:bg-gray-700"
                    : "bg-gray-100 text-gray-900 hover:bg-gray-200"
                  : "bg-primary-600 text-white hover:bg-primary-700",
              )}
              onClick={toggleTimer}
            >
              {isRunning ? (
                <Pause className="w-8 h-8" />
              ) : (
                <Play className="w-8 h-8 ml-1" />
              )}
            </Button>
            <Button
              size="lg"
              variant="outline"
              className={cn(
                "w-14 h-14 rounded-full flex items-center justify-center border-2",
                isFocusModeActive
                  ? "border-gray-700 text-gray-400 hover:text-white hover:bg-gray-800"
                  : "border-gray-200",
              )}
              onClick={resetTimer}
            >
              <Square className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Side Panel (Tasks & Notes) */}
        <div
          className={cn(
            "w-full md:w-80 flex flex-col border-t md:border-t-0 md:border-l",
            isFocusModeActive
              ? "border-gray-800 bg-gray-900/50 backdrop-blur-md"
              : "border-gray-200 bg-white",
          )}
        >
          <div className="flex-1 flex flex-col overflow-hidden">
            <div
              className={cn(
                "p-4 border-b font-medium flex items-center gap-2",
                isFocusModeActive
                  ? "border-gray-800 text-white"
                  : "border-gray-100 text-gray-900",
              )}
            >
              <ListTodo className="w-4 h-4" /> Current Task
            </div>
            {activeTask && (
              <div className="p-4">
                <div
                  className={cn(
                    "p-4 rounded-xl border",
                    isFocusModeActive
                      ? "bg-gray-800 border-gray-700"
                      : "bg-gray-50 border-gray-200",
                  )}
                >
                  <p
                    className={cn(
                      "text-sm font-medium mb-3",
                      isFocusModeActive ? "text-white" : "text-gray-900",
                    )}
                  >
                    {activeTask.title}
                  </p>
                  <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">
                    <CheckCircle2 className="w-4 h-4 mr-2" /> Mark Complete
                  </Button>
                </div>
              </div>
            )}

            <div
              className={cn(
                "p-4 border-t border-b font-medium flex items-center gap-2",
                isFocusModeActive
                  ? "border-gray-800 text-white"
                  : "border-gray-100 text-gray-900",
              )}
            >
              <StickyNote className="w-4 h-4" /> Scratchpad
            </div>
            <div className="flex-1 p-4">
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Jot down distracting thoughts..."
                className={cn(
                  "w-full h-full resize-none rounded-xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500",
                  isFocusModeActive
                    ? "bg-gray-800/50 border-gray-700 text-gray-300 placeholder:text-gray-600"
                    : "bg-gray-50 border-gray-200 text-gray-700 placeholder:text-gray-400",
                )}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
