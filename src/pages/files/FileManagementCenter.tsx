import React from "react";
import {
  Routes,
  Route,
  Navigate,
  useNavigate,
  useLocation,
} from "react-router-dom";
import {
  Folder,
  HardDrive,
  Image as ImageIcon,
  Star,
  Clock,
  Trash2,
  Search,
  Filter,
  Settings,
  Plus,
  LayoutGrid,
  List,
  FolderPlus,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { cn } from "../../lib/utils";
import { MyFiles } from "./MyFiles";
import { AssetLibrary } from "./AssetLibrary";
import { StorageDashboard } from "./StorageDashboard";
import { Trash } from "./Trash";
import { useFile } from "../../contexts/FileContext";

export function FileManagementCenter() {
  const navigate = useNavigate();
  const location = useLocation();
  const [viewMode, setViewMode] = React.useState<"grid" | "list">("grid");
  const [isFolderModalOpen, setIsFolderModalOpen] = React.useState(false);
  const { folders, addFolder } = useFile();

  const tabs = [
    {
      id: "my-files",
      label: "My Files",
      path: "/files/my-files",
      icon: Folder,
    },
    { id: "recent", label: "Recent", path: "/files/recent", icon: Clock },
    {
      id: "favorites",
      label: "Favorites",
      path: "/files/favorites",
      icon: Star,
    },
    {
      id: "assets",
      label: "Asset Library",
      path: "/files/assets",
      icon: ImageIcon,
    },
    {
      id: "storage",
      label: "Storage",
      path: "/files/storage",
      icon: HardDrive,
    },
    { id: "trash", label: "Trash", path: "/files/trash", icon: Trash2 },
  ];

  const currentTab =
    tabs.find((t) => location.pathname.includes(t.path))?.id || "my-files";

  const handleUpload = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.multiple = true;
    input.onchange = (e) => {
      const files = Array.from((e.target as HTMLInputElement).files || []);
      if (files.length > 0) {
        window.dispatchEvent(
          new CustomEvent("simulated-upload", { detail: { files } }),
        );
      }
    };
    input.click();
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 dark:bg-gray-800 animate-in fade-in duration-300">
      <div className="flex-none bg-white dark:bg-gray-900 px-6 pt-6 border-b border-gray-200 dark:border-gray-700 shadow-sm z-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-50 tracking-tight flex items-center gap-2">
              <HardDrive className="w-6 h-6 text-primary-600" />
              File Management
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Enterprise digital asset and file management.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search files..."
                className="w-64 pl-9 pr-4 py-2 text-sm rounded-md border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
              />
            </div>

            <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-md ml-2 border border-gray-200 dark:border-gray-700">
              <button
                onClick={() => setViewMode("grid")}
                className={cn(
                  "p-1.5 rounded-sm transition-colors",
                  viewMode === "grid"
                    ? "bg-white dark:bg-gray-900 shadow-sm text-primary-600"
                    : "text-gray-500 hover:text-gray-700 dark:text-gray-300",
                )}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={cn(
                  "p-1.5 rounded-sm transition-colors",
                  viewMode === "list"
                    ? "bg-white dark:bg-gray-900 shadow-sm text-primary-600"
                    : "text-gray-500 hover:text-gray-700 dark:text-gray-300",
                )}
              >
                <List className="w-4 h-4" />
              </button>
            </div>

            <Button variant="outline" className="text-gray-600 dark:text-gray-400 gap-2"
              onClick={() => setIsFolderModalOpen(true)}
            >
              <FolderPlus className="w-4 h-4" /> New Folder
            </Button>
            <Button
              className="bg-primary-600 hover:bg-primary-700 text-white gap-2"
              onClick={handleUpload}
            >
              <Plus className="w-4 h-4" /> Upload
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-[-1px]">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => navigate(tab.path)}
              className={cn(
                "flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap",
                currentTab === tab.id
                  ? "border-primary-600 text-primary-700"
                  : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:bg-gray-800/50 rounded-t-md",
              )}
            >
              <tab.icon
                className={cn(
                  "w-4 h-4",
                  currentTab === tab.id ? "text-primary-600" : "text-gray-400",
                )}
              />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          <Routes>
            <Route
              path="my-files"
              element={<MyFiles viewMode={viewMode} filter="all" />}
            />
            <Route
              path="recent"
              element={<MyFiles viewMode={viewMode} filter="recent" />}
            />
            <Route
              path="favorites"
              element={<MyFiles viewMode={viewMode} filter="favorites" />}
            />
            <Route
              path="assets"
              element={<AssetLibrary viewMode={viewMode} />}
            />
            <Route path="storage" element={<StorageDashboard />} />
            <Route path="trash" element={<Trash viewMode={viewMode} />} />
            <Route path="*" element={<Navigate to="my-files" replace />} />
          </Routes>
        </div>
      </div>
      
    </div>
  );
}
