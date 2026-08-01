import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, doc, setDoc } from "firebase/firestore";
import fs from "fs";

const firebaseConfig = JSON.parse(fs.readFileSync('firebase-applet-config.json', 'utf8'));
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function migrate() {
  const wsSnap = await getDocs(collection(db, "workspaces"));
  let count = 0;
  for (const ws of wsSnap.docs) {
    const data = ws.data();
    if (data.ownerId) {
      await setDoc(doc(db, "workspaces", ws.id, "workspaceMembers", data.ownerId), {
        workspaceId: ws.id,
        userId: data.ownerId,
        role: "OWNER",
        joinedAt: new Date().toISOString()
      }, { merge: true });
      count++;
    }
  }
  console.log(`Migrated ${count} workspaces.`);
  process.exit(0);
}
migrate();
