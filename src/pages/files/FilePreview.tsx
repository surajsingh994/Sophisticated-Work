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
} from "lucide-react";
import { FileAsset } from "../../types";
import { Button } from "../../components/ui/button";
import { cn } from "../../lib/utils";
import { useFile } from "../../contexts/FileContext";

interface FilePreviewProps {
  file: FileAsset;
  onClose: () => void;
}

export function FilePreview({ file, onClose }: FilePreviewProps) {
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

        {/* Content */}
        <div className="flex-1 flex items-center justify-center p-8 overflow-hidden relative">
          {file.mimeType.startsWith("image/") ? (
            <div className="bg-gray-800/50 w-full h-full rounded-lg border border-gray-700/50 flex items-center justify-center relative overflow-hidden">
              <div className="text-gray-500 flex flex-col items-center">
                <ImageIcon className="w-16 h-16 mb-4 opacity-50" />
                <p>Image Preview: {file.name}</p>
              </div>
            </div>
          ) : file.mimeType.startsWith("video/") ? (
            <div className="bg-gray-800/50 w-full h-full rounded-lg border border-gray-700/50 flex items-center justify-center relative overflow-hidden">
              <div className="text-gray-500 flex flex-col items-center">
                <VideoIcon className="w-16 h-16 mb-4 opacity-50" />
                <p>Video Player: {file.name}</p>
              </div>
            </div>
          ) : (
            <div className="bg-gray-800/50 w-full h-full max-w-4xl rounded-lg border border-gray-700/50 flex items-center justify-center">
              <div className="text-center text-gray-400">
                <FileIcon className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p className="font-medium text-white mb-1">
                  No preview available
                </p>
                <p className="text-sm">
                  Download the file to view its contents.
                </p>
                <Button className="mt-6 bg-primary-600 text-white">
                  <Download className="w-4 h-4 mr-2" /> Download File
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Metadata Panel */}
      {showMetadata && (
        <div className="w-80 bg-white border-l border-gray-200 h-full overflow-y-auto shrink-0 animate-in slide-in-from-right-10">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">Details</h3>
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
              <div className="aspect-square bg-gray-100 rounded-lg mb-4 flex items-center justify-center">
                <FileIcon className="w-12 h-12 text-gray-400" />
              </div>
              <h4 className="font-medium text-gray-900 break-words">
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
                <span className="text-gray-900 text-right">
                  {new Date(file.updatedAt).toLocaleDateString()}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <span className="text-gray-500">Created</span>
                <span className="text-gray-900 text-right">
                  {new Date(file.createdAt).toLocaleDateString()}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <span className="text-gray-500">Version</span>
                <span className="text-gray-900 text-right">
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
                    className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs font-medium"
                  >
                    {tag}
                  </span>
                ))}
                <button className="px-2 py-1 border border-dashed border-gray-300 text-gray-500 rounded text-xs font-medium hover:bg-gray-50">
                  + Add Tag
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <h5 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Description
              </h5>
              <textarea
                className="w-full text-sm border border-gray-200 rounded-md p-2 min-h-[80px] focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                placeholder="Add a description..."
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Dummy imports for Icons used in preview
function ImageIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
      <circle cx="9" cy="9" r="2" />
      <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
    </svg>
  );
}
function VideoIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m22 8-6 4 6 4V8Z" />
      <rect width="14" height="12" x="2" y="6" rx="2" ry="2" />
    </svg>
  );
}
function FileIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
      <polyline points="14 2 14 8 20 8" />
    </svg>
  );
}
