import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { 
  ArrowLeft, Video, Calendar, Clock, Users, Play,
  FileText, CheckSquare, MessageSquare, AlertTriangle,
  Lightbulb, Share2, MoreVertical, Edit
} from "lucide-react";
import { doc, getDoc, onSnapshot, updateDoc } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { useAuth } from "../../contexts/AuthContext";
import { Meeting } from "../../types/meeting";
import { Button } from "../../components/ui/button";

export function MeetingView() {
  const { meetingId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (!meetingId) return;
    
    const unsubscribe = onSnapshot(doc(db, "meetings", meetingId), (docSnap) => {
      if (docSnap.exists()) {
        setMeeting({ id: docSnap.id, ...docSnap.data() } as Meeting);
      }
      setLoading(false);
    });
    
    return () => unsubscribe();
  }, [meetingId]);

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Loading meeting details...</div>;
  }

  
  
  const generateTranscript = async () => {
    if (!meeting) return;
    setGenerating(true);
    try {
      const mockTranscript = `Bob (00:01)\nLet's get started. Thanks everyone for joining.\n\nAlice (00:15)\nI've reviewed the designs and left some comments. We need to decide on the color scheme today.\n\nBob (00:30)\nAgreed. Let's go with the Cosmic Slate theme. I'll take the action item to update the design system.\n\nAlice (00:45)\nGreat. The decision is final then. Also, risk: we might need more time for QA.`;
      
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `Based on this transcript, generate an executive summary, a list of action items, and a list of decisions.\n\nTranscript:\n${mockTranscript}\n\nRespond in JSON format: { "executiveSummary": "...", "discussionPoints": ["..."], "actionItems": [{ "title": "...", "owner": "...", "priority": "Medium" }], "decisions": [{ "description": "...", "status": "Approved" }] }`,
          context: "You are a JSON meeting analyzer."
        })
      });
      const data = await response.json();
      
      let parsed = { executiveSummary: "Failed to parse", discussionPoints: [], actionItems: [], decisions: [] };
      try {
        parsed = JSON.parse(data.text.replace(/```json/g, '').replace(/```/g, ''));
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
  
  const generateAgenda = async () => {
    if (!meeting) return;
    setGenerating(true);
    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `Generate a detailed, professional meeting agenda for a "${meeting.meetingType}" titled "${meeting.title}". Include 3-5 main bullet points with estimated time slots (total ${(new Date(`2000-01-01T${meeting.endTime}`).getTime() - new Date(`2000-01-01T${meeting.startTime}`).getTime()) / 60000} mins).`,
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
  
  if (!meeting) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-xl font-bold mb-2">Meeting Not Found</h2>
        <Button onClick={() => navigate('/meetings')}>Back to Meetings</Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-hidden bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shrink-0">
        <div className="px-6 py-4">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
            <button onClick={() => navigate('/meetings')} className="hover:text-gray-900 dark:hover:text-gray-100 flex items-center gap-1">
              <ArrowLeft className="w-4 h-4" /> Meetings
            </button>
            <span>/</span>
            <span>{meeting.meetingType}</span>
          </div>
          
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                {meeting.title}
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                  meeting.status === 'Completed' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' :
                  meeting.status === 'In Progress' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                  'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                }`}>
                  {meeting.status}
                </span>
              </h1>
              <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-gray-600 dark:text-gray-400">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4" />
                  {new Date(meeting.date).toLocaleDateString()}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4" />
                  {meeting.startTime} - {meeting.endTime} ({meeting.timeZone})
                </span>
                <span className="flex items-center gap-1.5">
                  <Users className="w-4 h-4" />
                  {meeting.attendees?.length || 0} Attendees
                </span>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              {meeting.videoLink && (
                <Button className="bg-blue-600 hover:bg-blue-700 text-white" onClick={() => window.open(meeting.videoLink, '_blank')}>
                  <Video className="w-4 h-4 mr-2" />
                  Join Call
                </Button>
              )}
              <Button variant="outline">
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </Button>
              <Button variant="ghost" size="icon">
                <MoreVertical className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
        
        {/* Tabs */}
        <div className="flex items-center gap-6 px-6 border-t border-gray-100 dark:border-gray-800">
          {[
            { id: 'overview', label: 'Overview & Agenda' },
            { id: 'notes', label: 'Live Notes' },
            { id: 'transcript', label: 'Transcript & AI' },
            { id: 'action-items', label: 'Action Items' },
            { id: 'decisions', label: 'Decision Log' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.id 
                  ? 'border-primary-500 text-primary-600 dark:text-primary-400' 
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-6">
        {activeTab === 'overview' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">AI Generated Agenda</h3>
                <Button variant="ghost" size="sm"><Edit className="w-4 h-4 mr-2"/> Edit</Button>
              </div>
              {meeting.agenda ? (
                <div className="prose dark:prose-invert max-w-none text-sm" dangerouslySetInnerHTML={{ __html: meeting.agenda.replace(/\n/g, '<br/>') }} />
              ) : (
                <div className="text-center p-8 bg-gray-50 dark:bg-gray-900/50 rounded-lg border border-dashed border-gray-300 dark:border-gray-700">
                  <Lightbulb className="w-8 h-8 mx-auto text-amber-500 mb-3" />
                  <p className="text-gray-600 dark:text-gray-400 mb-4">No agenda set for this meeting.</p>
                  <Button variant="outline" onClick={generateAgenda} disabled={generating}>{generating ? "Generating..." : "Generate with AI"}</Button>
                </div>
              )}
            </div>
            
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
              <h3 className="text-lg font-semibold mb-4">Attendees</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {(meeting.attendees || []).map((attendee, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-3 rounded-lg border border-gray-100 dark:border-gray-700">
                    <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-sm font-medium">
                      {attendee.userId.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{attendee.userId}</p>
                      <p className="text-xs text-gray-500">{attendee.role} • {attendee.rsvp}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'notes' && (
          <div className="max-w-4xl mx-auto h-full flex flex-col">
             <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Collaborative Notes</h3>
             </div>
             <div className="flex-1 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                <textarea 
                  className="w-full h-full bg-transparent border-none resize-none focus:ring-0 focus:outline-none"
                  placeholder="Start taking notes... (In a real app, this would be a collaborative editor like Yjs/TipTap)"
                  defaultValue={meeting.notes || ""}
                />
             </div>
          </div>
        )}

        {activeTab === 'transcript' && (
          <div className="max-w-4xl mx-auto space-y-6">
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-6">
                  <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-semibold">Transcript</h3>
                      <Button variant="outline" size="sm"><Play className="w-4 h-4 mr-2"/> Play Audio</Button>
                    </div>
                    {meeting.transcript ? (
                      <div className="space-y-4 text-sm">
                        {/* Mock transcript formatting */}
                        <div className="p-3 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
                          <p className="font-medium text-blue-600 dark:text-blue-400 mb-1">Alice (00:01)</p>
                          <p>Let's get started. Thanks everyone for joining.</p>
                        </div>
                        <div className="p-3 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
                          <p className="font-medium text-purple-600 dark:text-purple-400 mb-1">Bob (00:15)</p>
                          <p>I've reviewed the designs and left some comments. We need to decide on the color scheme today.</p>
                        </div>
                      </div>
                    ) : (
                       <div className="text-center p-8 bg-gray-50 dark:bg-gray-900/50 rounded-lg border border-dashed border-gray-300 dark:border-gray-700">
                        <FileText className="w-8 h-8 mx-auto text-gray-400 mb-3" />
                        <p className="text-gray-600 dark:text-gray-400 mb-4">No transcript available.</p>
                        <Button variant="outline" onClick={generateTranscript} disabled={generating}>{generating ? "Transcribing..." : "Simulate Recording Transcription"}</Button>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="space-y-6">
                  <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-xl p-5">
                    <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-3 flex items-center">
                      <Lightbulb className="w-4 h-4 mr-2 text-blue-600 dark:text-blue-400" />
                      AI Executive Summary
                    </h3>
                    <p className="text-sm text-blue-800 dark:text-blue-200">
                      {meeting.executiveSummary || "Generate a summary using AI once the transcript is available."}
                    </p>
                  </div>
                  
                  <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
                     <h3 className="font-semibold mb-3 text-sm">Discussion Points</h3>
                     <ul className="list-disc pl-5 text-sm text-gray-600 dark:text-gray-400 space-y-1">
                       {meeting.discussionPoints?.map((pt, i) => <li key={i}>{pt}</li>) || <li>No points extracted yet.</li>}
                     </ul>
                  </div>
                </div>
             </div>
          </div>
        )}
        
        {activeTab === 'action-items' && (
          <div className="max-w-4xl mx-auto">
             <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold">Action Items</h3>
                <Button size="sm">Add Action Item</Button>
             </div>
             <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="p-12 text-center text-gray-500">
                   <CheckSquare className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
                   {meeting.extractedActionItems && meeting.extractedActionItems.length > 0 ? (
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
    )}
                </div>
             </div>
          </div>
        )}

        {activeTab === 'decisions' && (
          <div className="max-w-4xl mx-auto">
             <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold">Decision Log</h3>
                <Button size="sm">Log Decision</Button>
             </div>
             <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="p-12 text-center text-gray-500">
                   <AlertTriangle className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
                   {meeting.extractedDecisions && meeting.extractedDecisions.length > 0 ? (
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
    )}
                </div>
             </div>
          </div>
        )}
      </div>
    </div>
  );
}
