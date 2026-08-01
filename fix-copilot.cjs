const fs = require('fs');

let content = fs.readFileSync('src/pages/projects/ProjectCopilot.tsx', 'utf-8');

// The issue was escaping \` in EOF block. So it became \` instead of just `.
// And we replaced all \` with ` which replaced \${...} maybe? Wait, I didn't replace \${
// Let's just rewrite the problematic parts using a string template without backticks.

content = content.replace(/context: [^\n]+/, 'context: `You are the AI Project Copilot for the project "${project.name}". Health Score: ${healthScore}/100. Total Tasks: ${tasks.length}. ${blockers.length} blockers. Provide concise, helpful insights.`');

content = content.replace(/className={\`w-10 h-10 mb-3 \${/g, 'className={`w-10 h-10 mb-3 ${');
content = content.replace(/className={\`px-3 py-1 rounded-full text-xs font-bold \${/g, 'className={`px-3 py-1 rounded-full text-xs font-bold ${');
content = content.replace(/className={\`text-xs font-medium \${/g, 'className={`text-xs font-medium ${');
content = content.replace(/className={\`h-full rounded-full \${/g, 'className={`h-full rounded-full ${');
content = content.replace(/style={{ width: \\\`\\\${member\.load}%\\\` }}/g, 'style={{ width: `${member.load}%` }}');
content = content.replace(/className={\`flex \${msg\.role === 'user' \? 'justify-end' : 'justify-start'}\`}/g, 'className={`flex ${msg.role === \'user\' ? \'justify-end\' : \'justify-start\'}`}');
content = content.replace(/className={\`max-w-\[85%\] rounded-lg p-3 text-sm \${/g, 'className={`max-w-[85%] rounded-lg p-3 text-sm ${');
content = content.replace(/style={{ width: \`\\\${member\.load}%\` }}/g, 'style={{ width: `${member.load}%` }}');

fs.writeFileSync('src/pages/projects/ProjectCopilot.tsx', content);

