import { useAuth } from "../../contexts/AuthContext";
import { formatAppDate } from "../../lib/dateUtils";
import React from "react";
import {
  X,
  Download,
  Share2,
  Info,
  Star,
  Trash2,
  Maximize2,
  MoreHorizontal,
  Image as ImageIcon,
  Video,
  FileText,
  File as FileIcon
} from "lucide-react";
import type { FileAsset } from "../../types";
import { Button } from "../../components/ui/button";
import { cn } from "../../lib/utils";
import { useFile } from "../../contexts/FileContext";

interface FilePreviewProps {
  file: FileAsset;
  onClose: () => void;
}

export function FilePreview({ file, onClose }: FilePreviewProps) {
  const { user } = useAuth();

  const { updateFile, deleteFile } = useFile();
  const [showMetadata, setShowMetadata] = React.useState(false);

  function formatBytes(bytes: number, decimals = 2) {
    if (!+bytes) return "0 Bytes";
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ["Bytes", "KB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
  }

  return (
    <div className="fixed inset-0 z-50 flex bg-gray-900/95 animate-in fade-in duration-200">
      <div className="flex-1 flex flex-col relative h-full">
        {/* Header */}
        <div className="h-16 px-4 flex items-center justify-between text-white border-b border-gray-800 shrink-0">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </Button>
            <div>
              <h2 className="text-sm font-medium">{file.name}</h2>
              <p className="text-xs text-gray-400">Version {file.version}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className={cn(
                "text-gray-400 hover:text-white",
                file.isStarred && "text-amber-400",
              )}
              onClick={() =>
                updateFile(file.id, { isStarred: !file.isStarred })
              }
            >
              <Star
                className={cn("w-5 h-5", file.isStarred && "fill-amber-400")}
              />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="text-gray-400 hover:text-white"
            >
              <Share2 className="w-5 h-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="text-gray-400 hover:text-white"
              onClick={() => {
                if (file.url) {
                  window.open(file.url, "_blank");
                }
              }}
            >
              <Download className="w-5 h-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className={cn(
                "text-gray-400 hover:text-white",
                showMetadata && "bg-gray-800 text-white",
              )}
              onClick={() => setShowMetadata(!showMetadata)}
            >
              <Info className="w-5 h-5" />
            </Button>
            <div className="w-px h-6 bg-gray-800 mx-2" />
            <Button
              variant="ghost"
              size="icon"
              className="text-gray-400 hover:text-white"
              onClick={() => {
                deleteFile(file.id);
                onClose();
              }}
            >
              <Trash2 className="w-5 h-5" />
            </Button>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center p-8 overflow-hidden relative">
          {file.mimeType.startsWith("image/") ? (
            <div className="bg-gray-800/50 w-full h-full rounded-lg border border-gray-700/50 flex items-center justify-center relative overflow-hidden">
              {file.url ? (
                <img
                  src={file.url || undefined}
                  alt={file.name}
                  className="max-w-full max-h-full object-contain"
                />
              ) : (
                <div className="text-gray-500 flex flex-col items-center">
                  <ImageIcon className="w-16 h-16 mb-4 opacity-50" />
                  <p>Image Preview: {file.name}</p>
                </div>
              )}
            </div>
          ) : file.mimeType.startsWith("video/") ? (
            <div className="bg-gray-800/50 w-full h-full rounded-lg border border-gray-700/50 flex items-center justify-center relative overflow-hidden">
              {file.url ? (
                <video
                  src={file.url || undefined}
                  controls
                  className="max-w-full max-h-full"
                />
              ) : (
                <div className="text-gray-500 flex flex-col items-center">
                  <Video className="w-16 h-16 mb-4 opacity-50" />
                  <p>Video Player: {file.name}</p>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-gray-800/50 w-full h-full max-w-4xl rounded-lg border border-gray-700/50 flex items-center justify-center">
              <div className="text-center text-gray-400">
                <FileText className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p className="font-medium text-white mb-1">
                  No preview available
                </p>
                <p className="text-sm">
                  Download the file to view its contents.
                </p>
                <Button 
                  className="mt-6 bg-primary-600 text-white"
                  onClick={() => {
                    if (file.url) window.open(file.url, "_blank");
                  }}
                >
                  <Download className="w-4 h-4 mr-2" /> Download File
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Metadata Panel */}
      {showMetadata && (
        <div className="w-80 bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-700 h-full overflow-y-auto shrink-0 animate-in slide-in-from-right-10">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-semibold text-gray-900 dark:text-gray-50">Details</h3>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setShowMetadata(false)}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
          <div className="p-5 space-y-6">
            <div>
              <div className="aspect-square bg-gray-100 dark:bg-gray-800 rounded-lg mb-4 flex items-center justify-center">
                <FileIcon className="w-12 h-12 text-gray-400" />
              </div>
              <h4 className="font-medium text-gray-900 dark:text-gray-50 break-words">
                {file.name}
              </h4>
              <p className="text-xs text-gray-500 uppercase mt-1">
                {file.extension} • {formatBytes(file.size)}
              </p>
            </div>

            <div className="space-y-3">
              <h5 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Properties
              </h5>

              <div className="grid grid-cols-2 gap-2 text-sm">
                <span className="text-gray-500">Modified</span>
                <span className="text-gray-900 dark:text-gray-50 text-right">
                  {formatAppDate(file.updatedAt, user)}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <span className="text-gray-500">Created</span>
                <span className="text-gray-900 dark:text-gray-50 text-right">
                  {formatAppDate(file.createdAt, user)}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <span className="text-gray-500">Version</span>
                <span className="text-gray-900 dark:text-gray-50 text-right">
                  v{file.version}.0
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <h5 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Tags
              </h5>
              <div className="flex flex-wrap gap-1.5">
                {file.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded text-xs font-medium"
                  >
                    {tag}
                  </span>
                ))}
                <button className="px-2 py-1 border border-dashed border-gray-300 dark:border-gray-600 text-gray-500 rounded text-xs font-medium hover:bg-gray-50 dark:bg-gray-800">
                  + Add Tag
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <h5 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Description
              </h5>
              <textarea
                className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-md p-2 min-h-[80px] focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                placeholder="Add a description..."
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
