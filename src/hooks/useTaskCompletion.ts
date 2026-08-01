import { useState, useEffect } from "react";
import { useTasks } from "../contexts/TaskContext";
import { useExecutionDelight } from "../contexts/ExecutionDelightContext";
import type { Task } from "../types";

export function useTaskCompletion(task: Task, onCompleting?: (isCompleting: boolean) => void) {
  const { updateTask } = useTasks();
  const { triggerTaskCompletion } = useExecutionDelight();
  
  const [localStatus, setLocalStatus] = useState(task.status);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    setLocalStatus(task.status);
  }, [task.status]);

  const toggleCompletion = async (e: React.MouseEvent | React.TouchEvent | MouseEvent | TouchEvent | any) => {
    if (e && e.stopPropagation) e.stopPropagation();
    if (e && e.preventDefault) e.preventDefault();

    if (localStatus === "COMPLETED") {
      setLocalStatus("TODO");
      if (onCompleting) onCompleting(false);
      updateTask(task.id, { 
        status: "TODO", 
        completedAt: undefined 
      });
    } else {
      setLocalStatus("COMPLETED");
      setIsAnimating(true);
      if (onCompleting) onCompleting(true);
      
      triggerTaskCompletion(task.id, e);
      
      setTimeout(() => {
        setIsAnimating(false);
        updateTask(task.id, { 
          status: "COMPLETED",
          completedAt: new Date().toISOString()
        });
        if (onCompleting) onCompleting(false);
      }, 1000);
    }
  };

  return {
    isCompleted: localStatus === "COMPLETED",
    isAnimating,
    toggleCompletion
  };
}
