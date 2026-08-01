import { DropResult } from "@hello-pangea/dnd";
import { Task, TaskSection } from "../types";

interface UseTaskDragAndDropProps {
  tasksBySection: Record<string, Task[]>;
  allSections: TaskSection[];
  updateTask: (id: string, updates: Partial<Task>) => Promise<void>;
  updateSectionOrder?: (sectionId: string, newOrder: number) => Promise<void>;
  updatePreferencesSectionOrder?: (newOrder: string[]) => Promise<void>;
  savedSectionOrder?: string[];
  sectionIdKey?: "sectionId" | "personalSectionId";
}

export function useTaskDragAndDrop({
  tasksBySection,
  allSections,
  updateTask,
  updateSectionOrder,
  updatePreferencesSectionOrder,
  savedSectionOrder,
  sectionIdKey = "sectionId"
}: UseTaskDragAndDropProps) {
  const handleDragEnd = async (result: DropResult) => {
    if (!result.destination) return;
    const { source, destination, draggableId, type } = result;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    if (type === "section") {
      if (updatePreferencesSectionOrder && savedSectionOrder) {
        const newOrder = Array.from(savedSectionOrder);
        allSections.forEach(s => {
          if (!newOrder.includes(s.id)) newOrder.push(s.id);
        });
        const [removed] = newOrder.splice(source.index, 1);
        newOrder.splice(destination.index, 0, removed);
        await updatePreferencesSectionOrder(newOrder);
      } else if (updateSectionOrder) {
        const newSections = Array.from(allSections);
        const [removed] = newSections.splice(source.index, 1);
        newSections.splice(destination.index, 0, removed);
        const promises = newSections.map((sec, index) => updateSectionOrder(sec.id, index * 1000));
        await Promise.all(promises);
      }
      return;
    }

    const newSectionId = destination.droppableId;
    const updates: Partial<Task> = {};
    
    if (newSectionId === "archived") {
      updates.isArchived = true;
      (updates as any).archived = true;
    } else if (newSectionId === "completed" ) {
      updates.status = "COMPLETED";
      (updates as any).completed = true;
      (updates as any).completedAt = new Date().toISOString();
      updates.isArchived = false;
      (updates as any).archived = false;
    } else {
      (updates as any)[sectionIdKey] = newSectionId === "unassigned" ? null : newSectionId;
      updates.isArchived = false;
      (updates as any).archived = false;
      
      const targetSection = allSections.find(s => s.id === newSectionId);
      if (targetSection) {
         const name = targetSection.name.trim().toLowerCase();
         if (name === "completed") {
            updates.status = "COMPLETED";
         } else if (name === "in progress") {
            updates.status = "IN_PROGRESS";
         } else if (name === "to do") {
            updates.status = "TODO";
         }
      }
      
      const task = Object.values(tasksBySection).flat().find(t => t?.id === draggableId);
      if (!updates.status && (task?.status === "COMPLETED" || (task as any).completed)) {
         updates.status = "IN_PROGRESS"; // reopen if moved out of completed to custom section
         (updates as any).completed = false;
      }
    }

    const destList = tasksBySection[newSectionId] || [];
    let newPosition = 0;
    if (destList.length === 0) {
      newPosition = 1000;
    } else {
      if (destination.index === 0) {
        newPosition = ((destList[0]?.position || 1000) / 2) || 500;
      } else if (destination.index >= destList.length) {
        newPosition = ((destList[destList.length - 1]?.position || 1000) + 1000) || 2000;
      } else {
        const prev = destList[destination.index - 1]?.position || 1000;
        const next = destList[destination.index]?.position || 1000;
        newPosition = prev + (next - prev) / 2;
      }
    }
    updates.position = newPosition;

    await updateTask(draggableId, updates);
  };

  return { handleDragEnd };
}
