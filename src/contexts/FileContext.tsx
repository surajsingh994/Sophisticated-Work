import React, { createContext, useContext, useState, ReactNode } from "react";
import { Folder, FileAsset } from "../types";

interface FileContextType {
  folders: Folder[];
  files: FileAsset[];
  addFolder: (folder: Folder) => void;
  updateFolder: (id: string, updates: Partial<Folder>) => void;
  deleteFolder: (id: string) => void;
  addFile: (file: FileAsset) => void;
  updateFile: (id: string, updates: Partial<FileAsset>) => void;
  deleteFile: (id: string) => void; // move to trash
  permanentDeleteFile: (id: string) => void;
}

const MOCK_FOLDERS: Folder[] = [
  {
    id: "fld-1",
    name: "Brand Assets",
    workspaceId: "ws-1",
    ownerId: "usr-1",
    isArchived: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    color: "#8b5cf6",
  },
  {
    id: "fld-2",
    name: "Q3 Campaign",
    workspaceId: "ws-1",
    ownerId: "usr-1",
    isArchived: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    color: "#10b981",
  },
  {
    id: "fld-3",
    name: "Social Media",
    parentId: "fld-2",
    workspaceId: "ws-1",
    ownerId: "usr-1",
    isArchived: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const MOCK_FILES: FileAsset[] = [
  {
    id: "file-1",
    name: "Logo_Primary.png",
    folderId: "fld-1",
    workspaceId: "ws-1",
    ownerId: "usr-1",
    size: 1024 * 500, // 500KB
    mimeType: "image/png",
    extension: "png",
    url: "#",
    category: "Brand Assets",
    tags: ["logo", "branding"],
    isStarred: true,
    isArchived: false,
    inTrash: false,
    version: 1,
    lastModifiedById: "usr-1",
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 5).toISOString(),
  },
  {
    id: "file-2",
    name: "Campaign_Brief_Q3.pdf",
    folderId: "fld-2",
    workspaceId: "ws-1",
    ownerId: "usr-2",
    size: 1024 * 1024 * 2.5, // 2.5MB
    mimeType: "application/pdf",
    extension: "pdf",
    url: "#",
    category: "Documents",
    tags: ["strategy", "planning"],
    isStarred: false,
    isArchived: false,
    inTrash: false,
    version: 3,
    lastModifiedById: "usr-1",
    createdAt: new Date(Date.now() - 86400000 * 10).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: "file-3",
    name: "Instagram_Story_Ad.mp4",
    folderId: "fld-3",
    workspaceId: "ws-1",
    ownerId: "usr-3",
    size: 1024 * 1024 * 15.2,
    mimeType: "video/mp4",
    extension: "mp4",
    url: "#",
    category: "Videos",
    tags: ["social", "ad"],
    isStarred: false,
    isArchived: false,
    inTrash: false,
    version: 1,
    lastModifiedById: "usr-3",
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 3600000).toISOString(),
  },
];

const FileContext = createContext<FileContextType | undefined>(undefined);

export function FileProvider({ children }: { children: ReactNode }) {
  const [folders, setFolders] = useState<Folder[]>(MOCK_FOLDERS);
  const [files, setFiles] = useState<FileAsset[]>(MOCK_FILES);

  const addFolder = (folder: Folder) => setFolders((prev) => [...prev, folder]);
  const updateFolder = (id: string, updates: Partial<Folder>) => {
    setFolders((prev) =>
      prev.map((f) => (f.id === id ? { ...f, ...updates } : f)),
    );
  };
  const deleteFolder = (id: string) =>
    setFolders((prev) => prev.filter((f) => f.id !== id));

  const addFile = (file: FileAsset) => setFiles((prev) => [...prev, file]);
  const updateFile = (id: string, updates: Partial<FileAsset>) => {
    setFiles((prev) =>
      prev.map((f) => (f.id === id ? { ...f, ...updates } : f)),
    );
  };
  const deleteFile = (id: string) => {
    // Soft delete
    setFiles((prev) =>
      prev.map((f) => (f.id === id ? { ...f, inTrash: true } : f)),
    );
  };
  const permanentDeleteFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  return (
    <FileContext.Provider
      value={{
        folders,
        files,
        addFolder,
        updateFolder,
        deleteFolder,
        addFile,
        updateFile,
        deleteFile,
        permanentDeleteFile,
      }}
    >
      {children}
    </FileContext.Provider>
  );
}

export function useFile() {
  const context = useContext(FileContext);
  if (context === undefined) {
    throw new Error("useFile must be used within a FileProvider");
  }
  return context;
}
