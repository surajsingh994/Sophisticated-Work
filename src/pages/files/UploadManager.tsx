import React, { useState, useEffect } from "react";
import { UploadCloud, X, CheckCircle, File as FileIcon } from "lucide-react";
import { Button } from "../../components/ui/button";
import { toast } from "sonner";
import { cn } from "../../lib/utils";
import { useFile } from "../../contexts/FileContext";
import { useAuth } from "../../contexts/AuthContext";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { storage } from "../../lib/firebase";
import type { FileAsset } from "../../types";

interface UploadTask {
  id: string;
  file: File;
  name: string;
  progress: number;
  status: "uploading" | "completed" | "error";
  uploadTaskRef?: any;
}

import { useWorkspace } from "../../contexts/WorkspaceContext";

export function UploadManager() {
  const [uploads, setUploads] = useState<UploadTask[]>([]);
  const { addFileToDB } = useFile();
  const { user } = useAuth();
  const { currentWorkspace } = useWorkspace();

  // Listen for custom events to trigger upload
  useEffect(() => {
    const handleUpload = (e: CustomEvent<{ files: File[], folderId?: string, projectId?: string, taskId?: string }>) => {
      const files = e.detail.files;
      if (!files || files.length === 0) return;
      
      const newUploads = files.map((f) => ({
        id: Math.random().toString(36).substr(2, 9),
        file: f,
        name: f.name,
        progress: 0,
        status: "uploading" as const,
      }));
      
      setUploads((prev) => [...prev, ...newUploads]);

      newUploads.forEach((u) => {
        startUpload(u, e.detail.folderId, e.detail.projectId, e.detail.taskId);
      });
    };

    window.addEventListener("simulated-upload" as any, handleUpload);
    return () =>
      window.removeEventListener("simulated-upload" as any, handleUpload);
  }, [user, currentWorkspace]);

  const startUpload = (upload: UploadTask, folderId?: string, projectId?: string, taskId?: string) => {
    if (!user || !currentWorkspace) return;
    
    const fileExtension = upload.name.split('.').pop() || "unknown";
    const storagePath = `workspaces/${currentWorkspace.id}/projects/${projectId || "unassigned"}/files/${folderId || "root"}/${upload.id}_${upload.name}`;
    const storageRef = ref(storage, storagePath);
    
    const uploadTask = uploadBytesResumable(storageRef, upload.file);
    
    uploadTask.on(
      "state_changed",
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        setUploads(prev => prev.map(u => u.id === upload.id ? { ...u, progress } : u));
      },
      (error) => {
        console.error("Upload failed", error);
        toast.error(`Failed to upload ${upload.name}: ${error.message}`);
        setUploads(prev => prev.map(u => u.id === upload.id ? { ...u, status: "error" } : u));
      },
      async () => {
        const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
        
        let category: any = "Others";
        const mime = upload.file.type;
        if (mime.startsWith("image/")) category = "Images";
        else if (mime.startsWith("video/")) category = "Videos";
        else if (mime.includes("pdf") || mime.includes("document")) category = "Documents";
        
        const fileAsset: FileAsset = {
          id: upload.id,
          name: upload.name,
          originalName: upload.name,
          workspaceId: currentWorkspace.id,
          ownerId: user.id,
          size: upload.file.size,
          mimeType: mime,
          extension: fileExtension,
          url: downloadURL,
          storageUrl: storagePath,
          category,
          tags: [],
          isStarred: false,
          isArchived: false,
          inTrash: false,
          version: 1,
          lastModifiedById: user.id,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          folderId,
          projectId,
          taskId
        };
        
        await addFileToDB(fileAsset);
        toast.success(`${upload.name} uploaded successfully.`);
        setUploads(prev => prev.map(u => u.id === upload.id ? { ...u, progress: 100, status: "completed" } : u));
      }
    );
  };

  if (uploads.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 w-80 bg-white dark:bg-gray-900 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden z-50 animate-in slide-in-from-bottom-5">
      <div className="bg-gray-900 text-white p-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold flex items-center gap-2">
          <UploadCloud className="w-4 h-4" />
          Uploading {
            uploads.filter((u) => u.status === "uploading").length
          }{" "}
          items
        </h3>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 text-gray-400 hover:text-white"
          onClick={() => setUploads([])}
        >
          <X className="w-3.5 h-3.5" />
        </Button>
      </div>
      <div className="max-h-64 overflow-y-auto p-2">
        {uploads.map((upload) => (
          <div key={upload.id} className="p-2 flex items-center gap-3">
            <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded text-gray-500">
              <FileIcon className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-gray-900 dark:text-gray-50 truncate">
                {upload.name}
              </p>
              {upload.status === "uploading" ? (
                <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-1.5 mt-1.5 overflow-hidden">
                  <div
                    className="bg-primary-500 h-1.5 rounded-full transition-all duration-300"
                    style={{ width: `${upload.progress}%` }}
                  ></div>
                </div>
              ) : upload.status === "completed" ? (
                <p className="text-[10px] text-emerald-600 font-medium flex items-center gap-1 mt-1">
                  <CheckCircle className="w-3 h-3" /> Completed
                </p>
              ) : (
                <p className="text-[10px] text-red-600 font-medium mt-1">
                  Failed
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
