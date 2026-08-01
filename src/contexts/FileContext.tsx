import React, { createContext, useContext, useState, ReactNode, useEffect } from "react";
import type { Folder, FileAsset, FileVersion } from "../types";
import { collection, doc, getDoc, setDoc, updateDoc, deleteDoc, query, where, onSnapshot, addDoc, serverTimestamp } from "firebase/firestore";
import { ref, deleteObject } from "firebase/storage";
import { db, storage } from "../lib/firebase";
import { useAuth } from "./AuthContext";
import { useCollaboration } from "./CollaborationContext";
import { useWorkspace } from "./WorkspaceContext";

interface FileContextType {
  folders: Folder[];
  files: FileAsset[];
  addFolder: (folder: Partial<Folder>) => Promise<Folder>;
  updateFolder: (id: string, updates: Partial<Folder>) => Promise<void>;
  deleteFolder: (id: string) => Promise<void>;
  permanentDeleteFolder: (id: string) => Promise<void>;
  archiveFolder: (id: string) => Promise<void>;
  restoreFolder: (id: string) => Promise<void>;

  addFileToDB: (file: FileAsset) => Promise<void>;
  updateFile: (id: string, updates: Partial<FileAsset>) => Promise<void>;
  deleteFile: (id: string) => Promise<void>; // move to trash
  restoreFile: (id: string) => Promise<void>;
  archiveFile: (id: string) => Promise<void>;
  downloadFile: (file: FileAsset) => Promise<void>;
  permanentDeleteFile: (id: string) => Promise<void>;
  emptyTrash: () => Promise<void>;
}

const FileContext = createContext<FileContextType | undefined>(undefined);

