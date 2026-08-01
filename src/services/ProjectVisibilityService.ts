import { collection, query, where } from "firebase/firestore";
import { db } from "../lib/firebase";
import type { Project } from "../types";

export class ProjectVisibilityService {
  static getBaseQuery(workspaceId: string, userId: string, canViewAll: boolean) {
    const projectsRef = collection(db, "projects");
    if (canViewAll) {
      return query(projectsRef, where("workspaceId", "==", workspaceId));
    }
    
    return query(
      projectsRef,
      where("workspaceId", "==", workspaceId),
      where("memberIds", "array-contains", userId)
    );
  }

  static canViewProject(project: Partial<Project>, userId: string, canViewAll: boolean): boolean {
    if (canViewAll) return true;
    if (project.memberIds && project.memberIds.includes(userId)) return true;
    if (project.ownerId === userId) return true;
    if (project.managerIds && project.managerIds.includes(userId)) return true;
    return false;
  }
}
