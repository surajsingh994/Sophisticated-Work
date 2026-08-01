import re

with open('src/contexts/TaskContext.tsx', 'r') as f:
    content = f.read()

target = """  useEffect(() => {
    if (!user) return;"""

replacement = """  useEffect(() => {
    if (!user) return;
    
    // Default Sections Migration
    if (currentWorkspace) {
      setTimeout(() => {
        const runMigration = async () => {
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
              const hasInbox = secs.some(s => s.name === "Inbox" || s.name === "To Do");
              if (!hasInbox) continue; // nothing to migrate
              
              const todo = secs.find(s => s.name === "To Do");
              const inbox = secs.find(s => s.name === "Inbox");
              
              // Only run if there's no To Do but there is Inbox
              if (inbox && !todo) {
                needsMigration = true;
                batch.update(doc(db, "taskSections", inbox.id), { name: "To Do" });
              }
              
              const workingOn = secs.find(s => s.name === "Working On" || s.name === "In Progress");
              if (workingOn && workingOn.name === "Working On") {
                needsMigration = true;
                batch.update(doc(db, "taskSections", workingOn.id), { name: "In Progress" });
              }
              
              const toDelete = secs.filter(s => ["Upcoming", "Waiting", "Archived"].includes(s.name));
              for (const d of toDelete) {
                 needsMigration = true;
                 batch.delete(doc(db, "taskSections", d.id));
                 
                 // Fallback to inbox/todo if we delete a section
                 const targetTodoId = todo?.id || inbox?.id;
                 if (targetTodoId) {
                   const tRef = query(collection(db, "tasks"), where("sectionId", "==", d.id));
                   const tSnap = await getDocs(tRef);
                   tSnap.docs.forEach(t => batch.update(t.ref, { sectionId: targetTodoId }));
                   
                   const ptRef = query(collection(db, "tasks"), where("personalSectionId", "==", d.id));
                   const ptSnap = await getDocs(ptRef);
                   ptSnap.docs.forEach(t => batch.update(t.ref, { personalSectionId: targetTodoId }));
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
      }, 3000);
    }
"""

content = content.replace(target, replacement)
content = content.replace('import { collection, query, where, onSnapshot, doc, setDoc, updateDoc, deleteDoc, writeBatch, serverTimestamp, getDoc, and, or } from "firebase/firestore";', 'import { collection, query, where, onSnapshot, doc, setDoc, updateDoc, deleteDoc, writeBatch, serverTimestamp, getDoc, getDocs, and, or } from "firebase/firestore";')

with open('src/contexts/TaskContext.tsx', 'w') as f:
    f.write(content)

