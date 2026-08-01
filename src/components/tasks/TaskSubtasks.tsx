import React, { useState } from "react";
import type { Task, Project } from "../../types";
import { useTasks } from "../../contexts/TaskContext";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { CheckCircle2, Circle, Plus, Trash2 } from "lucide-react";
import { TaskCheckbox } from "./TaskCheckbox";
import { useTaskCompletion } from "../../contexts/TaskCompletionEngine";
import { useAuth } from "../../contexts/AuthContext";
import { useWorkspace } from "../../contexts/WorkspaceContext";

interface TaskSubtasksProps {
  taskId: string;
  projectId: string;
}

export function TaskSubtasks({ taskId, projectId }: TaskSubtasksProps) {
  const { completingTaskIds, completeTask } = useTaskCompletion();
  const { tasks, addTask, updateTask, deleteTask } = useTasks();
  const { user } = useAuth();
  const { currentWorkspace } = useWorkspace();
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  const subtasks = tasks.filter((t) => t.parentId === taskId && t.status !== "DELETED");
  const completedCount = subtasks.filter((t) => t.status === "COMPLETED").length;
  const progress = subtasks.length > 0 ? Math.round((completedCount / subtasks.length) * 100) : 0;

  const handleAddSubtask = async () => {
    if (!newTaskTitle.trim() || !user || !currentWorkspace) return;
    try {
      await addTask({
        title: newTaskTitle.trim(),
        workspaceId: currentWorkspace.id,
        projectId,
        parentId: taskId,
        assigneeId: user.id,
        reporterId: user.id,
        priority: "MEDIUM",
        status: "TODO",
        tags: [],
        followerIds: [],
        isFavorite: false,
        isArchived: false,
      });
      setNewTaskTitle("");
      setIsAdding(false);
    } catch (e) {
      console.error(e);
    }
  };

  const handleToggleSubtask = async (subtaskId: string, isCompleted: boolean, e: React.MouseEvent) => {
    e.stopPropagation();
    if (isCompleted) {
      await updateTask(subtaskId, { status: "TODO", completedAt: undefined });
    } else {
      completeTask(subtaskId, e);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-50 flex items-center gap-2">
          Subtasks
          <span className="text-xs font-normal text-gray-500 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded-full">
            {completedCount}/{subtasks.length}
          </span>
        </h4>
      </div>

      {subtasks.length > 0 && (
        <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-1.5 overflow-hidden">
          <div
            className="bg-primary-500 h-full rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      <div className="space-y-2">
        {subtasks.map((subtask) => {
          const isCompleting = completingTaskIds.includes(subtask.id);
          const isCompleted = subtask.status === "COMPLETED" || isCompleting;
          return (
            <div
              key={subtask.id}
              className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 dark:bg-gray-800 group border border-transparent hover:border-gray-200 dark:border-gray-700 transition-colors"
            >
              <TaskCheckbox taskId={subtask.id} isCompleted={isCompleted} onToggle={(e) => handleToggleSubtask(subtask.id, subtask.status === "COMPLETED", e)} />
              <div
                className={`flex-1 text-sm ${
                  isCompleted ? "text-gray-400 line-through" : "text-gray-700 dark:text-gray-300"
                }`}
              >
                {subtask.title}
              </div>
              <button
                onClick={() => deleteTask(subtask.id)}
                className="opacity-0 group-hover:opacity-100 p-1.5 text-gray-400 hover:text-red-500 rounded hover:bg-gray-100 dark:bg-gray-800 transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>

      {isAdding ? (
        <div className="flex items-center gap-2 mt-2">
          <Input
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            placeholder="What needs to be done?"
            className="flex-1 h-9 text-sm"
            autoFocus
            onKeyDown={(e) => {
              if (e.key === "Enter") handleAddSubtask();
              if (e.key === "Escape") setIsAdding(false);
            }}
          />
          <Button size="sm" onClick={handleAddSubtask} disabled={!newTaskTitle.trim()}>
            Add
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setIsAdding(false)}>
            Cancel
          </Button>
        </div>
      ) : (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsAdding(true)}
          className="text-gray-500 hover:text-gray-900 dark:text-gray-50 hover:bg-gray-100 dark:bg-gray-800 -ml-2"
        >
          <Plus className="w-4 h-4 mr-1" />
          Add Subtask
        </Button>
      )}
    </div>
  );
}
