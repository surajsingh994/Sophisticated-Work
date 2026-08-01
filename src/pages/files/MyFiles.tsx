import { useAuth } from "../../contexts/AuthContext";
import { formatAppDate } from "../../lib/dateUtils";
import React, { useState } from "react";
import { useFile } from "../../contexts/FileContext";
import {
  Folder as FolderIcon,
  FileText,
  Image as ImageIcon,
  Video,
  File,
  MoreHorizontal,
  Download,
  Share2,
  Star,
  Trash2,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { cn } from "../../lib/utils";
import type { FileAsset, Folder } from "../../types";
import { FilePreview } from "./FilePreview";
import { ConfirmModal } from "../../components/ui/confirm-modal";

interface MyFilesProps {
  viewMode: "grid" | "list";
  filter: "all" | "recent" | "favorites";
}

function getFileIcon(mimeType: string, extension: string) {
  if (mimeType.startsWith("image/")) return ImageIcon;
  if (mimeType.startsWith("video/")) return Video;
  if (mimeType === "application/pdf") return FileText;
  return File;
}

function getFileColor(mimeType: string) {
  if (mimeType.startsWith("image/")) return "text-blue-500 bg-blue-50";
  if (mimeType.startsWith("video/")) return "text-purple-500 bg-purple-50";
  if (mimeType === "application/pdf") return "text-red-500 bg-red-50";
  return "text-gray-500 bg-gray-50 dark:bg-gray-800";
}

function formatBytes(bytes: number, decimals = 2) {
  if (!+bytes) return "0 Bytes";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

export function MyFiles({ viewMode, filter }: MyFilesProps) {
  const { user } = useAuth();
  const [isFolderModalOpen, setIsFolderModalOpen] = useState(false);
  const [editingFolder, setEditingFolder] = useState<Folder | null>(null);

  const { folders, files, updateFile, deleteFile, downloadFile, deleteFolder, updateFolder } = useFile();
  const [previewFile, setPreviewFile] = useState<FileAsset | null>(null);
  const [confirmState, setConfirmState] = useState<{isOpen: boolean, action: () => void, title: string, message: string}>({
    isOpen: false,
    action: () => {},
    title: "",
    message: ""
  });

  const displayFolders = folders.filter((f) => !f.isArchived && !f.parentFolderId);

  let displayFiles = files.filter((f) => !f.inTrash && !f.isArchived);
  if (filter === "favorites") {
    displayFiles = displayFiles.filter((f) => f.isStarred);
  } else if (filter === "recent") {
    displayFiles = displayFiles
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      )
      .slice(0, 10);
  }

  const FolderGrid = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
      {displayFolders.map((folder) => (
        <div
          key={folder.folderId}
          className="bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm hover:border-primary-300 hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-start justify-between mb-3">
            <div
              className={cn("p-2 rounded-lg", "bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300")}
              style={{
                color: folder.folderColor,
                backgroundColor: folder.folderColor ? `${folder.folderColor}15` : undefined,
              }}
            >
              <FolderIcon
                className="w-6 h-6"
                fill="currentColor"
                strokeOpacity={0.2}
              />
            </div>
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={(e) => {
                  e.stopPropagation();
                  setEditingFolder(folder); setIsFolderModalOpen(true);
                }}
              >
                <FileText className="w-4 h-4 text-gray-500" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={(e) => {
                  e.stopPropagation();
                  if (confirm(`Are you sure you want to delete folder "${folder.folderName}"?`)) {
                    deleteFolder(folder.folderId);
                  }
                }}
              >
                <Trash2 className="w-4 h-4 text-red-500" />
              </Button>
            </div>
          </div>
          <h3 className="font-medium text-gray-900 dark:text-gray-50 truncate">{folder.folderName}</h3>
          <p className="text-xs text-gray-500 mt-1">
            {files.filter(f => f.folderId === folder.folderId).length} items • {formatBytes(files.filter(f => f.folderId === folder.folderId).reduce((acc, f) => acc + f.size, 0))}
          </p>
        </div>
      ))}
    </div>
  );

  const FileGrid = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
      {displayFiles.map((file) => {
        const Icon = getFileIcon(file.mimeType, file.extension);
        const colorClass = getFileColor(file.mimeType);

        return (
          <div
            key={file.id}
            className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow group overflow-hidden cursor-pointer"
            onClick={() => setPreviewFile(file)}
          >
            <div className="h-32 bg-gray-50 dark:bg-gray-800 flex items-center justify-center relative border-b border-gray-100">
              <Icon
                className={cn("w-12 h-12 opacity-50", colorClass.split(" ")[0])}
              />

              <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button
                  variant="secondary"
                  size="icon"
                  className="h-7 w-7 bg-white dark:bg-gray-900/80 backdrop-blur hover:bg-white dark:bg-gray-900 shadow-sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    updateFile(file.id, { isStarred: !file.isStarred });
                  }}
                >
                  <Star
                    className={cn(
                      "w-3.5 h-3.5",
                      file.isStarred
                        ? "fill-amber-400 text-amber-400"
                        : "text-gray-500",
                    )}
                  />
                </Button>
                <Button
                  variant="secondary"
                  size="icon"
                  className="h-7 w-7 bg-white dark:bg-gray-900/80 backdrop-blur hover:bg-white dark:bg-gray-900 shadow-sm"
                  onClick={(e) => {
                    e.stopPropagation();
                  }}
                >
                  <MoreHorizontal className="w-3.5 h-3.5 text-gray-500" />
                </Button>
              </div>
            </div>
            <div className="p-3">
              <h3
                className="font-medium text-sm text-gray-900 dark:text-gray-50 truncate"
                title={file.name}
              >
                {file.name}
              </h3>
              <div className="flex items-center justify-between mt-1">
                <span className="text-xs text-gray-500">
                  {formatBytes(file.size)}
                </span>
                <span className="text-xs text-gray-400 uppercase">
                  {file.extension}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );

  const FileList = () => (
    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm overflow-hidden">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100">
            <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Name
            </th>
            <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Size
            </th>
            <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Modified
            </th>
            <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {displayFolders.map((folder) => (
            <tr
              key={folder.folderId}
              className="hover:bg-gray-50 dark:bg-gray-800 transition-colors group cursor-pointer"
            >
              <td className="p-4">
                <div className="flex items-center gap-3">
                  <FolderIcon
                    className="w-5 h-5 text-gray-400"
                    fill="currentColor"
                    strokeOpacity={0.2}
                    style={{ color: folder.folderColor }}
                  />
                  <span className="font-medium text-gray-900 dark:text-gray-50">
                    {folder.folderName}
                  </span>
                </div>
              </td>
              <td className="p-4 text-sm text-gray-500">
                {formatBytes(files.filter(f => f.folderId === folder.folderId).reduce((acc, f) => acc + f.size, 0))}
              </td>
              <td className="p-4 text-sm text-gray-500">
                {formatAppDate(folder.updatedAt, user)}
              </td>
              <td className="p-4 text-right">
                <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-gray-400 hover:text-gray-600 dark:text-gray-400"
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingFolder(folder); setIsFolderModalOpen(true);
                    }}
                  >
                    <FileText className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-gray-400 hover:text-red-600 hover:bg-red-50"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm(`Are you sure you want to delete folder "${folder.folderName}"?`)) {
                        deleteFolder(folder.folderId);
                      }
                    }}
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
              </td>
            </tr>
          ))}
          {displayFiles.map((file) => {
            const Icon = getFileIcon(file.mimeType, file.extension);
            const colorClass = getFileColor(file.mimeType);

            return (
              <tr
                key={file.id}
                className="hover:bg-gray-50 dark:bg-gray-800 transition-colors group cursor-pointer"
                onClick={() => setPreviewFile(file)}
              >
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className={cn("p-1.5 rounded-md", colorClass)}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="font-medium text-gray-900 dark:text-gray-50">
                      {file.name}
                    </span>
                    {file.isStarred && (
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    )}
                  </div>
                </td>
                <td className="p-4 text-sm text-gray-500">
                  {formatBytes(file.size)}
                </td>
                <td className="p-4 text-sm text-gray-500">
                  {formatAppDate(file.updatedAt, user)}
                </td>
                <td className="p-4 text-right">
                  <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-gray-400 hover:text-gray-600 dark:text-gray-400"
                      onClick={(e) => {
                        e.stopPropagation();
                        downloadFile(file);
                      }}
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-gray-400 hover:text-gray-600 dark:text-gray-400"
                      onClick={(e) => {
                        e.stopPropagation();
                        // Share logic could be a modal
                      }}
                    >
                      <Share2 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-gray-400 hover:text-gray-600 dark:text-gray-400"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteFile(file.id);
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );

  return (
    <div>
      {filter === "all" && displayFolders.length > 0 && viewMode === "grid" && (
        <>
          <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-50 mb-4 uppercase tracking-wider">
            Folders
          </h2>
          <FolderGrid />
        </>
      )}

      {(filter === "all" || filter === "favorites" || filter === "recent") &&
        displayFiles.length > 0 &&
        viewMode === "grid" && (
          <>
            <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-50 mb-4 uppercase tracking-wider">
              Files
            </h2>
            <FileGrid />
          </>
        )}

      {viewMode === "list" && <FileList />}

      {displayFiles.length === 0 && displayFolders.length === 0 && (
        <div className="text-center py-20 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 border-dashed rounded-xl">
          <FolderIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-base font-medium text-gray-900 dark:text-gray-50">
            No files found
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            Upload files or create folders to get started.
          </p>
        </div>
      )}

      {previewFile && (
        <FilePreview file={previewFile} onClose={() => setPreviewFile(null)} />
      )}
      <ConfirmModal 
        isOpen={confirmState.isOpen}
        onClose={() => setConfirmState(prev => ({...prev, isOpen: false}))}
        onConfirm={confirmState.action}
        title={confirmState.title}
        message={confirmState.message}
        variant="danger"
        confirmText="Delete"
      />
    </div>
  );
}
