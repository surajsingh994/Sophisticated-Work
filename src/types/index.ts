export type Role = "OWNER" | "ADMIN" | "MANAGER" | "MEMBER" | "GUEST";

export type AvailabilityStatus =
  | "AVAILABLE"
  | "BUSY"
  | "IN_MEETING"
  | "FOCUS_MODE"
  | "ON_LEAVE"
  | "SICK_LEAVE"
  | "VACATION"
  | "OFFLINE";

export type EmploymentStatus =
  | "FULL_TIME"
  | "PART_TIME"
  | "CONTRACTOR"
  | "INTERN";

export type OrganizationRole =
  | "OWNER"
  | "SUPER_ADMIN"
  | "ADMIN"
  | "DIRECTOR"
  | "MANAGER"
  | "TEAM_LEAD"
  | "MEMBER"
  | "GUEST";

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  jobTitle?: string;
  department?: string;
  timeZone: string;
  language: string;
  themePreference: "light" | "dark" | "system";
}

export interface Employee extends User {
  employeeId: string;
  departmentId?: string;
  teamIds: string[];
  managerId?: string;
  phone?: string;
  location?: string;
  joinDate: string;
  employmentStatus: EmploymentStatus;
  skills: string[];
  bio?: string;
  availability: AvailabilityStatus;
  organizationRole: OrganizationRole;
}

export interface Department {
  id: string;
  name: string;
  description?: string;
  color?: string;
  headId?: string;
  isArchived: boolean;
  createdAt: string;
}

export interface Team {
  id: string;
  departmentId?: string;
  name: string;
  description?: string;
  avatarUrl?: string;
  leadId?: string;
  isArchived: boolean;
  createdAt: string;
}

export type ProjectStatus =
  | "PLANNING"
  | "ACTIVE"
  | "ON_HOLD"
  | "COMPLETED"
  | "ARCHIVED"
  | "CANCELLED";
export type ProjectHealth =
  | "EXCELLENT"
  | "GOOD"
  | "NEEDS_ATTENTION"
  | "AT_RISK"
  | "CRITICAL";

export interface Workspace {
  id: string;
  name: string;
  logoUrl?: string;
  plan: "FREE" | "PRO" | "ENTERPRISE";
  role: Role;
}

export interface Project {
  id: string;
  workspaceId: string;
  name: string;
  shortCode: string;
  description?: string;
  icon?: string;
  emoji?: string;
  coverImage?: string;
  brandColor?: string;
  status: ProjectStatus;
  health: ProjectHealth;
  department?: string;
  visibility: "PUBLIC" | "PRIVATE";
  tags: string[];
  ownerId: string;
  memberIds: string[];
  isFavorite: boolean;
  startDate?: string;
  targetDate?: string;
  createdAt: string;
  updatedAt: string;
}

export type TaskStatus =
  | "TODO"
  | "IN_PROGRESS"
  | "IN_REVIEW"
  | "WAITING"
  | "BLOCKED"
  | "COMPLETED"
  | "CANCELLED";
export type TaskPriority = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW" | "NONE";

export interface TaskSection {
  id: string;
  projectId: string;
  name: string;
  order: number;
}

