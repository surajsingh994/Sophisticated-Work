import React, { useRef } from "react";
import { useCollaboration } from "../../contexts/CollaborationContext";
import type { Attachment } from "../../types";
import { Button } from "../ui/button";
import {
  Paperclip,
  Download,
  Trash2,
  File,
  Image as ImageIcon,
  FileText,
  UploadCloud,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { cn } from "../../lib/utils";

interface FileAttachmentListProps {
  taskId: string;
}

export function FileAttachmentList({ taskId }: FileAttachmentListProps) {
  const { getTaskAttachments, addAttachment, deleteAttachment } =
    useCollaboration();
  const attachments = getTaskAttachments(taskId);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      Array.from(e.target.files).forEach((file) => {
        addAttachment(taskId, file);
      });
      // reset input
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith("image/")) return ImageIcon;
    if (mimeType.startsWith("text/") || mimeType.includes("pdf"))
      return FileText;
    return File;
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-gray-900 dark:text-gray-50 font-semibold">
          <Paperclip className="w-4 h-4 text-gray-500" /> Attachments
        </div>
        <Button
          variant="outline"
          size="sm"
          className="h-7 text-xs gap-1"
          onClick={() => fileInputRef.current?.click()}
        >
          <UploadCloud className="w-3.5 h-3.5" />
          Upload File
        </Button>
        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          multiple
          onChange={handleFileChange}
        />
      </div>

      {attachments.length === 0 ? (
        <div
          className="border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl p-8 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-gray-50 dark:bg-gray-800 transition-colors"
          onClick={() => fileInputRef.current?.click()}
        >
          <UploadCloud className="w-8 h-8 text-gray-300 mb-2" />
          <p className="text-sm font-medium text-gray-900 dark:text-gray-50">
            Drag & drop files here
          </p>
          <p className="text-xs text-gray-500">or click to browse</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {attachments.map((attachment) => {
            const Icon = getFileIcon(attachment.mimeType);

            return (
              <div
                key={attachment.id}
                className="flex items-center gap-3 p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-gray-300 dark:border-gray-600 transition-colors group bg-white dark:bg-gray-900"
              >
                <div className="w-10 h-10 rounded bg-gray-100 dark:bg-gray-800 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-gray-500" />
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-50 truncate">
                    {attachment.filename}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-gray-500 mt-0.5">
                    <span>{formatSize(attachment.size)}</span>
                    <span>•</span>
                    <span>
                      {formatDistanceToNow(new Date(attachment.createdAt), {
                        addSuffix: true,
                      })}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-gray-500 hover:text-gray-900 dark:text-gray-50 rounded"
                    asChild
                  >
                    <a
                      href={attachment.url}
                      download={attachment.filename}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Download className="w-4 h-4" />
                    </a>
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-gray-500 hover:text-danger hover:bg-red-50 rounded"
                    onClick={() => deleteAttachment(attachment.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
