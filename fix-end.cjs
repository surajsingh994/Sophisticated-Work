const fs = require('fs');
let content = fs.readFileSync('src/pages/projects/ProjectCopilot.tsx', 'utf-8');

const lastIndexOfModal = content.indexOf('{/* Daily Brief Modal */}');
if (lastIndexOfModal !== -1) {
    content = content.substring(0, lastIndexOfModal);
    content += `      {/* Daily Brief Modal */}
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
    </div>
  );
}
`;
    fs.writeFileSync('src/pages/projects/ProjectCopilot.tsx', content);
}