export interface Task {
  id: string;
  projectId: string;
  sectionId?: string;
  parentId?: string;
  taskNumber: number;
  title: string;
  description?: string;
  assigneeId?: string;
  followerIds: string[];
  priority: TaskPriority;
  status: TaskStatus;
  tags: string[];
  startDate?: string;
  dueDate?: string;
  isFavorite: boolean;
  isArchived: boolean;
  estimatedMinutes?: number;
  timeTrackedMinutes?: number;
  plannedDate?: string;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export interface TimeEntry {
  id: string;
  taskId?: string;
  userId: string;
  startTime: string;
  endTime?: string;
  durationSeconds: number;
  description?: string;
}

export interface Goal {
  id: string;
  userId: string;
  title: string;
  description?: string;
  progress: number;
  target: number;
  unit: string;
  timeframe: "DAILY" | "WEEKLY" | "MONTHLY";
  isCompleted: boolean;
  createdAt: string;
}

export interface Note {
  id: string;
  userId: string;
  title: string;
  content: string;
  isPinned: boolean;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Reminder {
  id: string;
  userId: string;
  title: string;
  dueDate: string;
  isCompleted: boolean;
  taskId?: string;
  createdAt: string;
}

export type Reaction = {
  emoji: string;
  userIds: string[];
};

export interface Comment {
  id: string;
  taskId?: string;
  projectId?: string;
  authorId: string;
  content: string; // rich text or markdown
  reactions: Reaction[];
  mentions: string[]; // user IDs
  parentId?: string; // for threaded replies
  isPinned?: boolean;
  isEdited?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ActivityType =
  | "TASK_CREATED"
  | "TASK_UPDATED"
  | "STATUS_CHANGED"
  | "PRIORITY_CHANGED"
  | "DUE_DATE_CHANGED"
  | "ASSIGNEE_CHANGED"
  | "TASK_COMPLETED"
  | "TASK_REOPENED"
  | "COMMENT_ADDED"
  | "ATTACHMENT_ADDED"
  | "MEMBER_ADDED"
  | "MEMBER_REMOVED"
  | "PROJECT_UPDATED"
  | "PROJECT_CREATED";

export interface Activity {
  id: string;
  type: ActivityType;
  actorId: string;
  taskId?: string;
  projectId?: string;
  metadata?: Record<string, any>; // Store previous/new values here
  createdAt: string;
}

export interface Attachment {
  id: string;
  taskId?: string;
  projectId?: string;
  uploaderId: string;
  filename: string;
  url: string;
  size: number; // bytes
  mimeType: string;
  createdAt: string;
}

export type NotificationType =
  | "ASSIGNED_TASK"
  | "MENTIONED"
  | "COMMENT_REPLY"
  | "TASK_COMPLETED"
  | "PROJECT_INVITATION"
  | "FILE_UPLOADED"
  | "DUE_DATE_REMINDER"
  | "STATUS_CHANGED"
  | "PROJECT_UPDATE"
  | "AUTOMATION_SUCCESS"
  | "AUTOMATION_FAILURE";

export interface Notification {
  id: string;
  recipientId: string;
  actorId?: string;
  type: NotificationType;
  title: string;
  body: string;
  link?: string;
  isRead: boolean;
  isArchived?: boolean;
  createdAt: string;
}

export interface Folder {
  id: string;
  name: string;
  parentId?: string;
  workspaceId: string;
  projectId?: string;
  ownerId: string;
  color?: string;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
}

export type FileCategory =
  | "Images"
  | "Videos"
  | "Documents"
  | "Brand Assets"
  | "Templates"
  | "Others";

export interface FileAsset {
  id: string;
  name: string;
  folderId?: string;
  workspaceId: string;
  projectId?: string;
  ownerId: string;
  size: number;
  mimeType: string;
  extension: string;
  url: string;
  thumbnailUrl?: string;
  category: FileCategory;
  tags: string[];
  isStarred: boolean;
  isArchived: boolean;
  inTrash: boolean;
  version: number;
  lastModifiedById: string;
  createdAt: string;
  updatedAt: string;
}

export interface Automation {
  id: string;
  name: string;
  description?: string;
  status: "ACTIVE" | "DRAFT" | "PAUSED" | "ARCHIVED";
  nodes: any[];
  edges: any[];
  creatorId: string;
  workspaceId: string;
  projectId?: string; // If null, it's a workspace-wide automation
  createdAt: string;
  updatedAt: string;
  lastRunAt?: string;
  successCount: number;
  failCount: number;
}

export interface AutomationLog {
  id: string;
  automationId: string;
  status: "SUCCESS" | "FAILURE" | "RUNNING";
  triggerType: string;
  triggeredBy: string;
  startedAt: string;
  completedAt?: string;
  durationMs?: number;
  error?: string;
  details?: any;
}

export type AIConversationRole = "user" | "assistant" | "system";

export interface AIMessage {
  id: string;
  role: AIConversationRole;
  content: string;
  timestamp: string;
}

export interface AIConversation {
  id: string;
  title: string;
  messages: AIMessage[];
  isPinned: boolean;
  isArchived: boolean;
  workspaceId: string;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface AIPrompt {
  id: string;
  title: string;
  content: string;
  category: string;
  isFavorite: boolean;
  workspaceId: string;
  ownerId: string;
  createdAt: string;
}

export interface AITemplate {
  id: string;
  title: string;
  description: string;
  category: string;
  icon: string;
}

export interface AIState {
  conversations: AIConversation[];
  prompts: AIPrompt[];
  templates: AITemplate[];
  isSidebarOpen: boolean;
}

export type ClientStatus = "ACTIVE" | "PROSPECTIVE" | "INACTIVE" | "ARCHIVED";

export interface Client {
  id: string;
  workspaceId: string;
  name: string;
  logoUrl?: string;
  industry?: string;
  description?: string;
  website?: string;
  officeAddress?: string;
  country?: string;
  timeZone?: string;
  companySize?: string;
  status: ClientStatus;
  accountManagerId?: string;
  teamIds: string[];
  tags: string[];
  clientSince?: string;
  createdAt: string;
  updatedAt: string;
}

export type ContactDesignation =
  | "PRIMARY"
  | "SECONDARY"
  | "DECISION_MAKER"
  | "BILLING"
  | "OTHER";

export interface Contact {
  id: string;
  clientId: string;
  name: string;
  designation: ContactDesignation;
  jobTitle?: string;
  department?: string;
  email: string;
  phone?: string;
  linkedIn?: string;
  preferredCommunication?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Brand {
  id: string;
  clientId: string;
  name: string;
  logoUrl?: string;
  brandColors?: string[];
  brandGuidelinesUrl?: string;
  website?: string;
  socialLinks?: Record<string, string>;
  projectIds: string[];
  createdAt: string;
  updatedAt: string;
}

export type DeliverableStatus =
  | "PLANNED"
  | "IN_PROGRESS"
  | "IN_REVIEW"
  | "COMPLETED"
  | "CANCELLED";

export interface Deliverable {
  id: string;
  clientId: string;
  projectId?: string;
  title: string;
  description?: string;
  taskIds: string[];
  dueDate?: string;
  status: DeliverableStatus;
  ownerId: string;
  attachments: string[];
  version: number;
  approvalStatus?: ApprovalStatus;
  createdAt: string;
  updatedAt: string;
}

export type ApprovalStatus =
  | "DRAFT"
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "APPROVED"
  | "REJECTED"
  | "REVISION_REQUESTED";

export interface Approval {
  id: string;
  deliverableId: string;
  clientId: string;
  requestedById: string;
  status: ApprovalStatus;
  feedback?: string;
  createdAt: string;
  updatedAt: string;
}

export type IntegrationCategory =
  | "Communication"
  | "Productivity"
  | "Product"
  | "Storage"
  | "Design"
  | "Development"
  | "Finance"
  | "HR"
  | "AI"
  | "Automation"
  | "Analytics"
  | "Social Media"
  | "Calendar";

export type IntegrationStatus =
  | "CONNECTED"
  | "DISCONNECTED"
  | "FAILED"
  | "PENDING"
  | "COMING_SOON";

export interface Integration {
  id: string;
  name: string;
  description: string;
  category: IntegrationCategory;
  logoUrl?: string;
  developer: string;
  version: string;
  isPopular?: boolean;
  isFeatured?: boolean;
  isComingSoon?: boolean;
  permissionsRequired: string[];
  features: string[];
  screenshots?: string[];
}

export interface ConnectedAccount {
  id: string;
  integrationId: string;
  workspaceId: string;
  userId: string;
  accountName: string;
  status: IntegrationStatus;
  lastSync?: string;
  syncFrequency: string;
  permissionsGranted: string[];
  createdAt: string;
  updatedAt: string;
}

export interface SyncLog {
  id: string;
  connectedAccountId: string;
  integrationId: string;
  status: "SUCCESS" | "FAILED" | "IN_PROGRESS";
  errorMessage?: string;
  recordsSynced: number;
  startedAt: string;
  completedAt?: string;
}

export interface Webhook {
  id: string;
  workspaceId: string;
  name: string;
  url: string;
  secretKeyPlaceholder: string;
  events: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ApiKey {
  id: string;
  workspaceId: string;
  name: string;
  prefix: string;
  permissions: string[];
  expiresAt?: string;
  lastUsedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Organization {
  id: string;
  name: string;
  logoUrl?: string;
  domain: string;
  regionalSettings: {
    timezone: string;
    language: string;
    dateFormat: string;
    timeFormat: string;
  };
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  status: "ACTIVE" | "DISABLED" | "SUSPENDED" | "INVITED";
  department: string;
  role: string;
  teams: string[];
  lastLogin?: string;
  authStatus: "MFA_ENABLED" | "PASSWORD_ONLY" | "SSO";
  workspaceIds: string[];
}

export interface AdminWorkspace {
  id: string;
  name: string;
  ownerId: string;
  status: "ACTIVE" | "ARCHIVED";
  userCount: number;
  storageUsed: number;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  action: string;
  actorId: string;
  actorName: string;
  targetType: string;
  targetId: string;
  targetName: string;
  ipAddress: string;
  timestamp: string;
  details: string;
  status: "SUCCESS" | "FAILURE" | "WARNING";
}

export interface SecurityEvent {
  id: string;
  type:
    | "LOGIN_SUCCESS"
    | "LOGIN_FAILURE"
    | "PASSWORD_CHANGED"
    | "MFA_ENABLED"
    | "MFA_DISABLED"
    | "SESSION_REVOKED";
  userId: string;
  userName: string;
  ipAddress: string;
  device: string;
  browser: string;
  os: string;
  location: string;
  timestamp: string;
  riskLevel: "LOW" | "MEDIUM" | "HIGH";
}
