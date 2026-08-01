require('dotenv').config();
const { initializeApp } = require('firebase/app');
const { getFirestore, collection, query, where, or, getDocs } = require('firebase/firestore');

const app = initializeApp({
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
});

const db = getFirestore(app);

async function test() {
  try {
    const q = query(
      collection(db, "projects"),
      or(
        where("ownerId", "==", "test_user"),
        where("managerIds", "array-contains", "test_user"),
        where("memberIds", "array-contains", "test_user")
      )
    );
    await getDocs(q);
    console.log("SUCCESS");
  } catch (e) {
    console.error("ERROR:", e.message);
  }
}
test();
