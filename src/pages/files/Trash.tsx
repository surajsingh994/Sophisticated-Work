import React from "react";
import { useFile } from "../../contexts/FileContext";
import { Trash2, AlertCircle, RotateCcw, XCircle, File } from "lucide-react";
import { Button } from "../../components/ui/button";

export function Trash({ viewMode }: { viewMode: "grid" | "list" }) {
  const { files, updateFile, permanentDeleteFile } = useFile();
  const trashedFiles = files.filter((f) => f.inTrash);

  if (trashedFiles.length === 0) {
    return (
      <div className="text-center py-20 bg-white border border-gray-200 border-dashed rounded-xl">
        <Trash2 className="w-12 h-12 text-gray-300 mx-auto mb-4" />
        <h3 className="text-base font-medium text-gray-900">Trash is empty</h3>
        <p className="text-sm text-gray-500 mt-1">
          Files in trash will be permanently deleted after 30 days.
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
          className="ml-auto bg-white border-amber-200 text-amber-700 hover:bg-amber-100"
        >
          Empty Trash
        </Button>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50/50 border-b border-gray-100">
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
          <tbody className="divide-y divide-gray-100">
            {trashedFiles.map((file) => (
              <tr
                key={file.id}
                className="hover:bg-gray-50 transition-colors group"
              >
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-1.5 rounded-md bg-gray-100 text-gray-500">
                      <File className="w-4 h-4" />
                    </div>
                    <span className="font-medium text-gray-900 line-through text-gray-500">
                      {file.name}
                    </span>
                  </div>
                </td>
                <td className="p-4 text-sm text-gray-500">
                  {new Date(file.updatedAt).toLocaleDateString()}
                </td>
                <td className="p-4 text-right">
                  <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 text-gray-500 hover:text-primary-600 hover:bg-primary-50"
                      onClick={() => updateFile(file.id, { inTrash: false })}
                    >
                      <RotateCcw className="w-4 h-4 mr-1.5" /> Restore
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 text-gray-400 hover:text-red-600 hover:bg-red-50"
                      onClick={() => permanentDeleteFile(file.id)}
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
    </div>
  );
}
