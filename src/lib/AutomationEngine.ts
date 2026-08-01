import { db } from "./firebase";
import { collection, addDoc, doc, updateDoc, setDoc, getDoc, getDocs, query, where } from "firebase/firestore";
import type { Automation, AutomationLog } from "../types";

export class AutomationEngine {
  
  static async evaluateRules(
    triggerType: string, 
    payload: any, 
    userId: string,
    workspaceId: string
  ) {
    try {
      const q = query(collection(db, "automations"), where("workspaceId", "==", workspaceId), where("status", "==", "ACTIVE"));
      const snapshot = await getDocs(q);
      const activeRules = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Automation));

      for (const rule of activeRules) {
        // Find trigger node
        const triggerNode = rule.nodes?.find(n => n.id.startsWith("trigger"));
        if (!triggerNode) continue;

      const triggerLabel = triggerNode.data?.label || "";
      let matchesTrigger = false;

      // Map node label to triggerType
      if (triggerLabel === "Task Created" && triggerType === "TASK_CREATED") matchesTrigger = true;
      if (triggerLabel === "Status Changed" && triggerType === "STATUS_CHANGED") matchesTrigger = true;
      if (triggerLabel === "Time Reached" && triggerType === "TIME_REACHED") matchesTrigger = true;

      // Add more trigger mappings here if needed
      
      if (!matchesTrigger) continue;

      // Log start
      const startTime = Date.now();
      const logId = `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

      try {
        // Evaluate conditions
        const conditionNodes = this.getConnectedNodes(triggerNode.id, rule.nodes, rule.edges);
        let conditionPassed = true;

        for (const cNode of conditionNodes) {
          if (cNode.id.startsWith("condition")) {
            const conditionLabel = cNode.data?.label || "";
            // Mock condition evaluation for now
            if (conditionLabel.includes("If Status Equals")) {
               // We would check payload.status here
               if (payload.status === "COMPLETED") conditionPassed = false; // Example
            }
          }
        }

        if (!conditionPassed) continue;

        // Execute Actions
        const actionNodes = rule.nodes.filter(n => n.id.startsWith("action"));
        
        for (const aNode of actionNodes) {
          const actionLabel = aNode.data?.label || "";
          await this.executeAction(actionLabel, payload, userId);
        }

        const endTime = Date.now();
        await this.logExecution(logId, rule.id, triggerType, "SUCCESS", userId, startTime, endTime);
        
        // Update success count
        await updateDoc(doc(db, "automations", rule.id), {
          successCount: (rule.successCount || 0) + 1,
          lastRunAt: new Date().toISOString()
        });

      } catch (error: any) {
        const endTime = Date.now();
        await this.logExecution(logId, rule.id, triggerType, "FAILURE", userId, startTime, endTime, error.message);
        
        // Update fail count
        await updateDoc(doc(db, "automations", rule.id), {
          failCount: (rule.failCount || 0) + 1,
          lastRunAt: new Date().toISOString()
        });
      }
      } // Close the for loop here
    } catch (e) {
      console.error("Error evaluating automations:", e);
    }
  }

  static getConnectedNodes(sourceId: string, nodes: any[], edges: any[]): any[] {
    const connectedEdges = edges.filter(e => e.source === sourceId);
    return connectedEdges.map(e => nodes.find(n => n.id === e.target)).filter(Boolean);
  }

  static async executeAction(actionLabel: string, payload: any, userId: string) {
    // Implement action execution logic
    if (actionLabel === "Create Task") {
      const newTaskId = `tsk-${Date.now()}`;
      await setDoc(doc(db, "tasks", newTaskId), {
        id: newTaskId,
        title: "Automated Task",
        description: "Created by automation rule",
        status: "TODO",
        priority: "MEDIUM",
        projectId: payload.projectId || null,
        workspaceId: payload.workspaceId || "ws-1",
        creatorId: "SYSTEM",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
    } else if (actionLabel === "Assign User" || actionLabel === "Assign to QA") {
      if (payload.id) {
         await updateDoc(doc(db, "tasks", payload.id), {
           assigneeId: userId,
           updatedAt: new Date().toISOString()
         });
      }
    } else if (actionLabel === "Send Notification") {
      const notifId = `notif-${Date.now()}`;
      await setDoc(doc(db, "notifications", notifId), {
        id: notifId,
        userId: userId,
        type: "AUTOMATION_ALERT",
        title: "Automation Triggered",
        body: `An automation action executed for ${payload.title || "an item"}`,
        isRead: false,
        createdAt: new Date().toISOString()
      });
    }
  }

  static async logExecution(logId: string, ruleId: string, triggerType: string, status: string, userId: string, startTime: number, endTime: number, error?: string) {
    const log: AutomationLog = {
      id: logId,
      automationId: ruleId,
      triggerType,
      status: status as any,
      triggeredBy: userId,
      startedAt: new Date(startTime).toISOString(),
      completedAt: new Date(endTime).toISOString(),
      durationMs: endTime - startTime,
      error
    };
    await setDoc(doc(db, "automationLogs", logId), log);
  }
}
