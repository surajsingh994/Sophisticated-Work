import React from "react";
import { useSidebar } from "../../contexts/SidebarContext";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import { GripVertical, Eye, EyeOff, RotateCcw } from "lucide-react";
import { Button } from "../../components/ui/button";
const Switch = ({ checked, onCheckedChange }: any) => (
  <button 
    type="button" 
    role="switch" 
    aria-checked={checked} 
    onClick={() => onCheckedChange(!checked)}
    className={`w-11 h-6 rounded-full transition-colors ${checked ? 'bg-primary-500' : 'bg-gray-200'} relative inline-flex items-center`}
  >
    <span className={`w-4 h-4 bg-white dark:bg-gray-900 rounded-full transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
  </button>
);

export function SidebarSettings() {
  const { preferences, updatePreferences, reorderSection, reorderItem } = useSidebar();

  const handleReset = () => {
    updatePreferences({
      sectionOrder: ["WORK", "PINNED", "COLLABORATION", "PRODUCTIVITY", "PLATFORM"],
      hiddenModules: [],
      itemOrders: {
        WORK: ["Dashboard", "Inbox", "My Tasks", "Projects"],
        PINNED: [],
        COLLABORATION: ["Teams", "Files"],
        PRODUCTIVITY: ["AI Workspace", "Automations"],
        PLATFORM: ["Integrations"]
      }
    });
  };

  const handleDragEnd = (result: DropResult) => {
    const { destination, source, type } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    if (type === "section") {
      reorderSection(source.index, destination.index);
    } else if (type === "item") {
      reorderItem(source.droppableId, source.index, destination.index);
    }
  };

  const toggleModule = (moduleName: string) => {
    const isHidden = preferences.hiddenModules.includes(moduleName);
    const newHidden = isHidden 
      ? preferences.hiddenModules.filter(m => m !== moduleName)
      : [...preferences.hiddenModules, moduleName];
    updatePreferences({ hiddenModules: newHidden });
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-medium text-gray-900 dark:text-gray-50">Sidebar Customization</h2>
          <p className="text-sm text-gray-500 mt-1">
            Personalize your sidebar layout. Drag to reorder sections and modules. Hide what you don't need.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={handleReset} className="flex items-center gap-2">
          <RotateCcw className="w-4 h-4" /> Reset to Default
        </Button>
      </div>

      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm overflow-hidden">
        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="settings-sections" type="section">
            {(provided) => (
              <div
                {...provided.droppableProps}
                ref={provided.innerRef}
                className="p-4 flex flex-col gap-4"
              >
                {preferences.sectionOrder.map((section, index) => (
                  <Draggable key={section} draggableId={section} index={index}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...(provided.draggableProps as any)}
                        className={`border rounded-lg bg-gray-50 dark:bg-gray-800/50 ${snapshot.isDragging ? 'shadow-lg border-primary-500 ring-1 ring-primary-500/20' : 'border-gray-200 dark:border-gray-700'}`}
                      >
                        <div className="flex items-center gap-3 p-3 bg-white dark:bg-gray-900 border-b border-gray-100 rounded-t-lg">
                          <div {...provided.dragHandleProps} className="text-gray-400 hover:text-gray-600 dark:text-gray-400 cursor-grab active:cursor-grabbing">
                            <GripVertical className="w-4 h-4" />
                          </div>
                          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest">{section}</h3>
                        </div>

                        {section !== "PINNED" && (
                          <Droppable droppableId={section} type="item">
                            {(provided) => (
                              <div
                                {...provided.droppableProps}
                                ref={provided.innerRef}
                                className="p-2 space-y-1"
                              >
                                {(preferences.itemOrders[section] || []).map((item, itemIndex) => {
                                  const isHidden = preferences.hiddenModules.includes(item);
                                  return (
                                    <Draggable key={item} draggableId={item} index={itemIndex}>
                                      {(provided, snapshot) => (
                                        <div
                                          ref={provided.innerRef}
                                          {...(provided.draggableProps as any)}
                                          className={`flex items-center justify-between p-2 bg-white dark:bg-gray-900 rounded border ${snapshot.isDragging ? 'shadow-md border-primary-300' : 'border-gray-100'} ${isHidden ? 'opacity-60' : ''}`}
                                        >
                                          <div className="flex items-center gap-3">
                                            <div {...provided.dragHandleProps} className="text-gray-300 hover:text-gray-500 cursor-grab active:cursor-grabbing">
                                              <GripVertical className="w-4 h-4" />
                                            </div>
                                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{item}</span>
                                          </div>
                                          <button
                                            onClick={() => toggleModule(item)}
                                            className="text-gray-400 hover:text-gray-600 dark:text-gray-400 focus:outline-none p-1 rounded hover:bg-gray-100 dark:bg-gray-800 transition-colors"
                                            title={isHidden ? "Show module" : "Hide module"}
                                          >
                                            {isHidden ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                          </button>
                                        </div>
                                      )}
                                    </Draggable>
                                  );
                                })}
                                {provided.placeholder}
                              </div>
                            )}
                          </Droppable>
                        )}
                        {section === "PINNED" && (
                          <div className="p-3 text-sm text-gray-500 italic">
                            Pinned projects are managed directly from the sidebar or project views.
                          </div>
                        )}
                      </div>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      </div>
    </div>
  );
}
