import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc } from 'firebase/firestore';
import fs from 'fs';

const config = JSON.parse(fs.readFileSync('./firebase-applet-config.json', 'utf8'));

const app = initializeApp(config);
const auth = getAuth(app);
const db = getFirestore(app, config.firestoreDatabaseId);

const email = 'marketing@sm-agency.in';
const password = 'Temp@123456';

async function bootstrap() {
  let user;
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    user = userCredential.user;
    console.log('User created:', user.uid);
  } catch (error) {
    if (error.code === 'auth/email-already-in-use') {
      console.log('User already exists, signing in to get UID...');
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      user = userCredential.user;
      console.log('Signed in, UID:', user.uid);
    } else {
      console.error('Error creating user:', error);
      process.exit(1);
    }
  }

  const userRef = doc(db, 'users', user.uid);
  const userDoc = await getDoc(userRef);
  
  if (!userDoc.exists()) {
    console.log('Creating Firestore document...');
    await setDoc(userRef, {
      id: user.uid,
      email: email,
      displayName: 'Workspace Owner',
      role: 'owner',
      workspaceId: 'default',
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      requiresPasswordChange: true
    });
    console.log('Firestore document created.');
  } else {
    console.log('Firestore document already exists, updating role and password flag...');
    await setDoc(userRef, {
      role: 'owner',
      workspaceId: 'default',
      requiresPasswordChange: true,
      updatedAt: new Date().toISOString()
    }, { merge: true });
    console.log('Firestore document updated.');
  }
  
  // also add them to the default workspace
  const wsRef = doc(db, 'workspaces', 'default');
  const wsDoc = await getDoc(wsRef);
  if (!wsDoc.exists()) {
      await setDoc(wsRef, {
          id: 'default',
          name: 'Main Workspace',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
      });
  }
  
  const memberRef = doc(db, 'workspaces', 'default', 'members', user.uid);
  await setDoc(memberRef, {
      userId: user.uid,
      role: 'owner',
      joinedAt: new Date().toISOString()
  });

  console.log('Bootstrap complete.');
  process.exit(0);
}

bootstrap();
