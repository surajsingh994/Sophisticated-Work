import { useAuth } from "../../contexts/AuthContext";
import { formatAppDate } from "../../lib/dateUtils";
import React, { useState, useMemo } from "react";
import type { Project, FileAsset, Folder } from "../../types";
import { useFile } from "../../contexts/FileContext";
import { FilePreview } from "../files/FilePreview";
import { Button } from "../../components/ui/button";
import { FolderModal } from "../../components/files/FolderModal";
import { UploadCloud, FolderPlus, Folder as FolderIcon, File as FileIcon, Image as ImageIcon, FileText, Video, MoreHorizontal, Download, Trash2, Clock, Search, LayoutGrid, List, ChevronRight, Edit2, Copy, Move, Archive } from "lucide-react";
import { cn } from "../../lib/utils";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from "../../components/ui/dropdown-menu";

interface ProjectFilesProps {
  project: Project;
}

function getFileIcon(mimeType: string, extension: string) {
  if (mimeType.startsWith("image/")) return ImageIcon;
  if (mimeType.startsWith("video/")) return Video;
  if (mimeType === "application/pdf") return FileText;
  return FileIcon;
}

function formatBytes(bytes: number, decimals = 2) {
  if (!+bytes) return "0 Bytes";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

export function ProjectFiles({ project }: ProjectFilesProps) {
  const { user } = useAuth();
  const { files, folders, addFolder, updateFolder, deleteFolder, archiveFolder, deleteFile } = useFile();
  const [previewFile, setPreviewFile] = useState<FileAsset | null>(null);
  
  // State
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [sortBy, setSortBy] = useState<"name" | "newest" | "oldest" | "updated">("newest");
  
  // Modals
  const [isFolderModalOpen, setIsFolderModalOpen] = useState(false);
  const [editingFolder, setEditingFolder] = useState<Folder | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Filter lists based on project
  const projectFiles = files.filter(f => f.projectId === project.id && !f.inTrash);
  const projectFolders = folders.filter(f => f.projectId === project.id && !f.isDeleted && !f.isArchived);

  // Current view logic
  const displayedFolders = useMemo(() => {
    let result = projectFolders.filter(f => {
      // If searching, ignore hierarchy and show matching
      if (searchQuery) {
        return f.folderName.toLowerCase().includes(searchQuery.toLowerCase());
      }
      // Otherwise respect hierarchy
      return (f.parentFolderId || "") === (currentFolderId || "");
    });

    result.sort((a, b) => {
      if (sortBy === "name") return a.folderName.localeCompare(b.folderName);
      if (sortBy === "newest") return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      if (sortBy === "oldest") return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      if (sortBy === "updated") return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      return 0;
    });

    return result;
  }, [projectFolders, currentFolderId, searchQuery, sortBy]);

  const displayedFiles = useMemo(() => {
    let result = projectFiles.filter(f => {
      if (searchQuery) return f.name.toLowerCase().includes(searchQuery.toLowerCase());
      return (f.folderId || "") === (currentFolderId || "");
    });
    return result;
  }, [projectFiles, currentFolderId, searchQuery]);

  // Breadcrumbs
  const breadcrumbs = useMemo(() => {
    const crumbs: Folder[] = [];
    let currentId = currentFolderId;
    while (currentId) {
      const folder = projectFolders.find(f => f.folderId === currentId);
      if (folder) {
        crumbs.unshift(folder);
        currentId = folder.parentFolderId || null;
      } else {
        break;
      }
    }
    return crumbs;
  }, [currentFolderId, projectFolders]);

  const handleUpload = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.multiple = true;
    input.onchange = (e) => {
      const selectedFiles = Array.from((e.target as HTMLInputElement).files || []);
      if (selectedFiles.length > 0) {
        window.dispatchEvent(
          new CustomEvent("simulated-upload", { 
            detail: { 
              files: selectedFiles, 
              projectId: project.id,
              folderId: currentFolderId || ""
            } 
          })
        );
      }
    };
    input.click();
  };

  const handleSaveFolder = async (folderData: Partial<Folder>) => {
    if (editingFolder) {
      await updateFolder(editingFolder.folderId, folderData);
    } else {
      await addFolder({
        ...folderData,
        projectId: project.id,
        parentFolderId: folderData.parentFolderId || currentFolderId || ""
      });
    }
  };

  const getFolderColorClass = (color?: string) => {
    switch (color) {
      case "blue": return "text-blue-500 bg-blue-50 dark:bg-blue-900/20";
      case "purple": return "text-purple-500 bg-purple-50 dark:bg-purple-900/20";
      case "green": return "text-green-500 bg-green-50 dark:bg-green-900/20";
      case "red": return "text-red-500 bg-red-50 dark:bg-red-900/20";
      case "yellow": return "text-yellow-500 bg-yellow-50 dark:bg-yellow-900/20";
      default: return "text-gray-500 bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400";
    }
  };

  return (
    <div 
      className={cn("p-8 h-full flex flex-col animate-in fade-in duration-500 relative transition-colors", isDragging && "bg-indigo-50/50 dark:bg-indigo-900/10")}
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={(e) => { e.preventDefault(); setIsDragging(false); }}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        const droppedFiles = Array.from(e.dataTransfer.files);
        if (droppedFiles.length > 0) {
          window.dispatchEvent(
            new CustomEvent("simulated-upload", { 
              detail: { 
                files: droppedFiles, 
                projectId: project.id,
                folderId: currentFolderId || ""
              } 
            })
          );
        }
      }}
    >
      {isDragging && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-indigo-50/80 dark:bg-gray-900/80 border-4 border-dashed border-indigo-500 rounded-xl m-4">
          <div className="text-center flex flex-col items-center pointer-events-none">
            <UploadCloud className="w-16 h-16 text-indigo-500 mb-4 animate-bounce" />
            <h2 className="text-2xl font-bold text-indigo-700 dark:text-indigo-300">Drop files to upload</h2>
            <p className="text-indigo-600 dark:text-indigo-400 mt-2">Files will be added to the current folder</p>
          </div>
        </div>
      )}
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-50">Project Files</h2>
          <div className="flex items-center text-sm text-gray-500 mt-1 gap-2">
            <span className="cursor-pointer hover:text-indigo-600 font-medium" onClick={() => setCurrentFolderId(null)}>
              Root
            </span>
            {breadcrumbs.map(crumb => (
              <React.Fragment key={crumb.folderId}>
                <ChevronRight className="w-3.5 h-3.5" />
                <span 
                  className="cursor-pointer hover:text-indigo-600 font-medium truncate max-w-[120px]"
                  onClick={() => setCurrentFolderId(crumb.folderId)}
                >
                  {crumb.folderName}
                </span>
              </React.Fragment>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text"
              placeholder="Search files and folders..."
              className="pl-9 pr-4 py-2 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 w-64"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
          
          <div className="flex border rounded-md bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 p-0.5">
            <Button variant="ghost" size="icon" className={cn("h-8 w-8 rounded-sm", viewMode === "grid" && "bg-gray-100 dark:bg-gray-800")} onClick={() => setViewMode("grid")}>
              <LayoutGrid className="w-4 h-4 text-gray-600" />
            </Button>
            <Button variant="ghost" size="icon" className={cn("h-8 w-8 rounded-sm", viewMode === "list" && "bg-gray-100 dark:bg-gray-800")} onClick={() => setViewMode("list")}>
              <List className="w-4 h-4 text-gray-600" />
            </Button>
          </div>

          <Button variant="outline" onClick={() => { setEditingFolder(null); setIsFolderModalOpen(true); }}>
            <FolderPlus className="w-4 h-4 mr-2" />
            New Folder
          </Button>
          <Button onClick={handleUpload}>
            <UploadCloud className="w-4 h-4 mr-2" />
            Upload File
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Folders */}
        {displayedFolders.length > 0 && (
          <div className="mb-8">
            <h3 className="text-sm font-medium text-gray-900 dark:text-gray-50 mb-4">Folders</h3>
            
            {viewMode === "grid" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {displayedFolders.map(folder => (
                  <div 
                    key={folder.folderId} 
                    className="bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex flex-col group cursor-pointer hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors"
                    onClick={() => setCurrentFolderId(folder.folderId)}
                  >
                     <div className="flex justify-between items-start">
                       <div className={cn("p-2 rounded-lg", getFolderColorClass(folder.folderColor))}>
                         <FolderIcon className="w-6 h-6" fill="currentColor" fillOpacity={0.2} />
                       </div>
                       <DropdownMenu>
                         <DropdownMenuTrigger asChild>
                           <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
                             <MoreHorizontal className="w-4 h-4" />
                           </Button>
                         </DropdownMenuTrigger>
                         <DropdownMenuContent align="end" className="w-48">
                           <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setEditingFolder(folder); setIsFolderModalOpen(true); }}>
                             <Edit2 className="w-4 h-4 mr-2" /> Rename
                           </DropdownMenuItem>
                           <DropdownMenuItem onClick={(e) => { e.stopPropagation(); archiveFolder(folder.folderId); }}>
                             <Archive className="w-4 h-4 mr-2" /> Archive
                           </DropdownMenuItem>
                           <DropdownMenuSeparator />
                           <DropdownMenuItem className="text-red-600 focus:text-red-600 focus:bg-red-50" onClick={(e) => { e.stopPropagation(); deleteFolder(folder.folderId); }}>
                             <Trash2 className="w-4 h-4 mr-2" /> Delete
                           </DropdownMenuItem>
                         </DropdownMenuContent>
                       </DropdownMenu>
                     </div>
                     <div className="mt-4">
                       <h4 className="font-medium text-gray-900 dark:text-gray-50 text-sm truncate">{folder.folderName}</h4>
                       <div className="flex justify-between items-center mt-1">
                         <p className="text-xs text-gray-500">
                           {projectFolders.filter(f => f.parentFolderId === folder.folderId).length} folders, {projectFiles.filter(f => f.folderId === folder.folderId).length} files
                         </p>
                       </div>
                     </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-500">
                      <th className="py-3 px-4">Name</th>
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {displayedFolders.map(folder => (
                      <tr key={folder.folderId} className="hover:bg-gray-50 dark:bg-gray-800 transition-colors group cursor-pointer" onClick={() => setCurrentFolderId(folder.folderId)}>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className={cn("p-1.5 rounded-md", getFolderColorClass(folder.folderColor))}>
                              <FolderIcon className="w-4 h-4" />
                            </div>
                            <span className="font-medium text-gray-900 dark:text-gray-50 text-sm">{folder.folderName}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-500">{formatAppDate(folder.createdAt, user)}</td>
                        <td className="py-3 px-4 text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100" onClick={e => e.stopPropagation()}>
                                <MoreHorizontal className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setEditingFolder(folder); setIsFolderModalOpen(true); }}>
                                <Edit2 className="w-4 h-4 mr-2" /> Rename
                              </DropdownMenuItem>
                              <DropdownMenuItem className="text-red-600" onClick={(e) => { e.stopPropagation(); deleteFolder(folder.folderId); }}>
                                <Trash2 className="w-4 h-4 mr-2" /> Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Files */}
        <div>
          <h3 className="text-sm font-medium text-gray-900 dark:text-gray-50 mb-4">Files</h3>
          {displayedFiles.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-gray-900 rounded-xl border border-dashed border-gray-300 dark:border-gray-600">
              <UploadCloud className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-50">No files here</h3>
              <p className="text-gray-500 mt-2 mb-4">Upload files to this folder to organize your work.</p>
              <Button onClick={handleUpload}>Upload File</Button>
            </div>
          ) : (
            <div className={cn(
              "bg-white dark:bg-gray-900 rounded-xl overflow-hidden",
              viewMode === "list" ? "border border-gray-200 dark:border-gray-700" : ""
            )}>
              {viewMode === "grid" ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {displayedFiles.map(file => {
                    const Icon = getFileIcon(file.mimeType, file.extension);
                    return (
                      <div 
                        key={file.id} 
                        className="group flex flex-col bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-3 hover:border-indigo-300 cursor-pointer shadow-sm transition-all"
                        onClick={() => setPreviewFile(file)}
                      >
                        <div className="flex justify-between items-start mb-3">
                          <Icon className="w-8 h-8 text-indigo-500 opacity-80" />
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100" onClick={e => e.stopPropagation()}>
                                <MoreHorizontal className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem className="text-red-600" onClick={(e) => { e.stopPropagation(); deleteFile(file.id); }}>
                                <Trash2 className="w-4 h-4 mr-2" /> Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                        <p className="font-medium text-sm text-gray-900 dark:text-gray-50 truncate" title={file.name}>{file.name}</p>
                        <p className="text-xs text-gray-500 mt-1">{formatBytes(file.size)}</p>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-500">
                      <th className="py-3 px-4">Name</th>
                      <th className="py-3 px-4">Size</th>
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {displayedFiles.map(file => {
                      const Icon = getFileIcon(file.mimeType, file.extension);
                      return (
                        <tr key={file.id} className="hover:bg-gray-50 dark:bg-gray-800 transition-colors group cursor-pointer" onClick={() => setPreviewFile(file)}>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <Icon className="w-5 h-5 text-gray-400" />
                              <span className="font-medium text-gray-900 dark:text-gray-50 text-sm">{file.name}</span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-500">{formatBytes(file.size)}</td>
                          <td className="py-3 px-4 text-sm text-gray-500">{formatAppDate(file.createdAt, user)}</td>
                          <td className="py-3 px-4 text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100" onClick={e => e.stopPropagation()}>
                                  <MoreHorizontal className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem className="text-red-600" onClick={(e) => { e.stopPropagation(); deleteFile(file.id); }}>
                                  <Trash2 className="w-4 h-4 mr-2" /> Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
      </div>
      
      <FolderModal 
        isOpen={isFolderModalOpen} 
        onClose={() => { setIsFolderModalOpen(false); setEditingFolder(null); }}
        onSave={handleSaveFolder}
        initialData={editingFolder || { parentFolderId: currentFolderId || "" }}
        title={editingFolder ? "Edit Folder" : "Create New Folder"}
        folders={projectFolders}
      />

      {previewFile && (
        <FilePreview file={previewFile} onClose={() => setPreviewFile(null)} />
      )}
    </div>
  );
}