export function FileProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { currentWorkspace } = useWorkspace();
  const { addNotification } = useCollaboration();
  const [folders, setFolders] = useState<Folder[]>([]);
  const [files, setFiles] = useState<FileAsset[]>([]);

  useEffect(() => {
    if (!user || !currentWorkspace) {
      setFolders([]);
      setFiles([]);
      return;
    }

    const workspaceId = currentWorkspace.id;

    const isMainAdmin = user.isSystemAdmin || currentWorkspace.ownerId === user.id;

    const qFolders = query(collection(db, "folders"), where("workspaceId", "==", workspaceId));
    const qFiles = query(collection(db, "files"), where("workspaceId", "==", workspaceId));
    
    const unsubFolders = onSnapshot(qFolders, (snapshot) => {
      const foldersData: Folder[] = [];
      snapshot.forEach((doc) => foldersData.push(doc.data() as Folder));
      setFolders(foldersData);
    });

    const unsubFiles = onSnapshot(qFiles, (snapshot) => {
      const filesData: FileAsset[] = [];
      snapshot.forEach((doc) => filesData.push(doc.data() as FileAsset));
      setFiles(filesData);
    });

    return () => {
      unsubFolders();
      unsubFiles();
    };
  }, [user, currentWorkspace]);

  const logActivity = async (action: string, metadata?: any) => {
    if (!user) return;
    try {
      await addDoc(collection(db, "activities"), {
        type: action,
        actorId: user.id,
        metadata: metadata || null,
        createdAt: new Date().toISOString(),
      });
    } catch (e) {
      console.error("Failed to log activity:", e);
    }
  };

  const addFolder = async (folder: Partial<Folder>) => {
    if (!user) throw new Error("Not authenticated");
    
    const newId = `fld-${Date.now()}`;
    const newFolder: Folder = {
      folderId: newId,
      workspaceId: folder.workspaceId || currentWorkspace?.id || "ws-1",
      projectId: folder.projectId || "",
      parentFolderId: folder.parentFolderId || "",
      folderName: folder.folderName || "New Folder",
      folderColor: folder.folderColor || "",
      folderIcon: folder.folderIcon || "Folder",
      description: folder.description || "",
      createdBy: user.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isArchived: false,
      isDeleted: false,
      sortOrder: folder.sortOrder || 0
    };
    
    await setDoc(doc(db, "folders", newId), newFolder);
    await logActivity("FOLDER_CREATED", { title: newFolder.folderName });
    return newFolder;
  };

  const updateFolder = async (id: string, updates: Partial<Folder>) => {
    await updateDoc(doc(db, "folders", id), {
      ...updates,
      updatedAt: new Date().toISOString(),
    });
  };

  const deleteFolder = async (id: string) => {
    await updateDoc(doc(db, "folders", id), {
      isDeleted: true,
      updatedAt: new Date().toISOString()
    });
  };
  const permanentDeleteFolder = async (id: string) => {
    await deleteDoc(doc(db, "folders", id));
  };

  const archiveFolder = async (id: string) => {
    await updateDoc(doc(db, "folders", id), {
      isArchived: true,
      updatedAt: new Date().toISOString(),
    });
  };

  const restoreFolder = async (id: string) => {
    await updateDoc(doc(db, "folders", id), {
      isArchived: false,
      isDeleted: false,
      updatedAt: new Date().toISOString()
    });
  };

  const addFileToDB = async (file: FileAsset) => {
    if (!user) throw new Error("Not authenticated");
    await setDoc(doc(db, "files", file.id), file);
    await logActivity("FILE_UPLOADED", { filename: file.name });
    
    if (file.projectId) {
      const projSnap = await getDoc(doc(db, "projects", file.projectId));
      if (projSnap.exists()) {
        const pData = projSnap.data();
        if (pData.memberIds) {
          for (const memberId of pData.memberIds) {
            if (memberId !== user.id) {
              await addNotification(
                memberId,
                "FILE_UPLOADED",
                "New File Uploaded",
                `A new file "${file.name}" was uploaded to project ${pData.name}`,
                `/projects/${file.projectId}/files`,
                user.id
              );
            }
          }
        }
      }
    }
  };

  const updateFile = async (id: string, updates: Partial<FileAsset>) => {
    await updateDoc(doc(db, "files", id), {
      ...updates,
      updatedAt: new Date().toISOString(),
    });
  };

  const deleteFile = async (id: string) => {
    // Soft delete to trash
    const file = files.find(f => f.id === id);
    await updateDoc(doc(db, "files", id), {
      inTrash: true,
      deletedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    if (file) {
      await logActivity("FILE_DELETED", { filename: file.name });
    }
  };

  const restoreFile = async (id: string) => {
    await updateDoc(doc(db, "files", id), {
      inTrash: false,
      deletedAt: null,
      updatedAt: new Date().toISOString(),
    });
  };

  const archiveFile = async (id: string) => {
    await updateDoc(doc(db, "files", id), {
      isArchived: true,
      updatedAt: new Date().toISOString(),
    });
  };

  const downloadFile = async (file: FileAsset) => {
    if (file.url) {
      window.open(file.url, "_blank");
    }
  };

  const permanentDeleteFile = async (id: string) => {
    const file = files.find(f => f.id === id);
    if (file) {
      if (file.storageUrl) {
        try {
          const fileRef = ref(storage, file.storageUrl);
          await deleteObject(fileRef);
        } catch (e) {
          console.error("Error deleting file from storage", e);
        }
      }
      await deleteDoc(doc(db, "files", id));
    }
  };

  const emptyTrash = async () => {
    const trashedFiles = files.filter(f => f.inTrash);
    for (const f of trashedFiles) {
      await permanentDeleteFile(f.id);
    }
  };

  return (
    <FileContext.Provider
      value={{
        folders,
        files,
        addFolder,
        updateFolder,
        deleteFolder,
    archiveFolder,
    permanentDeleteFolder,
        restoreFolder,
        addFileToDB,
        updateFile,
        deleteFile,
        restoreFile,
        archiveFile,
        downloadFile,
        permanentDeleteFile,
        emptyTrash,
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

