const fs = require('fs');
let file = 'src/pages/meetings/MeetingView.tsx';
let content = fs.readFileSync(file, 'utf-8');

if (!content.includes('generateTranscript')) {
  // Add generateTranscript
  const functionStr = `
  const generateTranscript = async () => {
    if (!meeting) return;
    setGenerating(true);
    try {
      const mockTranscript = \`Bob (00:01)\\nLet's get started. Thanks everyone for joining.\\n\\nAlice (00:15)\\nI've reviewed the designs and left some comments. We need to decide on the color scheme today.\\n\\nBob (00:30)\\nAgreed. Let's go with the Cosmic Slate theme. I'll take the action item to update the design system.\\n\\nAlice (00:45)\\nGreat. The decision is final then. Also, risk: we might need more time for QA.\`;
      
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: \`Based on this transcript, generate an executive summary, a list of action items, and a list of decisions.\\n\\nTranscript:\\n\${mockTranscript}\\n\\nRespond in JSON format: { "executiveSummary": "...", "discussionPoints": ["..."], "actionItems": [{ "title": "...", "owner": "...", "priority": "Medium" }], "decisions": [{ "description": "...", "status": "Approved" }] }\`,
          context: "You are a JSON meeting analyzer."
        })
      });
      const data = await response.json();
      
      let parsed = { executiveSummary: "Failed to parse", discussionPoints: [], actionItems: [], decisions: [] };
      try {
        parsed = JSON.parse(data.text.replace(/\`\`\`json/g, '').replace(/\`\`\`/g, ''));
      } catch (e) {}

      await updateDoc(doc(db, "meetings", meeting.id), {
        transcript: mockTranscript,
        executiveSummary: parsed.executiveSummary,
        discussionPoints: parsed.discussionPoints,
        // Using stringify for action items for simplicity, or we can use subcollections. Let's just save them in meeting doc for mock
        extractedActionItems: parsed.actionItems,
        extractedDecisions: parsed.decisions
      });
    } catch (e) {
      console.error(e);
    } finally {
      setGenerating(false);
    }
  };
  `;
  content = content.replace(/const generateAgenda = async \(\) => {/, functionStr + '\n  const generateAgenda = async () => {');

  // Replace Transcript Button
  content = content.replace(/<Button variant="outline">Upload Recording to Transcribe<\/Button>/, '<Button variant="outline" onClick={generateTranscript} disabled={generating}>{generating ? "Transcribing..." : "Simulate Recording Transcription"}</Button>');
  
  // Replace Action Items empty state if we have extracted action items
  content = content.replace(
    /<p>No action items assigned yet\.<\/p>\s*<Button variant="outline" className="mt-4">Extract from Transcript via AI<\/Button>/,
    `{meeting.extractedActionItems && meeting.extractedActionItems.length > 0 ? (
      <div className="text-left w-full">
        {meeting.extractedActionItems.map((ai: any, i: number) => (
          <div key={i} className="flex items-center gap-3 p-4 border-b border-gray-100 dark:border-gray-700">
            <CheckSquare className="w-5 h-5 text-gray-400" />
            <div className="flex-1">
              <p className="font-medium text-gray-900 dark:text-white">{ai.title}</p>
              <p className="text-sm text-gray-500">Owner: {ai.owner} • Priority: {ai.priority}</p>
            </div>
            <Button size="sm" variant="outline">Create Task</Button>
          </div>
        ))}
      </div>
    ) : (
      <>
        <p>No action items assigned yet.</p>
        <Button variant="outline" className="mt-4" onClick={generateTranscript}>Extract from Transcript via AI</Button>
      </>
    )}`
  );
  
  // Replace Decision Log empty state
  content = content.replace(
    /<p>No decisions logged yet\.<\/p>/,
    `{meeting.extractedDecisions && meeting.extractedDecisions.length > 0 ? (
      <div className="text-left w-full">
        {meeting.extractedDecisions.map((d: any, i: number) => (
          <div key={i} className="flex items-center gap-3 p-4 border-b border-gray-100 dark:border-gray-700">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            <div className="flex-1">
              <p className="font-medium text-gray-900 dark:text-white">{d.description}</p>
              <p className="text-sm text-gray-500">Status: {d.status}</p>
            </div>
          </div>
        ))}
      </div>
    ) : (
      <p>No decisions logged yet.</p>
    )}`
  );

  fs.writeFileSync(file, content);
}
