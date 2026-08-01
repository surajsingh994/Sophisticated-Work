const fs = require('fs');

let code = fs.readFileSync('src/pages/projects/ProjectDetails.tsx', 'utf8');

// 1. Add missing imports
if (!code.includes('import { Avatar')) {
  code = code.replace(
    'import { Badge } from "../../components/ui/badge";',
    'import { Badge } from "../../components/ui/badge";\nimport { Avatar, AvatarImage, AvatarFallback } from "../../components/ui/avatar";'
  );
}
if (!code.includes('import { useMembers }')) {
  code = code.replace(
    'import { useAuth } from "../../contexts/AuthContext";',
    'import { useAuth } from "../../contexts/AuthContext";\nimport { useMembers } from "../../contexts/MemberContext";'
  );
}

// 2. Add lucide icons
const iconMatch = code.match(/Users, Video, Bot } from "lucide-react";/);
if (iconMatch) {
  code = code.replace(
    /Users, Video, Bot } from "lucide-react";/,
    'Users, Video, Bot, Copy, Archive, Download, Printer, Trash2, Bell, ListTodo, AlertCircle, Clock, MessageSquare } from "lucide-react";'
  );
}

fs.writeFileSync('src/pages/projects/ProjectDetails.tsx', code);
