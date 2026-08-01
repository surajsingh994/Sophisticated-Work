import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, doc, getDoc } from 'firebase/firestore';
import fs from 'fs';

const config = JSON.parse(fs.readFileSync('./firebase-applet-config.json', 'utf8'));
const app = initializeApp(config);
const auth = getAuth(app);
const db = getFirestore(app, config.firestoreDatabaseId);

const email = 'marketing@sm-agency.in';
const password = 'Temp@123456';

async function check() {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  const uid = userCredential.user.uid;
  const userRef = doc(db, 'users', uid);
  const userDoc = await getDoc(userRef);
  
  console.log("UID:", uid);
  console.log("Firestore Data:", userDoc.data());
  process.exit(0);
}
check();
