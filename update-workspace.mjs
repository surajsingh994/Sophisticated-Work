import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc } from 'firebase/firestore';
import fs from 'fs';

const config = JSON.parse(fs.readFileSync('./firebase-applet-config.json', 'utf8'));

const app = initializeApp(config);
const auth = getAuth(app);
const db = getFirestore(app, config.firestoreDatabaseId);

const email = 'marketing@sm-agency.in';
const password = 'Temp@123456';

async function updateWs() {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  const uid = userCredential.user.uid;

  const wsRef = doc(db, 'workspaces', 'default');
  const wsDoc = await getDoc(wsRef);
  
  const members = wsDoc.exists() ? (wsDoc.data().members || []) : [];
  if (!members.includes(uid)) {
      members.push(uid);
  }
  
  await setDoc(wsRef, {
      id: 'default',
      name: 'Main Workspace',
      members: members,
      createdAt: wsDoc.exists() && wsDoc.data().createdAt ? wsDoc.data().createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString()
  }, { merge: true });
  
  console.log('Workspace updated with member ID in array.');
  process.exit(0);
}

updateWs();
