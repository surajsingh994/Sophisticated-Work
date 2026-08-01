import React, { useState } from "react";
import type { Task } from "../../types";
import { useTasks } from "../../contexts/TaskContext";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { CheckCircle2, Circle, Plus, Trash2, ListChecks } from "lucide-react";

interface TaskChecklistsProps {
  task: Task;
}

export function TaskChecklists({ task }: TaskChecklistsProps) {
  const { updateTask } = useTasks();
  const [newChecklistTitle, setNewChecklistTitle] = useState("");
  const [isAddingChecklist, setIsAddingChecklist] = useState(false);
  const [newItemContents, setNewItemContents] = useState<Record<string, string>>({});
  const [addingItemTo, setAddingItemTo] = useState<string | null>(null);

  const checklists = task.checklists || [];

  const handleAddChecklist = async () => {
    if (!newChecklistTitle.trim()) return;
    const newList = {
      id: `chk-${Date.now()}`,
      title: newChecklistTitle.trim(),
      items: [],
    };
    await updateTask(task.id, { checklists: [...checklists, newList] });
    setNewChecklistTitle("");
    setIsAddingChecklist(false);
  };

  const handleDeleteChecklist = async (checklistId: string) => {
    await updateTask(task.id, {
      checklists: checklists.filter((c) => c.id !== checklistId),
    });
  };

  const handleAddItem = async (checklistId: string) => {
    const content = newItemContents[checklistId];
    if (!content?.trim()) return;

    const newChecklists = checklists.map((c) => {
      if (c.id === checklistId) {
        return {
          ...c,
          items: [
            ...c.items,
            { id: `chi-${Date.now()}`, content: content.trim(), isCompleted: false },
          ],
        };
      }
      return c;
    });

    await updateTask(task.id, { checklists: newChecklists });
    setNewItemContents((prev) => ({ ...prev, [checklistId]: "" }));
    setAddingItemTo(null);
  };

  const handleToggleItem = async (checklistId: string, itemId: string) => {
    const newChecklists = checklists.map((c) => {
      if (c.id === checklistId) {
        return {
          ...c,
          items: c.items.map((i) =>
            i.id === itemId ? { ...i, isCompleted: !i.isCompleted } : i
          ),
        };
      }
      return c;
    });
    await updateTask(task.id, { checklists: newChecklists });
  };

  const handleDeleteItem = async (checklistId: string, itemId: string) => {
    const newChecklists = checklists.map((c) => {
      if (c.id === checklistId) {
        return {
          ...c,
          items: c.items.filter((i) => i.id !== itemId),
        };
      }
      return c;
    });
    await updateTask(task.id, { checklists: newChecklists });
  };

  return (
    <div className="space-y-6">
      {checklists.map((checklist) => {
        const completedCount = checklist.items.filter((i) => i.isCompleted).length;
        const progress = checklist.items.length > 0 ? Math.round((completedCount / checklist.items.length) * 100) : 0;

        return (
          <div key={checklist.id} className="space-y-3">
            <div className="flex items-center justify-between group">
              <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-50 flex items-center gap-2">
                <ListChecks className="w-4 h-4 text-gray-500" />
                {checklist.title}
              </h4>
              <div className="flex items-center gap-3">
                <span className="text-xs text-gray-500">{progress}%</span>
                <button
                  onClick={() => handleDeleteChecklist(checklist.id)}
                  className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 transition-opacity"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {checklist.items.length > 0 && (
              <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-primary-500 h-full rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            )}

            <div className="space-y-1">
              {checklist.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start gap-3 p-1.5 rounded-lg hover:bg-gray-50 dark:bg-gray-800 group border border-transparent transition-colors"
                >
                  <button
                    onClick={() => handleToggleItem(checklist.id, item.id)}
                    className={`flex-none mt-0.5 text-gray-400 hover:text-emerald-500 transition-colors ${
                      item.isCompleted ? "text-emerald-500" : ""
                    }`}
                  >
                    {item.isCompleted ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <Circle className="w-4 h-4" />
                    )}
                  </button>
                  <div
                    className={`flex-1 text-sm pt-0.5 ${
                      item.isCompleted ? "text-gray-400 line-through" : "text-gray-700 dark:text-gray-300"
                    }`}
                  >
                    {item.content}
                  </div>
                  <button
                    onClick={() => handleDeleteItem(checklist.id, item.id)}
                    className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 rounded hover:bg-gray-100 dark:bg-gray-800 transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {addingItemTo === checklist.id ? (
              <div className="flex items-center gap-2 mt-2 ml-7">
                <Input
                  value={newItemContents[checklist.id] || ""}
                  onChange={(e) =>
                    setNewItemContents({ ...newItemContents, [checklist.id]: e.target.value })
                  }
                  placeholder="Add an item"
                  className="flex-1 h-8 text-sm"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleAddItem(checklist.id);
                    if (e.key === "Escape") setAddingItemTo(null);
                  }}
                />
                <Button size="sm" onClick={() => handleAddItem(checklist.id)} disabled={!newItemContents[checklist.id]?.trim()}>
                  Add
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setAddingItemTo(null)}>
                  Cancel
                </Button>
              </div>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setAddingItemTo(checklist.id)}
                className="text-gray-500 hover:text-gray-900 dark:text-gray-50 hover:bg-gray-100 dark:bg-gray-800 ml-5"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add Item
              </Button>
            )}
          </div>
        );
      })}

      {isAddingChecklist ? (
        <div className="flex items-center gap-2 mt-4 bg-gray-50 dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
          <Input
            value={newChecklistTitle}
            onChange={(e) => setNewChecklistTitle(e.target.value)}
            placeholder="Checklist title"
            className="flex-1 h-9 text-sm bg-white dark:bg-gray-900"
            autoFocus
            onKeyDown={(e) => {
              if (e.key === "Enter") handleAddChecklist();
              if (e.key === "Escape") setIsAddingChecklist(false);
            }}
          />
          <Button size="sm" onClick={handleAddChecklist} disabled={!newChecklistTitle.trim()}>
            Add
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setIsAddingChecklist(false)}>
            Cancel
          </Button>
        </div>
      ) : (
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsAddingChecklist(true)}
          className="w-full text-gray-600 dark:text-gray-400 border-dashed border-gray-300 dark:border-gray-600 hover:border-gray-400 hover:bg-gray-50 dark:bg-gray-800 mt-4"
        >
          <ListChecks className="w-4 h-4 mr-2" />
          Add Checklist
        </Button>
      )}
    </div>
  );
}
