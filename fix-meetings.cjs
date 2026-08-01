const fs = require('fs');

function fix(file) {
  let content = fs.readFileSync(file, 'utf-8');
  if (!content.includes('useWorkspace')) {
    content = content.replace(/import { useAuth } from "..\/..\/contexts\/AuthContext";/, 'import { useAuth } from "../../contexts/AuthContext";\nimport { useWorkspace } from "../../contexts/WorkspaceContext";');
    content = content.replace(/const { user } = useAuth\(\);/, 'const { user } = useAuth();\n  const { currentWorkspace } = useWorkspace();');
    content = content.replace(/user\.workspaceId/g, 'currentWorkspace?.id');
    fs.writeFileSync(file, content);
  }
}

fix('src/pages/meetings/MeetingsDirectory.tsx');
fix('src/pages/meetings/NewMeeting.tsx');
