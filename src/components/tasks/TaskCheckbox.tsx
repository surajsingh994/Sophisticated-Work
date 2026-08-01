import React from "react";
import { Check } from "lucide-react";
import { cn } from "../../lib/utils";
import { motion, AnimatePresence } from "motion/react";
import { useTaskCompletion } from "../../contexts/TaskCompletionEngine";

interface TaskCheckboxProps {
  taskId: string;
  isCompleted: boolean;
  onToggle?: (e: React.MouseEvent) => void;
  className?: string;
}

export function TaskCheckbox({ taskId, isCompleted, onToggle, className }: TaskCheckboxProps) {
  const { completeTask } = useTaskCompletion();

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isCompleted) {
      completeTask(taskId, e);
    }
    if (onToggle) {
      onToggle(e);
    }
  };

  return (
    <button
      onClick={handleClick}
      className={cn(
        "relative flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/30",
        isCompleted
          ? "border-emerald-500 bg-emerald-500 text-white"
          : "border-gray-300 dark:border-gray-600 bg-transparent hover:border-emerald-500 hover:bg-emerald-50/50",
        className
      )}
    >
      <AnimatePresence>
        {isCompleted && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            transition={{ duration: 0.2 }}
          >
            <Check className="h-3 w-3 stroke-[3]" />
          </motion.div>
        )}
      </AnimatePresence>
    </button>
  );
}
