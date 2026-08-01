const fs = require('fs');
let content = fs.readFileSync('src/pages/productivity/PersonalNotes.tsx', 'utf8');

content = content.replace(
  /if \(template === 'meeting'\) \{\n      title = "Meeting Notes - " \+ new Date\(\)\.toLocaleDateString\(\);\n      content = "<h1>Meeting Notes<\/h1><h2>Attendees<\/h2><ul><li><\/li><\/ul><h2>Agenda<\/h2><ol><li><\/li><\/ol><h2>Action Items<\/h2><ul data-type=\\"taskList\\"><li data-type=\\"taskItem\\" data-checked=\\"false\\"><\/li><\/ul>";\n    \}/,
  `if (template === 'meeting') {
      title = "Meeting Notes - " + new Date().toLocaleDateString();
      content = "<h1>Meeting Notes</h1><h2>Attendees</h2><ul><li></li></ul><h2>Agenda</h2><ol><li></li></ol><h2>Action Items</h2><ul data-type=\\"taskList\\"><li data-type=\\"taskItem\\" data-checked=\\"false\\"></li></ul>";
    } else if (template === 'brief') {
      title = "Project Brief";
      content = "<h1>Project Brief</h1><h2>Background</h2><p></p><h2>Objectives</h2><ul><li></li></ul><h2>Scope</h2><p></p><h2>Timeline</h2><p></p>";
    } else if (template === 'sop') {
      title = "Standard Operating Procedure";
      content = "<h1>SOP: [Title]</h1><h2>Purpose</h2><p></p><h2>Prerequisites</h2><ul><li></li></ul><h2>Steps</h2><ol><li></li></ol>";
    } else if (template === 'weekly') {
      title = "Weekly Report";
      content = "<h1>Weekly Report</h1><h2>Accomplishments</h2><ul><li></li></ul><h2>Challenges</h2><ul><li></li></ul><h2>Next Week</h2><ul><li></li></ul>";
    }`
);

fs.writeFileSync('src/pages/productivity/PersonalNotes.tsx', content);
