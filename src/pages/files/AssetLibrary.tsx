import React, { useState } from "react";
import { useFile } from "../../contexts/FileContext";
import type { FileCategory, FileAsset } from "../../types";
import { cn } from "../../lib/utils";
import {
  Image as ImageIcon,
  Video,
  FileText,
  LayoutTemplate,
  Star,
  Download,
  MoreHorizontal,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { FilePreview } from "./FilePreview";

export function AssetLibrary({ viewMode }: { viewMode: "grid" | "list" }) {
  const { files, downloadFile } = useFile();
  const [previewFile, setPreviewFile] = useState<FileAsset | null>(null);
  const assets = files.filter((f) => !f.inTrash && !f.isArchived);

  const categories: { name: FileCategory; icon: any; color: string }[] = [
    { name: "Images", icon: ImageIcon, color: "text-blue-500 bg-blue-50" },
    { name: "Videos", icon: Video, color: "text-purple-500 bg-purple-50" },
    { name: "Brand Assets", icon: Star, color: "text-amber-500 bg-amber-50" },
    {
      name: "Documents",
      icon: FileText,
      color: "text-emerald-500 bg-emerald-50",
    },
    {
      name: "Templates",
      icon: LayoutTemplate,
      color: "text-pink-500 bg-pink-50",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {categories.map((cat) => {
          const count = assets.filter((a) => a.category === cat.name).length;
          return (
            <div
              key={cat.name}
              className="bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
            >
              <div
                className={cn(
                  "w-10 h-10 rounded-lg flex items-center justify-center mb-3",
                  cat.color,
                )}
              >
                <cat.icon className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-gray-50">{cat.name}</h3>
              <p className="text-sm text-gray-500 mt-0.5">{count} assets</p>
            </div>
          );
        })}
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-50 uppercase tracking-wider">
            All Assets
          </h2>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-5 gap-4">
          {assets.map((asset) => (
            <div
              key={asset.id}
              className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-all overflow-hidden group cursor-pointer"
              onClick={() => setPreviewFile(asset)}
            >
              <div className="aspect-square bg-gray-100 dark:bg-gray-800 relative group flex items-center justify-center">
                {asset.mimeType.startsWith("image/") ? (
                  <ImageIcon className="w-12 h-12 text-gray-400" />
                ) : (
                  <FileText className="w-12 h-12 text-gray-400" />
                )}

                <div className="absolute inset-0 bg-gray-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    className="bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-50 hover:bg-gray-100 dark:bg-gray-800"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPreviewFile(asset);
                    }}
                  >
                    Preview
                  </Button>
                </div>

                <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    variant="secondary"
                    size="icon"
                    className="h-7 w-7 bg-white dark:bg-gray-900 shadow-sm hover:bg-gray-50 dark:bg-gray-800"
                    onClick={(e) => {
                      e.stopPropagation();
                      downloadFile(asset);
                    }}
                  >
                    <Download className="w-3.5 h-3.5 text-gray-700 dark:text-gray-300" />
                  </Button>
                  <Button
                    variant="secondary"
                    size="icon"
                    className="h-7 w-7 bg-white dark:bg-gray-900 shadow-sm hover:bg-gray-50 dark:bg-gray-800"
                    onClick={(e) => {
                      e.stopPropagation();
                    }}
                  >
                    <MoreHorizontal className="w-3.5 h-3.5 text-gray-700 dark:text-gray-300" />
                  </Button>
                </div>

                <div className="absolute bottom-2 left-2 flex gap-1">
                  {asset.tags.slice(0, 2).map((tag) => (
                    <span
                      key={tag}
                      className="text-[10px] font-medium bg-black/60 text-white px-1.5 py-0.5 rounded backdrop-blur-sm"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              <div className="p-3">
                <h3
                  className="font-medium text-sm text-gray-900 dark:text-gray-50 truncate"
                  title={asset.name}
                >
                  {asset.name}
                </h3>
                <p className="text-xs text-gray-500 mt-1 uppercase">
                  {asset.extension}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
      {previewFile && (
        <FilePreview file={previewFile} onClose={() => setPreviewFile(null)} />
      )}
    </div>
  );
}
