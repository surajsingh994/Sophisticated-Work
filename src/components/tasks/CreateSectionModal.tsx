import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "../ui/dialog";
import { Button } from "../ui/button";
import { Input } from "../ui/input";

interface CreateSectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (name: string, icon?: string, color?: string, description?: string) => void;
}

export function CreateSectionModal({ isOpen, onClose, onCreate }: CreateSectionModalProps) {
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("");
  const [color, setColor] = useState("#000000");
  const [description, setDescription] = useState("");

  const handleCreate = () => {
    if (name.trim()) {
      onCreate(name.trim(), icon, color, description);
      setName("");
      setIcon("");
      setColor("#000000");
      setDescription("");
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Create Section</DialogTitle>
          <DialogDescription>Add a new section to organize your tasks.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <label className="text-sm font-medium">Section Name</label>
            <Input 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              placeholder="e.g., Marketing Assets" 
              autoFocus 
            />
          </div>
          <div className="grid gap-2">
            <label className="text-sm font-medium">Icon (Emoji)</label>
            <Input 
              value={icon} 
              onChange={(e) => setIcon(e.target.value)} 
              placeholder="e.g., 🎨" 
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <label className="text-sm font-medium">Color</label>
              <div className="flex gap-2 items-center">
                <input 
                  type="color" 
                  value={color} 
                  onChange={(e) => setColor(e.target.value)} 
                  className="w-10 h-10 p-1 border rounded-md cursor-pointer"
                />
                <span className="text-xs text-gray-500 font-mono">{color}</span>
              </div>
            </div>
          </div>
          <div className="grid gap-2">
            <label className="text-sm font-medium">Description</label>
            <Input 
              value={description} 
              onChange={(e) => setDescription(e.target.value)} 
              placeholder="Optional description" 
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleCreate} disabled={!name.trim()}>Create</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
