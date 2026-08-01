import React, { useState, useEffect } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { X, LayoutGrid } from "lucide-react";
import { cn } from "../../lib/utils";
import { EnterpriseModal } from "../ui/enterprise-modal";

interface SectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: { name: string; color?: string; icon?: string; description?: string }) => void;
  initialData?: { name: string; color?: string; icon?: string; description?: string };
  title: string;
}

const COLORS = [
  "bg-gray-100 dark:bg-gray-800",
  "bg-red-100",
  "bg-orange-100",
  "bg-amber-100",
  "bg-green-100",
  "bg-emerald-100",
  "bg-teal-100",
  "bg-cyan-100",
  "bg-blue-100",
  "bg-indigo-100",
  "bg-violet-100",
  "bg-purple-100",
  "bg-fuchsia-100",
  "bg-pink-100",
  "bg-rose-100"
];

export function SectionModal({ isOpen, onClose, onSave, initialData, title }: SectionModalProps) {
  const [name, setName] = useState("");
  const [color, setColor] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (isOpen) {
      setName(initialData?.name || "");
      setColor(initialData?.color || "");
      setDescription(initialData?.description || "");
    }
  }, [isOpen, initialData]);

  return (
    <EnterpriseModal
      open={isOpen}
      onOpenChange={(open) => !open && onClose()}
      title={title}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button 
            className="bg-gray-900 text-white hover:bg-gray-800"
            onClick={() => {
              if (!name.trim()) return;
              onSave({ name: name.trim(), color, description, icon: "" });
              onClose();
            }}
            disabled={!name.trim()}
          >
            {initialData ? "Save Changes" : "Create Section"}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="space-y-1.5">
            <Label>Section Name <span className="text-red-500">*</span></Label>
            <Input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Backlog, Sprint 1"
              className="w-full"
            />
          </div>
          
          <div className="space-y-1.5">
            <Label>Description (Optional)</Label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description of this section"
              className="w-full"
            />
          </div>
          
          <div className="space-y-1.5">
            <Label>Color (Optional)</Label>
            <div className="flex flex-wrap gap-2 pt-1">
              {COLORS.map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c === color ? "" : c)}
                  className={cn(
                    "w-6 h-6 rounded-full border-2 transition-all",
                    c,
                    c === color ? "border-gray-900 scale-110" : "border-transparent hover:scale-110"
                  )}
                />
              ))}
            </div>
          </div>
      </div>
    </EnterpriseModal>
  );
}