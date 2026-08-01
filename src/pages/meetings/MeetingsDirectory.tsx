import React, { useState, useEffect } from "react";
import { 
  Video, 
  Calendar, 
  Clock, 
  Plus, 
  Search, 
  Filter,
  Users,
  CheckCircle2,
  AlertCircle,
  BarChart3,
  ListTodo
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { collection, query, where, getDocs, orderBy, onSnapshot } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { useAuth } from "../../contexts/AuthContext";
import { useWorkspace } from "../../contexts/WorkspaceContext";
import { Button } from "../../components/ui/button";
import { Meeting } from "../../types/meeting";

export function MeetingsDirectory() {
  const { user } = useAuth();
  const { currentWorkspace } = useWorkspace();
  const navigate = useNavigate();
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, "meetings"),
      where("workspaceId", "==", currentWorkspace?.id || "personal")
    );
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Meeting[];
      
      // Sort in memory since we might need complex sorting
      data.sort((a, b) => new Date(b.date + 'T' + b.startTime).getTime() - new Date(a.date + 'T' + a.startTime).getTime());
      
      setMeetings(data);
      setLoading(false);
    });
    
    return () => unsubscribe();
  }, [user]);

  const today = new Date().toISOString().split('T')[0];
  
  const todayMeetings = meetings.filter(m => m.date === today);
  const upcomingMeetings = meetings.filter(m => m.date > today && m.status === 'Scheduled');
  const pastMeetings = meetings.filter(m => m.date < today || m.status === 'Completed');
  
  const filteredMeetings = meetings.filter(m => 
    m.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (m.meetingType && m.meetingType.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="flex flex-col h-full overflow-hidden bg-gray-50 dark:bg-gray-900">
      <div className="p-6 md:p-8 flex-1 overflow-y-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Video className="w-6 h-6 text-primary-500" />
              AI Meeting Assistant
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Manage your schedule, generate AI transcripts, and extract action items automatically.
            </p>
          </div>
          <Button onClick={() => navigate('/meetings/new')}>
            <Plus className="w-4 h-4 mr-2" />
            New Meeting
          </Button>
        </div>

        {/* Dashboard Widgets */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white dark:bg-gray-800 p-5 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg">
                <Calendar className="w-5 h-5" />
              </div>
              <span className="text-xs font-medium text-gray-500">Today</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{todayMeetings.length}</p>
            <p className="text-sm text-gray-500 mt-1">Meetings scheduled for today</p>
          </div>
          
          <div className="bg-white dark:bg-gray-800 p-5 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 rounded-lg">
                <Clock className="w-5 h-5" />
              </div>
              <span className="text-xs font-medium text-gray-500">Upcoming</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{upcomingMeetings.length}</p>
            <p className="text-sm text-gray-500 mt-1">Scheduled in the future</p>
          </div>
          
          <div className="bg-white dark:bg-gray-800 p-5 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 rounded-lg">
                <ListTodo className="w-5 h-5" />
              </div>
              <span className="text-xs font-medium text-gray-500">Action Items</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">--</p>
            <p className="text-sm text-gray-500 mt-1">Pending action items</p>
          </div>
          
          <div className="bg-white dark:bg-gray-800 p-5 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-lg">
                <BarChart3 className="w-5 h-5" />
              </div>
              <span className="text-xs font-medium text-gray-500">This Month</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{meetings.length}</p>
            <p className="text-sm text-gray-500 mt-1">Total meetings</p>
          </div>
        </div>

        {/* Directory Controls */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text"
              placeholder="Search meetings by title, type, or agenda..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm text-gray-900 dark:text-gray-100"
            />
          </div>
          <Button variant="outline" className="bg-white dark:bg-gray-800">
            <Filter className="w-4 h-4 mr-2" />
            Filter
          </Button>
        </div>

        {/* Meetings List */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-gray-500">Loading meetings...</div>
          ) : filteredMeetings.length === 0 ? (
            <div className="p-12 text-center flex flex-col items-center">
              <Video className="w-12 h-12 text-gray-300 dark:text-gray-600 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-1">No meetings found</h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm max-w-sm">
                Get started by scheduling a new meeting or use the AI to generate an agenda.
              </p>
              <Button onClick={() => navigate('/meetings/new')} className="mt-6">
                <Plus className="w-4 h-4 mr-2" />
                Schedule Meeting
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {filteredMeetings.map(meeting => (
                <Link 
                  key={meeting.id} 
                  to={`/meetings/${meeting.id}`}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                >
                  <div className="flex items-center justify-center w-12 h-12 rounded-full bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 shrink-0">
                    <Video className="w-6 h-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-base font-semibold text-gray-900 dark:text-white truncate">
                        {meeting.title}
                      </h3>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        meeting.status === 'Completed' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' :
                        meeting.status === 'In Progress' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                        'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                      }`}>
                        {meeting.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {new Date(meeting.date).toLocaleDateString()}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {meeting.startTime} - {meeting.endTime}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        {meeting.attendees?.length || 0} Attendees
                      </span>
                      {meeting.meetingType && (
                        <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-xs">
                          {meeting.meetingType}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
