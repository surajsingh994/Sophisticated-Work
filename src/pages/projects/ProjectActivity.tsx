import React, { useEffect, useState } from "react";
import type { Project } from "../../types";
import { Card, CardHeader, CardTitle, CardContent } from "../../components/ui/card";
import { History, Clock } from "lucide-react";
import { collection, query, where, orderBy, onSnapshot, limit } from "firebase/firestore";
import { db } from "../../lib/firebase";

interface ProjectActivityProps {
  project: Project;
}

export function ProjectActivity({ project }: ProjectActivityProps) {
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, "activities"),
      where("projectId", "==", project.id),
      orderBy("createdAt", "desc"),
      limit(50)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setActivities(docs);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching activities:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [project.id]);

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500 pb-20">
      <div className="flex items-center gap-2 mb-6">
        <History className="w-5 h-5 text-gray-400" />
        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-50">Project Activity</h2>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Recent Changes</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-sm text-gray-500 py-4 text-center">Loading activity...</div>
          ) : activities.length === 0 ? (
            <div className="text-sm text-gray-500 py-4 text-center">
              No activity recorded yet for this project.
            </div>
          ) : (
            <div className="space-y-4">
              {activities.map((activity) => (
                <div key={activity.id} className="flex gap-4 border-b pb-4 last:border-0 last:pb-0">
                  <div className="mt-1 bg-gray-50 dark:bg-gray-800 border border-gray-100 p-2 rounded-full shrink-0">
                    <Clock className="w-4 h-4 text-gray-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-50">
                      {activity.userName || "Unknown User"}{" "}
                      <span className="font-normal text-gray-600 dark:text-gray-400">{activity.action}</span>
                    </p>
                    {activity.details && Object.keys(activity.details).length > 0 && (
                       <div className="mt-1 text-xs text-gray-500 bg-gray-50 dark:bg-gray-800 p-2 rounded">
                          {JSON.stringify(activity.details)}
                       </div>
                    )}
                    <p className="text-xs text-gray-400 mt-1">
                      {activity.createdAt?.toDate ? activity.createdAt.toDate().toLocaleString() : "Just now"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
