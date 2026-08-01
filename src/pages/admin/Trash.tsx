import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useWorkspace } from "../../contexts/WorkspaceContext";
import { ProjectVisibilityService } from "../../services/ProjectVisibilityService";
import { useAdmin } from "../../contexts/AdminContext";
import { db } from "../../lib/firebase";
import { collection, query, where, getDocs, updateDoc, deleteDoc, doc, orderBy, limit } from "firebase/firestore";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Trash2, RefreshCw, AlertTriangle, FileText, CheckSquare, FolderKanban, Users } from "lucide-react";
import { toast } from "sonner";
import type { Project, Task, Employee, Attachment } from "../../types";

export function Trash() {
  const { user } = useAuth();
  const { currentUserRole } = useAdmin();
  const { currentWorkspace } = useWorkspace();
  const [deletedItems, setDeletedItems] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchTrash = async () => {
    if (!currentWorkspace) return;
    setIsLoading(true);
    try {
      const items: any[] = [];

      const isMainAdmin = user?.isSystemAdmin;
      const isWorkspaceOwner = currentWorkspace.ownerId === user?.id || currentUserRole?.id === 'owner';
      const canViewAll = isMainAdmin || isWorkspaceOwner || currentUserRole?.id === 'admin';
      const baseQ = ProjectVisibilityService.getBaseQuery(currentWorkspace.id, user?.id || "", canViewAll);
      
      // Fetch deleted projects
      const projQ = query(baseQ, where("status", "==", "DELETED"));
      const projSnap = await getDocs(projQ);
      projSnap.forEach(d => items.push({ ...d.data(), id: d.id, type: "Project", icon: FolderKanban }));
      
      // Fetch deleted tasks
      const taskQ = query(collection(db, "tasks"), where("workspaceId", "==", currentWorkspace.id), where("status", "==", "DELETED"));
      const taskSnap = await getDocs(taskQ);
      taskSnap.forEach(d => items.push({ ...d.data(), id: d.id, type: "Task", icon: CheckSquare }));

      // Fetch deleted employees (assuming they use deletedAt)
      const empQ = query(collection(db, "employees"), where("workspaceId", "==", currentWorkspace.id), where("status", "in", ["DEACTIVATED", "ARCHIVED"]));
      const empSnap = await getDocs(empQ);
      empSnap.forEach(d => {
        if (d.data().deletedAt) {
          items.push({ ...d.data(), id: d.id, type: "Member", icon: Users, name: d.data().name });
        }
      });
      
      // We could add files, notes, etc. here

      setDeletedItems(items.sort((a, b) => new Date(b.deletedAt || 0).getTime() - new Date(a.deletedAt || 0).getTime()));
    } catch (e) {
      console.error(e);
      toast.error("Failed to load trash");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTrash();
  }, [currentWorkspace]);

  const handleRestore = async (item: any) => {
    if (!currentWorkspace) return;
    try {
      const collectionName = item.type === "Project" ? "projects" : item.type === "Task" ? "tasks" : item.type === "Member" ? "employees" : "";
      if (!collectionName) return;
      
      const ref = doc(db, collectionName, item.id);
      
      if (item.type === "Project") {
        await updateDoc(ref, { status: "ACTIVE", deletedAt: null });
      } else if (item.type === "Task") {
        await updateDoc(ref, { status: "TODO", deletedAt: null });
      } else if (item.type === "Member") {
        await updateDoc(ref, { status: "ACTIVE", deletedAt: null, employmentStatus: "FULL_TIME" });
      }
      
      toast.success(`${item.type} restored successfully`);
      fetchTrash();
    } catch (e) {
      console.error(e);
      toast.error(`Failed to restore ${item.type.toLowerCase()}`);
    }
  };

  const handlePermanentDelete = async (item: any) => {
    if (!currentWorkspace) return;
    try {
      const collectionName = item.type === "Project" ? "projects" : item.type === "Task" ? "tasks" : item.type === "Member" ? "employees" : "";
      if (!collectionName) return;
      
      await deleteDoc(doc(db, collectionName, item.id));
      toast.success(`${item.type} permanently deleted`);
      fetchTrash();
    } catch (e) {
      console.error(e);
      toast.error(`Failed to permanently delete ${item.type.toLowerCase()}`);
    }
  };

  const handleEmptyTrash = async () => {
    if (!confirm("Are you sure you want to permanently delete all items in the trash? This cannot be undone.")) return;
    
    setIsLoading(true);
    let successCount = 0;
    for (const item of deletedItems) {
      try {
        const collectionName = item.type === "Project" ? "projects" : item.type === "Task" ? "tasks" : item.type === "Member" ? "employees" : "";
        if (collectionName) {
           await deleteDoc(doc(db, collectionName, item.id));
           successCount++;
        }
      } catch (e) {
        console.error(e);
      }
    }
    setIsLoading(false);
    toast.success(`Emptied ${successCount} items from trash`);
    fetchTrash();
  };

  if (isLoading) return <div className="p-8">Loading trash...</div>;

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-50">Trash</h1>
          <p className="text-sm text-gray-500 mt-1">
            Items in trash will be permanently deleted after 30 days.
          </p>
        </div>
        <Button variant="danger" onClick={handleEmptyTrash} disabled={deletedItems.length === 0}>
          <AlertTriangle className="w-4 h-4 mr-2" /> Empty Trash
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {deletedItems.length === 0 ? (
            <div className="p-12 text-center text-gray-500 flex flex-col items-center">
              <Trash2 className="w-12 h-12 mb-4 text-gray-300" />
              <p>Your trash is empty.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 dark:bg-gray-800 border-b">
                  <tr>
                    <th className="px-6 py-3 font-medium text-gray-500">Name</th>
                    <th className="px-6 py-3 font-medium text-gray-500">Type</th>
                    <th className="px-6 py-3 font-medium text-gray-500">Deleted Date</th>
                    <th className="px-6 py-3 font-medium text-gray-500 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {deletedItems.map(item => (
                    <tr key={item.id} className="border-b last:border-0 hover:bg-gray-50 dark:bg-gray-800">
                      <td className="px-6 py-4 font-medium text-gray-900 dark:text-gray-50 flex items-center gap-3">
                        {item.icon && <item.icon className="w-4 h-4 text-gray-400" />}
                        {item.name || item.title || "Untitled"}
                      </td>
                      <td className="px-6 py-4 text-gray-600 dark:text-gray-400">{item.type}</td>
                      <td className="px-6 py-4 text-gray-600 dark:text-gray-400">
                        {item.deletedAt ? new Date(item.deletedAt).toLocaleDateString() : "Unknown"}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="outline" size="sm" onClick={() => handleRestore(item)}>
                            <RefreshCw className="w-3.5 h-3.5 mr-1" /> Restore
                          </Button>
                          <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700 hover:bg-red-50" onClick={() => handlePermanentDelete(item)}>
                            Delete
                          </Button>
                        </div>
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
