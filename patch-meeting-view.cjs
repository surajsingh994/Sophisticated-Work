const fs = require('fs');
let file = 'src/pages/meetings/MeetingView.tsx';
let content = fs.readFileSync(file, 'utf-8');

// Replace standard generate button with a functional one
if (!content.includes('generateAgenda')) {
  // First, inject state
  content = content.replace(/const \[activeTab, setActiveTab\] = useState\("overview"\);/, 'const [activeTab, setActiveTab] = useState("overview");\n  const [generating, setGenerating] = useState(false);');

  // Then add the function
  const functionStr = `
  const generateAgenda = async () => {
    if (!meeting) return;
    setGenerating(true);
    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: \`Generate a detailed, professional meeting agenda for a "\${meeting.meetingType}" titled "\${meeting.title}". Include 3-5 main bullet points with estimated time slots (total \${(new Date(\`2000-01-01T\${meeting.endTime}\`).getTime() - new Date(\`2000-01-01T\${meeting.startTime}\`).getTime()) / 60000} mins).\`,
          context: "Meeting agenda generator"
        })
      });
      const data = await response.json();
      await updateDoc(doc(db, "meetings", meeting.id), {
        agenda: data.text
      });
    } catch (e) {
      console.error("Failed to generate agenda", e);
    } finally {
      setGenerating(false);
    }
  };
  `;
  content = content.replace(/if \(!meeting\) {/, functionStr + '\n  if (!meeting) {');

  // Replace button
  content = content.replace(/<Button variant="outline">Generate with AI<\/Button>/, '<Button variant="outline" onClick={generateAgenda} disabled={generating}>{generating ? "Generating..." : "Generate with AI"}</Button>');

  fs.writeFileSync(file, content);
}

