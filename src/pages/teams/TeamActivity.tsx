import React, { useState, useEffect } from "react";
import { Activity, Clock } from "lucide-react";
import { collection, query, orderBy, limit, onSnapshot } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { useAuth } from "../../contexts/AuthContext";
import { useOrganization } from "../../contexts/OrganizationContext";
import { formatDistanceToNow } from "date-fns";

export function TeamActivity() {
  const { user } = useAuth();
  const { employees } = useOrganization();
  const [activities, setActivities] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    
    // In a real app we'd filter by workspaceId
    const q = query(collection(db, "activities"), orderBy("createdAt", "desc"), limit(50));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const logs: any[] = [];
      snapshot.forEach(doc => logs.push({ id: doc.id, ...doc.data() }));
      setActivities(logs);
    });

    return () => unsubscribe();
  }, [user]);

  const getActorName = (actorId: string) => {
    if (actorId === user?.id) return "You";
    const employee = employees.find(e => e.id === actorId || e.userId === actorId);
    return employee ? employee.name : "Someone";
  };

  const formatActivityType = (type: string, metadata: any) => {
    switch (type) {
      case "TASK_CREATED":
        return `created task "${metadata?.title || 'Unknown'}"`;
      case "TASK_STATUS_UPDATED":
        return `updated task status to ${metadata?.status}`;
      case "TASK_DELETED":
        return `deleted a task`;
      default:
        return `performed an action: ${type}`;
    }
  };

  const formatTimeAgo = (dateValue: any) => {
    if (!dateValue) return "recently";
    try {
      let d: Date;
      if (typeof dateValue?.toDate === 'function') {
        d = dateValue.toDate();
      } else {
        d = new Date(dateValue);
      }
      if (isNaN(d.getTime())) return "recently";
      return formatDistanceToNow(d, { addSuffix: true });
    } catch (e) {
      return "recently";
    }
  };

  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden h-[600px] flex flex-col">
      <div className="px-6 py-5 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-50 flex items-center gap-2">
          <Activity className="w-5 h-5 text-gray-500" /> Recent Activity
        </h3>
        <p className="text-sm text-gray-500 mt-1">
          Real-time feed of events across the workspace teams.
        </p>
      </div>
      
      {activities.length === 0 ? (
        <div className="flex-1 p-12 text-center flex flex-col items-center justify-center">
          <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
            <Activity className="w-6 h-6 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-50 mb-1">No recent activity</h3>
          <p className="text-sm text-gray-500 max-w-sm">
            Activity such as task completions, member invitations, and role updates will appear here.
          </p>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activities.map((activity) => (
            <div key={activity.id} className="flex gap-4">
              <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-semibold text-xs shrink-0 mt-1">
                {getActorName(activity.actorId).charAt(0)}
              </div>
              <div>
                <p className="text-sm text-gray-900 dark:text-gray-50">
                  <span className="font-medium">{getActorName(activity.actorId)}</span>{" "}
                  {formatActivityType(activity.type, activity.metadata)}
                </p>
                <div className="flex items-center gap-1 mt-1 text-xs text-gray-500">
                  <Clock className="w-3 h-3" />
                  {formatTimeAgo(activity.createdAt)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
