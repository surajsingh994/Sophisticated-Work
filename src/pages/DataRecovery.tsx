import React, { useState } from 'react';
import { db } from '../lib/firebase';
import { collection, getDocs, doc, updateDoc, writeBatch } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { toast } from 'sonner';

export function DataRecovery() {
  const { user } = useAuth();
  const { currentWorkspace } = useWorkspace();
  const [logs, setLogs] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  
  const log = (msg: string) => setLogs(p => [...p, msg]);

  const runAudit = async () => {
    setLoading(true);
    setLogs([]);
    log("Starting audit...");
    try {
      const collections = [
        "workspaces", "users", "projects", "tasks", "taskSections", 
        "activities", "files", "notes", "comments", "automations", "organizations"
      ];
      
      for (const col of collections) {
        log(`Scanning ${col}...`);
        const snapshot = await getDocs(collection(db, col));
        log(`Found ${snapshot.size} items in ${col}`);
        
        if (snapshot.size > 0) {
          const sample = snapshot.docs[0].data();
          log(`Sample fields in ${col}: ${Object.keys(sample).join(', ')}`);
          
          let missingWorkspaceId = 0;
          let archived = 0;
          let noOwner = 0;
          snapshot.forEach(doc => {
            const data = doc.data();
            if (!data.workspaceId && !['users', 'workspaces', 'organizations'].includes(col)) missingWorkspaceId++;
            if (data.status === 'ARCHIVED' || data.isArchived) archived++;
            if (col === 'workspaces' && !data.ownerId) noOwner++;
          });
          
          if (missingWorkspaceId > 0) log(`⚠️ ${missingWorkspaceId} items in ${col} missing workspaceId`);
          if (archived > 0) log(`ℹ️ ${archived} items in ${col} are archived`);
          if (noOwner > 0) log(`⚠️ ${noOwner} items in workspaces missing ownerId`);
        }
      }
      log("Audit complete.");
    } catch (e: any) {
      log(`Error: ${e.message}`);
    }
    setLoading(false);
  };

  const runGlobalFix = async () => {
    setLoading(true);
    setLogs([]);
    log("Starting global workspace bypass fix for main admin...");
    try {
      const batch = writeBatch(db);
      let updates = 0;
      
      const wsSnapshot = await getDocs(collection(db, "workspaces"));
      let defaultWorkspaceId = null;
      wsSnapshot.forEach(d => {
        if (!defaultWorkspaceId) defaultWorkspaceId = d.id;
      });
      
      const colsToFix = ["projects", "tasks", "taskSections", "activities", "files", "notes", "comments", "automations", "organizations"];
      for (const col of colsToFix) {
        log(`Checking ${col}...`);
        const snapshot = await getDocs(collection(db, col));
        snapshot.forEach(d => {
          const data = d.data();
          if (!data.workspaceId && defaultWorkspaceId) {
            batch.update(d.ref, { workspaceId: defaultWorkspaceId });
            updates++;
            log(`Fixed ${col}/${d.id} -> added workspaceId=${defaultWorkspaceId}`);
          }
          if (data.status === 'DELETED') {
            batch.update(d.ref, { status: 'ACTIVE' });
            updates++;
            log(`Restored ${col}/${d.id} -> set status=ACTIVE`);
          }
          if (data.isArchived) {
            batch.update(d.ref, { isArchived: false, status: 'ACTIVE' });
            updates++;
            log(`Restored ${col}/${d.id} -> set isArchived=false`);
          }
        });
      }
      if (updates > 0) {
        await batch.commit();
        toast.success(`Applied ${updates} global fixes`);
        log(`✅ Committed ${updates} fixes.`);
      } else {
        toast.info("No fixes needed");
        log("No fixes needed.");
      }
    } catch (e: any) {
      log(`Error: ${e.message}`);
    }
    setLoading(false);
  };
  
  const runFix = async () => {
    if (!currentWorkspace) {
      toast.error("Please select a workspace to bind orphaned data to.");
      return;
    }
    setLoading(true);
    setLogs([]);
    log(`Starting data recovery... Binding orphans to workspace: ${currentWorkspace.name} (${currentWorkspace.id})`);
    
    try {
      const batch = writeBatch(db);
      let updates = 0;
      
      const colsToFix = ["projects", "tasks", "taskSections", "activities", "files", "notes"];
      for (const col of colsToFix) {
        log(`Checking ${col} for missing workspaceId...`);
        const snapshot = await getDocs(collection(db, col));
        snapshot.forEach(d => {
          const data = d.data();
          if (!data.workspaceId) {
            batch.update(d.ref, { workspaceId: currentWorkspace.id });
            updates++;
            log(`Fixing ${col}/${d.id} -> added workspaceId`);
          }
          if (data.status === 'DELETED') {
            // Restore deleted to active just in case
            batch.update(d.ref, { status: 'ACTIVE' });
            updates++;
            log(`Restoring ${col}/${d.id} -> set status=ACTIVE`);
          }
        });
      }
      
      // Fix workspaces missing ownerId
      log(`Checking workspaces for missing ownerId...`);
      const wsSnapshot = await getDocs(collection(db, "workspaces"));
      wsSnapshot.forEach(d => {
        const data = d.data();
        if (!data.ownerId) {
          batch.update(d.ref, { ownerId: user?.id });
          updates++;
          log(`Fixing workspaces/${d.id} -> added ownerId=${user?.id}`);
        }
        if (!data.members || !data.members.includes(user?.id)) {
          const members = data.members || [];
          if (user?.id && !members.includes(user.id)) {
            members.push(user.id);
            batch.update(d.ref, { members });
            updates++;
            log(`Fixing workspaces/${d.id} -> added user to members`);
          }
        }
      });
      
      if (updates > 0) {
        log(`Committing ${updates} fixes...`);
        await batch.commit();
        log("✅ Recovery complete. All data should now be visible.");
        toast.success(`Applied ${updates} data fixes`);
      } else {
        log("No issues found to fix.");
        toast.info("No data fixes needed");
      }
    } catch (e: any) {
      log(`Error: ${e.message}`);
    }
    setLoading(false);
  };

  if (!user?.isSystemAdmin) {
    return <div className="p-8">Access Denied. Workspace Owner only.</div>;
  }

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Data Recovery & Owner Visibility</h1>
      <Card>
        <CardHeader>
          <CardTitle>Diagnostics & Repair</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <Button onClick={runAudit} disabled={loading} variant="outline">
              {loading ? "Working..." : "Run Audit (Read Only)"}
            </Button>
            <Button onClick={runFix} disabled={loading || !currentWorkspace} variant="default">
              {loading ? "Working..." : "Recover Orphaned Data to Current WS"}
            </Button>
            <Button onClick={runGlobalFix} disabled={loading} variant="secondary">
              {loading ? "Working..." : "Global Fix (Bind to First WS)"}
              {loading ? "Working..." : "Recover Orphaned Data"}
            </Button>
          </div>
          {!currentWorkspace && <p className="text-red-500 mt-2 text-sm">Please select a workspace in the sidebar to bind orphaned data.</p>}
          
          <div className="mt-6 bg-slate-900 text-green-400 p-4 rounded-md h-96 overflow-y-auto font-mono text-sm">
            {logs.map((l, i) => <div key={i}>{l}</div>)}
            {logs.length === 0 && <div className="text-gray-500">Click an action above to begin...</div>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
