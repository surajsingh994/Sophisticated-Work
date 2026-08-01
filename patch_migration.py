import re

with open('src/contexts/TaskContext.tsx', 'r') as f:
    content = f.read()

target = """    if (currentWorkspace) {
      const q = query(
        collection(db, "tasks"),"""

replacement = """    if (currentWorkspace) {
      // Start of migration for default sections
      setTimeout(() => {
        const runMigration = async () => {
          if (!user || !currentWorkspace) return;
          try {
            const sectionsRef = query(collection(db, "taskSections"), where("workspaceId", "==", currentWorkspace.id));
            const snapshot = await getDocs(sectionsRef);
            const batch = writeBatch(db);
            let needsMigration = false;
            
            const pMap = new Map();
            snapshot.docs.forEach(doc => {
              const sec = doc.data();
              const pid = sec.projectId || "personal_" + sec.userId;
              if (!pMap.has(pid)) pMap.set(pid, []);
              pMap.get(pid).push({ id: doc.id, ...sec });
            });
            
            for (const [pid, secs] of pMap.entries()) {
              const hasInbox = secs.some(s => s.name === "Inbox");
              const hasTodo = secs.some(s => s.name === "To Do");
              
              if (hasInbox && !hasTodo) {
                needsMigration = true;
                // Rename Inbox -> To Do
                const inbox = secs.find(s => s.name === "Inbox");
                if (inbox) batch.update(doc(db, "taskSections", inbox.id), { name: "To Do" });
                
                // Rename Working On / In Progress
                const workingOn = secs.find(s => s.name === "Working On");
                if (workingOn) batch.update(doc(db, "taskSections", workingOn.id), { name: "In Progress" });
                
                // Remove Upcoming, Waiting, Archived
                const toDelete = secs.filter(s => ["Upcoming", "Waiting", "Archived"].includes(s.name));
                for (const d of toDelete) {
                   batch.delete(doc(db, "taskSections", d.id));
                   // Move tasks to To Do
                   if (inbox) {
                     const tRef = query(collection(db, "tasks"), where("sectionId", "==", d.id));
                     const tSnap = await getDocs(tRef);
                     tSnap.docs.forEach(t => batch.update(t.ref, { sectionId: inbox.id }));
                   }
                }
              }
            }
            if (needsMigration) {
               await batch.commit();
               console.log("Migration complete");
            }
          } catch (err) {
            console.error("Migration error", err);
          }
        };
        runMigration();
      }, 2000);
      
      const q = query(
        collection(db, "tasks"),"""

content = content.replace(target, replacement)
content = content.replace('import { collection, query, where, onSnapshot, doc, setDoc, updateDoc, deleteDoc, writeBatch, serverTimestamp, getDoc, and, or } from "firebase/firestore";', 'import { collection, query, where, onSnapshot, doc, setDoc, updateDoc, deleteDoc, writeBatch, serverTimestamp, getDoc, getDocs, and, or } from "firebase/firestore";')

with open('src/contexts/TaskContext.tsx', 'w') as f:
    f.write(content)

