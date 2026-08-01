import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { useTasks } from "./TaskContext";
import { useExecutionDelight } from "./ExecutionDelightContext";

interface TaskCompletionContextType {
  completingTaskIds: string[];
  completeTask: (taskId: string, e?: React.MouseEvent | React.TouchEvent | MouseEvent | TouchEvent) => void;
  undoCompleteTask: (taskId: string) => void;
}

const TaskCompletionContext = createContext<TaskCompletionContextType | null>(null);

export function TaskCompletionProvider({ children }: { children: React.ReactNode }) {
  const [completingTaskIds, setCompletingTaskIds] = useState<string[]>([]);
  const { updateTask, tasks } = useTasks();
  const { triggerTaskCompletion } = useExecutionDelight();

  
  const completeTask = useCallback((taskId: string, e?: React.MouseEvent | React.TouchEvent | MouseEvent | TouchEvent) => {
    // 1. Trigger particles and sound
    if (e) {
      triggerTaskCompletion(taskId, e);
    } else {
      triggerTaskCompletion(taskId, { clientX: window.innerWidth / 2, clientY: window.innerHeight / 2 } as any);
    }
    
    // Play premium sound
    try {
      const audio = new Audio('/premium-ding.mp3'); // We'll assume a dummy or synthesized sound
      audio.volume = 0.5;
      audio.play().catch(e => console.log('Audio play failed', e));
    } catch(e) {}

    // 2. Add to completing IDs for CSS animations
    setCompletingTaskIds(prev => [...prev, taskId]);

    // 3. Wait for animation to finish (700ms), then update Firestore
    setTimeout(() => {
      // Find the task to get its current section
      const task = tasks.find(t => t.id === taskId);
      const prevSectionId = task?.sectionId || null;
      const prevPersonalId = task?.personalSectionId || null;

      updateTask(taskId, { 
        status: "COMPLETED", 
        completedAt: new Date().toISOString(),
        previousSectionId: prevSectionId || prevPersonalId
      });
      
      // Remove from completing IDs
      setTimeout(() => {
        setCompletingTaskIds(prev => prev.filter(id => id !== taskId));
      }, 100);
    }, 700);
  }, [triggerTaskCompletion, updateTask, tasks]);

  const undoCompleteTask = useCallback((taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    
    const updates: any = { 
      status: "TODO", 
      completedAt: null 
    };

    if (task.previousSectionId) {
      if (task.projectId === "personal") {
        updates.personalSectionId = task.previousSectionId;
      } else {
        updates.sectionId = task.previousSectionId;
      }
    }

    updateTask(taskId, updates);
  }, [tasks, updateTask]);


  return (
    <TaskCompletionContext.Provider value={{ completingTaskIds, completeTask, undoCompleteTask }}>
      {children}
    </TaskCompletionContext.Provider>
  );
}

export function useTaskCompletion() {
  const context = useContext(TaskCompletionContext);
  if (!context) throw new Error("useTaskCompletion must be used within TaskCompletionProvider");
  return context;
}
