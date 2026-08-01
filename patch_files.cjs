const fs = require('fs');
let code = fs.readFileSync('src/pages/projects/ProjectFiles.tsx', 'utf8');

if (!code.includes('isDragging')) {
  code = code.replace('const [editingFolder, setEditingFolder] = useState<Folder | null>(null);', 'const [editingFolder, setEditingFolder] = useState<Folder | null>(null);\n  const [isDragging, setIsDragging] = useState(false);');

  code = code.replace('<div className="p-8 h-full flex flex-col animate-in fade-in duration-500">', `<div 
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
      )}`);
}

fs.writeFileSync('src/pages/projects/ProjectFiles.tsx', code);
