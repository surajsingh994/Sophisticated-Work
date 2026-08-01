const fs = require('fs');
let code = fs.readFileSync('src/pages/files/UploadManager.tsx', 'utf8');

if (!code.includes('toast.success')) {
  // Add sonner toast import
  code = code.replace('import { Button } from "../../components/ui/button";', 'import { Button } from "../../components/ui/button";\nimport { toast } from "sonner";');

  // Add toast.error in state_changed error
  code = code.replace('console.error("Upload failed", error);', 'console.error("Upload failed", error);\n        toast.error(`Failed to upload ${upload.name}: ${error.message}`);');

  // Add toast.success in state_changed complete
  code = code.replace('await addFileToDB(fileAsset);', 'await addFileToDB(fileAsset);\n        toast.success(`${upload.name} uploaded successfully.`);');
}

fs.writeFileSync('src/pages/files/UploadManager.tsx', code);
