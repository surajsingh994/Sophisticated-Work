const fs = require('fs');
const file = 'src/contexts/PreferenceContext.tsx';
let content = fs.readFileSync(file, 'utf8');

const target1 = `  region: string;
  pinnedProjects: string[];
}`;

const replacement1 = `  region: string;
  pinnedProjects: string[];
  layout?: {
    myTasks?: {
      sectionOrder?: string[];
    };
  };
}`;

content = content.replace(target1, replacement1);
fs.writeFileSync(file, content);
