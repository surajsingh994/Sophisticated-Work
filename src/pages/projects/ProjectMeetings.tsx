import React, { useState, useEffect } from "react";
import { collection, query, where, getDocs, onSnapshot } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { Project } from "../../types";
import { Meeting } from "../../types/meeting";
import { Video, Calendar, Clock, Plus } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "../../components/ui/button";

export function ProjectMeetings({ project }: { project: Project }) {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!project) return;
    
    const q = query(
      collection(db, "meetings"),
      where("projectId", "==", project.id)
    );
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Meeting[];
      
      data.sort((a, b) => new Date(b.date + 'T' + b.startTime).getTime() - new Date(a.date + 'T' + a.startTime).getTime());
      
      setMeetings(data);
      setLoading(false);
    });
    
    return () => unsubscribe();
  }, [project]);

  return (
    <div className="p-6 md:p-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Project Meetings</h2>
        <Button onClick={() => navigate('/meetings/new')}>
          <Plus className="w-4 h-4 mr-2" />
          Schedule Meeting
        </Button>
      </div>
      
      {loading ? (
        <div className="text-center p-12 text-gray-500">Loading meetings...</div>
      ) : meetings.length === 0 ? (
        <div className="text-center p-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
          <Video className="w-12 h-12 mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-medium">No meetings yet</h3>
          <p className="text-gray-500 mt-1 mb-4">Schedule a meeting for this project to get started.</p>
          <Button onClick={() => navigate('/meetings/new')}>
             Schedule Meeting
          </Button>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden divide-y divide-gray-100 dark:divide-gray-700">
          {meetings.map(meeting => (
             <Link 
               key={meeting.id} 
               to={`/meetings/${meeting.id}`}
               className="p-5 flex flex-col sm:flex-row sm:items-center gap-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
             >
               <div className="flex items-center justify-center w-12 h-12 rounded-full bg-primary-50 text-primary-600 shrink-0">
                 <Video className="w-6 h-6" />
               </div>
               <div className="flex-1 min-w-0">
                 <h3 className="text-base font-semibold text-gray-900 dark:text-white truncate">
                   {meeting.title}
                 </h3>
                 <div className="flex flex-wrap items-center gap-3 mt-1 text-sm text-gray-500">
                   <span className="flex items-center gap-1">
                     <Calendar className="w-4 h-4" />
                     {new Date(meeting.date).toLocaleDateString()}
                   </span>
                   <span className="flex items-center gap-1">
                     <Clock className="w-4 h-4" />
                     {meeting.startTime} - {meeting.endTime}
                   </span>
                 </div>
               </div>
             </Link>
          ))}
        </div>
      )}
    </div>
  );
}
