import { db } from "./firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

export async function logActivity(action: string, entityId: string, details?: any) {
  try {
    await addDoc(collection(db, "workspace_activity"), {
      action,
      entityId,
      details: details || {},
      timestamp: serverTimestamp()
    });
  } catch (error) {
    console.error("Failed to log activity:", error);
  }
}
