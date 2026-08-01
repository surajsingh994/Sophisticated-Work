import React, { useState, useEffect } from "react";
import { Folder } from "../../types";
import { Button } from "../ui/button";
import { EnterpriseModal } from "../ui/enterprise-modal";
import { Folder as FolderIcon, Palette, Image as ImageIcon, AlignLeft } from "lucide-react";

interface FolderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (folderData: Partial<Folder>) => void;
  initialData?: Partial<Folder>;
  title?: string;
  folders?: Folder[]; // For parent folder selection
}

export function FolderModal({ isOpen, onClose, onSave, initialData, title = "Create New Folder", folders = [] }: FolderModalProps) {
  const [folderName, setFolderName] = useState(initialData?.folderName || "");
  const [folderColor, setFolderColor] = useState(initialData?.folderColor || "");
  const [folderIcon, setFolderIcon] = useState(initialData?.folderIcon || "Folder");
  const [parentFolderId, setParentFolderId] = useState(initialData?.parentFolderId || "");
  const [description, setDescription] = useState(initialData?.description || "");

  useEffect(() => {
    if (isOpen) {
      setFolderName(initialData?.folderName || "");
      setFolderColor(initialData?.folderColor || "");
      setFolderIcon(initialData?.folderIcon || "Folder");
      setParentFolderId(initialData?.parentFolderId || "");
      setDescription(initialData?.description || "");
    }
  }, [initialData, isOpen]);

  const handleSubmit = () => {
    if (!folderName.trim()) return;
    onSave({
      folderName: folderName.trim(),
      folderColor,
      folderIcon,
      parentFolderId,
      description: description.trim()
    });
    onClose();
  };

  return (
    <EnterpriseModal
      open={isOpen}
      onOpenChange={(open) => !open && onClose()}
      title={title}
      contentClassName="max-w-md"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button disabled={!folderName.trim()} onClick={handleSubmit}>
            {initialData ? "Save Changes" : "Create Folder"}
          </Button>
        </>
      }
    >
      <div className="space-y-4 pt-2">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Folder Name *</label>
          <input 
            autoFocus
            placeholder="e.g. Creative Assets"
            className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-50"
            value={folderName}
            onChange={e => setFolderName(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && folderName.trim()) {
                handleSubmit();
              }
            }}
          />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1">
              <Palette className="w-4 h-4 text-gray-400" /> Color
            </label>
            <select
              className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-50"
              value={folderColor}
              onChange={e => setFolderColor(e.target.value)}
            >
              <option value="">Default (Gray)</option>
              <option value="blue">Blue</option>
              <option value="purple">Purple</option>
              <option value="green">Green</option>
              <option value="red">Red</option>
              <option value="yellow">Yellow</option>
            </select>
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1">
              <ImageIcon className="w-4 h-4 text-gray-400" /> Icon
            </label>
            <select
              className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-50"
              value={folderIcon}
              onChange={e => setFolderIcon(e.target.value)}
            >
              <option value="Folder">Folder</option>
              <option value="Image">Image</option>
              <option value="FileText">Document</option>
              <option value="Video">Video</option>
              <option value="Archive">Archive</option>
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1">
            <FolderIcon className="w-4 h-4 text-gray-400" /> Parent Folder
          </label>
          <select
            className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-50"
            value={parentFolderId}
            onChange={e => setParentFolderId(e.target.value)}
          >
            <option value="">None (Root)</option>
            {folders.filter(f => f.folderId !== initialData?.folderId).map(f => (
              <option key={f.folderId} value={f.folderId}>
                {f.folderName}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1">
            <AlignLeft className="w-4 h-4 text-gray-400" /> Description
          </label>
          <textarea 
            rows={3}
            placeholder="Optional description for this folder"
            className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-50 resize-none"
            value={description}
            onChange={e => setDescription(e.target.value)}
          />
        </div>
      </div>
    </EnterpriseModal>
  );
}
