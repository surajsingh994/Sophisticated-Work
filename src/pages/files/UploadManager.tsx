import React, { useState, useEffect } from "react";
import { UploadCloud, X, CheckCircle, File as FileIcon } from "lucide-react";
import { Button } from "../../components/ui/button";
import { cn } from "../../lib/utils";
import { useFile } from "../../contexts/FileContext";

interface UploadTask {
  id: string;
  name: string;
  progress: number;
  status: "uploading" | "completed" | "error";
}

export function UploadManager() {
  const [uploads, setUploads] = useState<UploadTask[]>([]);
  const { addFile } = useFile();

  // Listen for custom events to trigger upload simulation
  useEffect(() => {
    const handleUpload = (e: CustomEvent<{ files: File[] }>) => {
      const newUploads = e.detail.files.map((f) => ({
        id: Math.random().toString(36).substr(2, 9),
        name: f.name,
        progress: 0,
        status: "uploading" as const,
      }));
      setUploads((prev) => [...prev, ...newUploads]);
    };

    window.addEventListener("simulated-upload" as any, handleUpload);
    return () =>
      window.removeEventListener("simulated-upload" as any, handleUpload);
  }, []);

  // Simulate progress
  useEffect(() => {
    const uploadingTasks = uploads.filter((u) => u.status === "uploading");
    if (uploadingTasks.length === 0) return;

    const interval = setInterval(() => {
      setUploads((prev) =>
        prev.map((u) => {
          if (u.status !== "uploading") return u;
          const nextProgress = u.progress + Math.random() * 20;
          if (nextProgress >= 100) {
            // Add to FileContext when done
            addFile({
              id: u.id,
              name: u.name,
              folderId: undefined,
              workspaceId: "ws-1",
              ownerId: "usr-1",
              size: 1024 * 1024 * Math.random() * 10,
              mimeType: "application/octet-stream",
              extension: u.name.split(".").pop() || "unknown",
              url: "#",
              category: "Others",
              tags: [],
              isStarred: false,
              isArchived: false,
              inTrash: false,
              version: 1,
              lastModifiedById: "usr-1",
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            });
            return { ...u, progress: 100, status: "completed" };
          }
          return { ...u, progress: nextProgress };
        }),
      );
    }, 500);

    return () => clearInterval(interval);
  }, [uploads, addFile]);

  if (uploads.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 w-80 bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden z-50 animate-in slide-in-from-bottom-5">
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
            <div className="p-2 bg-gray-100 rounded text-gray-500">
              <FileIcon className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-gray-900 truncate">
                {upload.name}
              </p>
              {upload.status === "uploading" ? (
                <div className="w-full bg-gray-100 rounded-full h-1.5 mt-1.5 overflow-hidden">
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
