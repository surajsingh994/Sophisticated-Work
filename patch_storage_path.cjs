const fs = require('fs');
let code = fs.readFileSync('src/pages/files/UploadManager.tsx', 'utf8');

const oldPath = '`workspaces/${currentWorkspace.id}/files/${upload.id}_${upload.name}`';
const newPath = '`workspaces/${currentWorkspace.id}/projects/${projectId || "unassigned"}/files/${folderId || "root"}/${upload.id}_${upload.name}`';

code = code.replace(oldPath, newPath);
fs.writeFileSync('src/pages/files/UploadManager.tsx', code);
