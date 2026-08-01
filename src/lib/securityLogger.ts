import { addDoc, collection } from "firebase/firestore";
import { db } from "./firebase";

export const logSecurityEvent = async (
  action: string,
  targetType: string,
  targetId: string,
  targetName: string,
  status: "SUCCESS" | "FAILURE" | "WARNING",
  details: string,
  actorId: string = "system",
  actorName: string = "System",
  workspaceId?: string
) => {
  try {
    const payload: any = {
      action,
      targetType,
      targetId,
      targetName,
      status,
      details,
      actorId,
      actorName,
      ipAddress: "client-side",
      timestamp: new Date().toISOString(),
    };
    if (workspaceId) {
      payload.workspaceId = workspaceId;
    }
    
    await addDoc(collection(db, "auditLogs"), payload);
    
    // Also save to securityEvents if it's high risk or auth related
    if (action.includes("LOGIN") || action.includes("PASSWORD") || action.includes("MFA") || action.includes("WORKSPACE") || action.includes("ROLE") || action.includes("OWNER")) {
      await addDoc(collection(db, "securityEvents"), {
        type: action,
        userId: actorId,
        userName: actorName,
        ipAddress: "client-side",
        device: navigator.userAgent,
        browser: "browser",
        os: "os",
        location: "unknown",
        timestamp: new Date().toISOString(),
        riskLevel: status === "FAILURE" ? "HIGH" : (action.includes("DELETE") || action.includes("ROLE") ? "MEDIUM" : "LOW"),
        ...(workspaceId && { workspaceId })
      });
    }
  } catch (err) {
    console.error("Failed to log security event:", err);
  }
};
