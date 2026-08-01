import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs } from "firebase/firestore";
import fs from "fs";

const firebaseConfig = JSON.parse(fs.readFileSync("./firebase-applet-config.json", "utf-8"));
const app = initializeApp(firebaseConfig);
const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

async function checkTasks() {
  console.log("Fetching tasks from Firestore...");
  const snapshot = await getDocs(collection(db, "tasks"));
  console.log(`Found ${snapshot.docs.length} tasks.`);
  snapshot.docs.forEach(doc => {
    console.log(doc.id, doc.data());
  });
  process.exit(0);
}

checkTasks().catch((e) => {
  console.error(e);
  process.exit(1);
});
