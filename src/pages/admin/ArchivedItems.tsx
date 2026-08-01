import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useWorkspace } from "../../contexts/WorkspaceContext";
import { ProjectVisibilityService } from "../../services/ProjectVisibilityService";
import { useAdmin } from "../../contexts/AdminContext";
import { db } from "../../lib/firebase";
import { collection, query, where, getDocs, updateDoc, doc } from "firebase/firestore";
import { Card, CardHeader, CardTitle, CardContent } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { ArchiveRestore, Archive, FolderKanban, CheckSquare, Users } from "lucide-react";
import { toast } from "sonner";

export function ArchivedItems() {
  const { currentWorkspace } = useWorkspace();
  const { user } = useAuth();
  const { currentUserRole } = useAdmin();
  const [archivedItems, setArchivedItems] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchArchived = async () => {
    if (!currentWorkspace) return;
    setIsLoading(true);
    try {
      const items: any[] = [];

      const isMainAdmin = user?.isSystemAdmin;
      const isWorkspaceOwner = currentWorkspace.ownerId === user?.id || currentUserRole?.id === 'owner';
      const canViewAll = isMainAdmin || isWorkspaceOwner || currentUserRole?.id === 'admin';
      const baseQ = ProjectVisibilityService.getBaseQuery(currentWorkspace.id, user?.id || "", canViewAll);
      
      const projQ = query(baseQ, where("status", "==", "ARCHIVED"));
      const projSnap = await getDocs(projQ);
      projSnap.forEach(d => items.push({ ...d.data(), id: d.id, type: "Project", icon: FolderKanban }));
      
      const taskQ = query(collection(db, "tasks"), where("workspaceId", "==", currentWorkspace.id), where("status", "==", "ARCHIVED"));
      const taskSnap = await getDocs(taskQ);
      taskSnap.forEach(d => items.push({ ...d.data(), id: d.id, type: "Task", icon: CheckSquare }));

      const empQ = query(collection(db, "employees"), where("workspaceId", "==", currentWorkspace.id), where("status", "==", "ARCHIVED"));
      const empSnap = await getDocs(empQ);
      empSnap.forEach(d => {
        if (!d.data().deletedAt) {
          items.push({ ...d.data(), id: d.id, type: "Member", icon: Users, name: d.data().name });
        }
      });

      setArchivedItems(items);
    } catch (e) {
      console.error(e);
      toast.error("Failed to load archived items");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchArchived();
  }, [currentWorkspace]);

  const handleUnarchive = async (item: any) => {
    try {
      const collectionName = item.type === "Project" ? "projects" : item.type === "Task" ? "tasks" : item.type === "Member" ? "employees" : "";
      if (!collectionName) return;
      
      const ref = doc(db, collectionName, item.id);
      
      if (item.type === "Project") {
        await updateDoc(ref, { status: "ACTIVE" });
      } else if (item.type === "Task") {
        await updateDoc(ref, { status: "TODO" });
      } else if (item.type === "Member") {
        await updateDoc(ref, { status: "ACTIVE" });
      }
      
      toast.success(`${item.type} unarchived successfully`);
      fetchArchived();
    } catch (e) {
      toast.error(`Failed to unarchive ${item.type.toLowerCase()}`);
    }
  };

  if (isLoading) return <div className="p-8">Loading archived items...</div>;

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-50">Archived Items</h1>
          <p className="text-sm text-gray-500 mt-1">
            Items in the archive are hidden from regular views but can be restored anytime.
          </p>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          {archivedItems.length === 0 ? (
            <div className="p-12 text-center text-gray-500 flex flex-col items-center">
              <Archive className="w-12 h-12 mb-4 text-gray-300" />
              <p>You have no archived items.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 dark:bg-gray-800 border-b">
                  <tr>
                    <th className="px-6 py-3 font-medium text-gray-500">Name</th>
                    <th className="px-6 py-3 font-medium text-gray-500">Type</th>
                    <th className="px-6 py-3 font-medium text-gray-500 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {archivedItems.map(item => (
                    <tr key={item.id} className="border-b last:border-0 hover:bg-gray-50 dark:bg-gray-800">
                      <td className="px-6 py-4 font-medium text-gray-900 dark:text-gray-50 flex items-center gap-3">
                        {item.icon && <item.icon className="w-4 h-4 text-gray-400" />}
                        {item.name || item.title || "Untitled"}
                      </td>
                      <td className="px-6 py-4 text-gray-600 dark:text-gray-400">{item.type}</td>
                      <td className="px-6 py-4 text-right">
                        <Button variant="outline" size="sm" onClick={() => handleUnarchive(item)}>
                          <ArchiveRestore className="w-3.5 h-3.5 mr-1" /> Unarchive
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
