const fs = require('fs');
let content = fs.readFileSync('src/pages/projects/ProjectCopilot.tsx', 'utf-8');

// Add states for Daily Brief modal
if (!content.includes('const [showBriefModal, setShowBriefModal]')) {
  content = content.replace(
    /const \[loading, setLoading\] = useState\(true\);/,
    'const [loading, setLoading] = useState(true);\n  const [showBriefModal, setShowBriefModal] = useState(false);\n  const [briefContent, setBriefContent] = useState("");\n  const [briefLoading, setBriefLoading] = useState(false);'
  );
}

// Add Generate Brief function
if (!content.includes('const handleGenerateBrief')) {
  const briefFunc = `
  const handleGenerateBrief = async () => {
    setShowBriefModal(true);
    setBriefLoading(true);
    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: "Generate a smart daily brief for this project. Include key accomplishments, overdue items, blockers, and priorities for today.",
          context: \`Project "\${project.name}". Health Score: \${healthScore}/100. Total Tasks: \${tasks.length}. \${blockers.length} blockers.\`
        })
      });
      const data = await response.json();
      setBriefContent(data.text);
    } catch (err) {
      setBriefContent("Failed to generate brief.");
    } finally {
      setBriefLoading(false);
    }
  };
`;
  content = content.replace(/const handleSendMessage = async/, briefFunc + '\n  const handleSendMessage = async');
}

// Replace Generate Button onClick
content = content.replace(/<Button variant="outline">/, '<Button variant="outline" onClick={handleGenerateBrief}>');

// Add Modal at the end of return
if (!content.includes('Daily Brief Modal')) {
  const modalHTML = `
      {/* Daily Brief Modal */}
      {showBriefModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
              <h3 className="font-semibold text-lg flex items-center gap-2 text-gray-900 dark:text-white">
                <FileText className="w-5 h-5 text-indigo-500" />
                Smart Daily Brief
              </h3>
              <button onClick={() => setShowBriefModal(false)} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full">
                <XCircle className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto flex-1">
              {briefLoading ? (
                <div className="flex flex-col items-center justify-center py-12 text-gray-500">
                  <div className="w-8 h-8 rounded-full border-4 border-indigo-200 border-t-indigo-600 animate-spin mb-4" />
                  Generating your briefing...
                </div>
              ) : (
                <div className="prose dark:prose-invert max-w-none text-sm" dangerouslySetInnerHTML={{ __html: briefContent.replace(/\\n/g, '<br/>') }} />
              )}
            </div>
            <div className="p-4 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 flex justify-end gap-3">
              <Button variant="outline" onClick={() => setShowBriefModal(false)}>Close</Button>
              <Button className="bg-indigo-600 text-white hover:bg-indigo-700">Share with Team</Button>
            </div>
          </div>
        </div>
      )}
  `;
  content = content.replace(/<\/div>\n    <\/div>\n  \);\n\}/, modalHTML + '\n    </div>\n  );\n}');
}

fs.writeFileSync('src/pages/projects/ProjectCopilot.tsx', content);
