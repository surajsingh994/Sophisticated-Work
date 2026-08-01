import { ConfirmModal } from "../../components/ui/confirm-modal";
import { useAuth } from "../../contexts/AuthContext";
import { formatAppDate } from "../../lib/dateUtils";
import React, { useState } from "react";
import { useFile } from "../../contexts/FileContext";
import { Trash2, AlertCircle, RotateCcw, XCircle, File as FileIcon, Folder as FolderIcon } from "lucide-react";
import { Button } from "../../components/ui/button";

export function Trash({ viewMode }: { viewMode: "grid" | "list" }) {
  const { user } = useAuth();
  const { files, folders, restoreFile, permanentDeleteFile, emptyTrash, restoreFolder, permanentDeleteFolder } = useFile();
  
  const [confirmState, setConfirmState] = useState<{isOpen: boolean, action: () => void, title: string, message: string}>({
    isOpen: false,
    action: () => {},
    title: "",
    message: ""
  });

  const trashedFiles = files.filter((f) => f.inTrash);
  const trashedFolders = folders.filter((f) => f.isDeleted);
  
  const isEmpty = trashedFiles.length === 0 && trashedFolders.length === 0;

  if (isEmpty) {
    return (
      <div className="text-center py-20 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 border-dashed rounded-xl">
        <Trash2 className="w-12 h-12 text-gray-300 mx-auto mb-4" />
        <h3 className="text-base font-medium text-gray-900 dark:text-gray-50">Trash is empty</h3>
        <p className="text-sm text-gray-500 mt-1">
          Files and folders in trash will be permanently deleted after 30 days.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start gap-3 text-amber-800">
        <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
        <div>
          <h4 className="font-medium text-sm">
            Items in trash are deleted forever after 30 days
          </h4>
          <p className="text-xs mt-1 text-amber-700/80">
            You can restore them before the time is up or permanently delete
            them now.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setConfirmState({
            isOpen: true,
            action: emptyTrash,
            title: "Empty Trash",
            message: "Are you sure you want to permanently delete all items in the trash? This cannot be undone."
          })}
          className="ml-auto bg-white dark:bg-gray-900 border-amber-200 text-amber-700 hover:bg-amber-100"
        >
          Empty Trash
        </Button>
      </div>

      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-700">
              <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Name
              </th>
              <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Deleted Date
              </th>
              <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {trashedFolders.map((folder) => (
              <tr
                key={folder.folderId}
                className="hover:bg-gray-50 dark:bg-gray-800 transition-colors group"
              >
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-1.5 rounded-md bg-gray-100 dark:bg-gray-800 text-gray-500">
                      <FolderIcon className="w-4 h-4" />
                    </div>
                    <span className="font-medium text-gray-900 dark:text-gray-50 line-through text-gray-500">
                      {folder.folderName}
                    </span>
                  </div>
                </td>
                <td className="p-4 text-sm text-gray-500">
                  {formatAppDate(folder.updatedAt, user)}
                </td>
                <td className="p-4 text-right">
                  <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 text-gray-500 hover:text-primary-600 hover:bg-primary-50"
                      onClick={() => restoreFolder(folder.folderId)}
                    >
                      <RotateCcw className="w-4 h-4 mr-1.5" /> Restore
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 text-gray-400 hover:text-red-600 hover:bg-red-50"
                      onClick={() => setConfirmState({
                        isOpen: true,
                        action: () => permanentDeleteFolder(folder.folderId),
                        title: "Delete Folder",
                        message: `Are you sure you want to permanently delete "${folder.folderName}"?`
                      })}
                    >
                      <XCircle className="w-4 h-4 mr-1.5" /> Delete Forever
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
            
            {trashedFiles.map((file) => (
              <tr
                key={file.id}
                className="hover:bg-gray-50 dark:bg-gray-800 transition-colors group"
              >
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-1.5 rounded-md bg-gray-100 dark:bg-gray-800 text-gray-500">
                      <FileIcon className="w-4 h-4" />
                    </div>
                    <span className="font-medium text-gray-900 dark:text-gray-50 line-through text-gray-500">
                      {file.name}
                    </span>
                  </div>
                </td>
                <td className="p-4 text-sm text-gray-500">
                  {file.deletedAt ? formatAppDate(file.deletedAt, user) : 'Unknown'}
                </td>
                <td className="p-4 text-right">
                  <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 text-gray-500 hover:text-primary-600 hover:bg-primary-50"
                      onClick={() => restoreFile(file.id)}
                    >
                      <RotateCcw className="w-4 h-4 mr-1.5" /> Restore
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 text-gray-400 hover:text-red-600 hover:bg-red-50"
                      onClick={() => setConfirmState({
                        isOpen: true,
                        action: () => permanentDeleteFile(file.id),
                        title: "Delete File",
                        message: `Are you sure you want to permanently delete "${file.name}"?`
                      })}
                    >
                      <XCircle className="w-4 h-4 mr-1.5" /> Delete Forever
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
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
