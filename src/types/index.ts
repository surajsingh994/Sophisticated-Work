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
  | "INTERN"
  | "TERMINATED"
  | "DELETED";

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
  firstName?: string;
  lastName?: string;
  displayName?: string;
  email: string;
  avatarUrl?: string;
  photoURL?: string;
  avatarUpdatedAt?: string;
  jobTitle?: string;
  department?: string;
  bio?: string;
  phone?: string;
  timeZone: string;
  language: string;
  dateFormat?: string;
  timeFormat?: string;
  region?: string;
  profileColor?: string;
  profileVisibility?: "public" | "workspace" | "private";
  themePreference: "light" | "dark" | "system";
  role?: string;
  permissionLevel?: string;
  isWorkspaceOwner?: boolean;
  isSystemAdmin?: boolean;
  layoutDensity?: "comfortable" | "compact" | "spacious";
  sidebarBehavior?: "default" | "collapsed" | "hover";
  onboardingCompleted?: boolean;
}

export interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  isCompleted: boolean;
  order: number;
}

export interface OnboardingState {
  userId: string;
  steps: OnboardingStep[];
  progress: number;
  isTourCompleted: boolean;
  lastStepCompletedAt?: string;
}

export interface Employee extends User {
  deletedAt?: string; // Soft delete
  status?: "ACTIVE" | "DEACTIVATED" | "ARCHIVED";
  employeeId: string;
  userId: string;
  workspaceId: string;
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
  isFolder?: boolean;
  createdAt: string;
}

export type TeamVisibility = "PUBLIC" | "PRIVATE";
export type TeamStatus = "ACTIVE" | "INACTIVE" | "ARCHIVED" | "DELETED";

export interface Team {
  id: string;
  workspaceId: string;
  departmentId?: string;
  name: string;
  description?: string;
  color?: string;
  icon?: string;
  leadId?: string;
  visibility: TeamVisibility;
  status: TeamStatus;
  isArchived: boolean;
  isFolder?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type TeamMemberStatus = "ACTIVE" | "INACTIVE";
export type TeamMemberRole = "OWNER" | "ADMIN" | "MANAGER" | "MEMBER" | "GUEST";

export interface TeamMember {
  id: string;
  userId: string;
  teamId: string;
  role: TeamMemberRole;
  invitationStatus?: string;
  status: TeamMemberStatus;
  joinedAt: string;
  lastActiveAt?: string;
}

export type InvitationStatus = "PENDING" | "ACCEPTED" | "DECLINED" | "EXPIRED";

export interface Invitation {
  id: string;
  email: string;
  teamId: string;
  role: TeamMemberRole;
  invitedBy: string;
  status: InvitationStatus;
  expiresAt: string;
  createdAt: string;
}

export type ProjectStatus =
  | "PLANNING"
  | "ACTIVE"
  | "ON_HOLD"
  | "COMPLETED"
  | "ARCHIVED"
  | "CANCELLED"
  | "DELETED";
export type ProjectHealth =
  | "EXCELLENT"
  | "GOOD"
  | "NEEDS_ATTENTION"
  | "AT_RISK"
  | "CRITICAL";

export interface Workspace {
  id: string;
  name: string;
  slug?: string;
  logoUrl?: string;
  icon?: string;
  brandColor?: string;
  businessInformation?: string;
  timeZone?: string;
  language?: string;
  country?: string;
  currency?: string;
  industry?: string;
  companySize?: string;
  ownerId?: string;
  members?: string[];
  plan: "FREE" | "PRO" | "ENTERPRISE";
  role?: Role; // The user's role in this workspace (client-side convenience)
  status?: "ACTIVE" | "ARCHIVED" | "DELETED";
  deleted?: boolean;
  isArchived?: boolean;
  isDeleted?: boolean;
  createdBy?: string;
  visibility?: string;
  assignedUsers?: string[];
  deletedBy?: string;
  createdAt?: string;
  updatedAt?: string;
  archivedAt?: string;
  deletedAt?: string;
}

export interface WorkspaceMember {
  id: string;
  workspaceId: string;
  userId?: string;
  firstName?: string;
  lastName?: string;
  displayName: string;
  email: string;
  phone?: string;
  photoURL?: string;
  department?: string;
  jobTitle?: string;
  role: string;
  permissions?: string[];
  employmentType?: string;
  timeZone?: string;
  status: 'ACTIVE' | 'INACTIVE' | 'ARCHIVED' | 'SUSPENDED';
  managerId?: string;
  notes?: string;
  joinedAt: string;
  lastActive?: string;
}

export interface WorkspaceInvitation {
  id: string;
  workspaceId: string;
  workspaceName: string;
  email: string;
  role: Role;
  status: "PENDING" | "ACCEPTED" | "DECLINED" | "EXPIRED";
  invitedBy: string;
  createdAt: string;
  expiresAt: string;
  acceptedAt?: string;
  acceptedBy?: string;
}


export interface ProjectMember {
  userId: string;
  role: "PROJECT_MANAGER" | "CONTRIBUTOR" | "VIEWER" | "CUSTOM_ROLE";
  accessLevel: "FULL_ACCESS" | "EDIT" | "COMMENT" | "VIEW_ONLY";
  assignedAt: string;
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
  businessInformation?: string;
  status: ProjectStatus;
  health: ProjectHealth;
  department?: string;
  visibility: "PUBLIC" | "PRIVATE" | "WORKSPACE";
  tags: string[];
  isArchived?: boolean;
  isDeleted?: boolean;
  createdBy?: string;
  assignedUsers?: string[];
  ownerId: string;
  managerIds: string[];
  memberIds: string[];
  viewerIds?: string[];
  members?: ProjectMember[];
  priority?: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  startDate?: string;
  targetDate?: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
  completionCelebrationShown?: boolean;
}

export type TaskStatus =
  | "TODO"
  | "IN_PROGRESS"
  | "IN_REVIEW"
  | "WAITING"
  | "BLOCKED"
  | "COMPLETED"
  | "CANCELLED"
  | "ARCHIVED"
  | "DELETED";
export type TaskPriority = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW" | "NONE";

export interface TaskSection {
  id: string;
  workspaceId?: string;
  projectId: string;
  userId?: string;
  name: string;
  order: number;
  isCollapsed?: boolean;
  isHidden?: boolean;
  isSystem?: boolean;
  icon?: string;
  color?: string;
  description?: string;
}

export interface Task {
  id: string;
  workspaceId: string;
  projectId?: string;
  sectionId?: string;
  personalSectionId?: string;
  isPinned?: boolean;
  pinnedBy?: string[];
  parentId?: string;
  taskNumber: number;
  isFavorite?: boolean;
  title: string;
  description?: string;
  assigneeId?: string;
  assigneeUid?: string;
  assigneeName?: string;
  assigneeEmail?: string;
  assignedBy?: string;
  assignedAt?: string;
  reporterId?: string;
  followerIds: string[];
  watcherIds?: string[];
  labels?: string[];
  priority: TaskPriority;
  status: TaskStatus;
  tags: string[];
  startDate?: string;
  dueDate?: string;
  estimatedMinutes?: number;
  timeTrackedMinutes?: number;
  completionPercentage?: number;
  position?: number;
  attachmentCount?: number;
  commentCount?: number;
  checklistCount?: number;
  subtaskCount?: number;
  isArchived: boolean;
  isFolder?: boolean;
  isDeleted?: boolean;
  createdBy?: string;
  visibility?: string;
  ownerId?: string;
  assignedUsers?: string[];
  plannedDate?: string;
  checklists?: {
    id: string;
    title: string;
    items: { id: string; content: string; isCompleted: boolean }[];
  }[];
  creatorId?: string;
  updaterId?: string;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  deletedAt?: string;
  previousSectionId?: string;
  completedBy?: string;
  archivedAt?: string;
  archivedBy?: string;
}

export interface TimeEntry {
  id: string;
  taskId?: string;
  workspaceId?: string;
  userId: string;
  startTime: string;
  endTime?: string;
  durationSeconds: number;
  description?: string;
}

export interface Goal {
  id: string;
  workspaceId?: string;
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
  workspaceId?: string;
  userId: string;
  title: string;
  content: string;
  isPinned: boolean;
  isArchived: boolean;
  isFolder?: boolean;
  createdAt: string;
  updatedAt: string;
  
  // Knowledge Hub Fields
  spaceId?: string;
  folderId?: string;
  coverImage?: string;
  icon?: string;
  tags?: string[];
  status?: "DRAFT" | "IN_REVIEW" | "APPROVED" | "PUBLISHED" | "ARCHIVED";
  collaborators?: string[];
  version?: number;
  type?: "DOCUMENT" | "WIKI" | "SOP" | "MEETING_NOTE" | "RESEARCH" | "TEMPLATE" | string;
}

export interface KnowledgeSpace {
  id: string;
  name: string;
  icon?: string;
  color?: string;
  description?: string;
  workspaceId: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  isPrivate?: boolean;
  memberIds?: string[];
}

export interface KnowledgeFolder {
  id: string;
  name: string;
  spaceId: string;
  parentId?: string | null;
  icon?: string;
  color?: string;
  workspaceId: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface Reminder {
  id: string;
  workspaceId?: string;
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
  workspaceId?: string;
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
  workspaceId?: string;
  projectId?: string;
  metadata?: Record<string, any>; // Store previous/new values here
  createdAt: string;
}

export interface Attachment {
  id: string;
  taskId?: string;
  workspaceId?: string;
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
  | "COMMENT_ADDED"
  | "REPLY_ADDED"
  | "COMMENT_REPLY"
  | "TASK_COMPLETED"
  | "PROJECT_INVITATION"
  | "TEAM_INVITATION"
  | "MEMBER_JOINED"
  | "FILE_UPLOADED"
  | "ATTACHMENT_ADDED"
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
  folderId: string;
  workspaceId: string;
  projectId?: string;
  parentFolderId?: string;
  folderName: string;
  folderColor?: string;
  folderIcon?: string;
  description?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  isArchived: boolean;
  isFolder?: boolean;
  isDeleted: boolean;
  sortOrder: number;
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
  originalName?: string;
  folderId?: string;
  workspaceId: string;
  projectId?: string;
  taskId?: string;
  ownerId: string;
  size: number;
  mimeType: string;
  extension: string;
  url: string;
  storageUrl?: string;
  thumbnailUrl?: string;
  category: FileCategory;
  tags: string[];
  isStarred: boolean;
  isArchived: boolean;
  isFolder?: boolean;
  inTrash: boolean;
  version: number;
  lastModifiedById: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

export interface FileVersion {
  id: string;
  fileId: string;
  versionNumber: number;
  uploadedBy: string;
  uploadDate: string;
  notes?: string;
  url: string;
  size: number;
}


export interface Automation {
  id: string;
  name: string;
  description?: string;
  status: "ACTIVE" | "DRAFT" | "PAUSED" | "ARCHIVED";
  enabled?: boolean;
  trigger?: any; // The main trigger configuration
  conditions?: any[];
  actions?: any[];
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
  resourceId?: string;
  resourceType?: string;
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
  isFolder?: boolean;
  workspaceId: string;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface AIPrompt {
  id: string;
  isFavorite?: boolean;
  title: string;
  content: string;
  category: string;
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

// Product Growth & Customer Experience Types
export type AnnouncementType = "NEW_FEATURE" | "MAINTENANCE" | "TIPS" | "UPDATE" | "FEATURE";

export interface ProductAnnouncement {
  id: string;
  title: string;
  content: string;
  type: AnnouncementType;
  date: string;
  isDismissible: boolean;
  isDismissed?: boolean;
  link?: string;
  createdAt?: string;
}

export type TicketStatus = "OPEN" | "IN_PROGRESS" | "PENDING" | "RESOLVED" | "CLOSED";
export type TicketPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export interface SupportTicket {
  id: string;
  userId: string;
  workspaceId: string;
  subject: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  category: string;
  attachments?: string[];
  messages?: { id: string; role: string; content: string; timestamp: string }[];
  createdAt: string;
  updatedAt: string;
}

export interface ProductInsight {
  id: string;
  title: string;
  description: string;
  type: "STORAGE" | "AUTOMATION" | "AI" | "ADOPTION";
  impact: "HIGH" | "MEDIUM" | "LOW";
  actionLink?: string;
}

export type RoadmapStatus = "PLANNED" | "IN_PROGRESS" | "RELEASED" | "COMPLETED" | "COMING_SOON";

export interface RoadmapItem {
  id: string;
  title: string;
  description: string;
  status: RoadmapStatus;
  votes: number;
  voterIds: string[];
  quarter: string;
  category: string;
  tags?: string[];
  isVoted?: boolean;
}

export interface ReleaseNote {
  id: string;
  version: string;
  title: string;
  date: string;
  publishedAt: string;
  content: string;
  type: "MAJOR" | "MINOR" | "PATCH" | "SECURITY";
  description: string;
  changes: {
    type: "NEW" | "FIX" | "IMPROVEMENT" | "SECURITY";
    text: string;
  }[];
}

export interface FeedbackItem {
  id: string;
  userId: string;
  userName: string;
  userEmail?: string;
  type: "BUG" | "FEATURE" | "IMPROVEMENT";
  title: string;
  description: string;
  status: "PENDING" | "UNDER_REVIEW" | "PLANNED" | "REJECTED" | "OPEN";
  votes: number;
  voterIds: string[];
  createdAt: string;
  updatedAt?: string;
}

export interface HelpArticle {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  lastUpdated: string;
  isPopular?: boolean;
}

// Developer Platform & Ecosystem Types
export interface DeveloperApp {
  id: string;
  name: string;
  description: string;
  category: string;
  clientId: string;
  clientSecret: string;
  redirectUrls: string[];
  webhookUrl?: string;
  webhookEvents?: string[];
  webhookSecret?: string;
  scopes: string[];
  isPublished?: boolean;
  rating?: number;
  developer: string;
  version: string;
  createdAt: string;
  updatedAt: string;
  userId: string;
  workspaceId: string;
  status: "ACTIVE" | "PENDING" | "REVOKED";
  rateLimitRequestsPerMin?: number;
  totalRequests?: number;
  errorRate?: number;
}

export interface ApiLogEntry {
  id: string;
  appId?: string;
  apiKeyId?: string;
  endpoint: string;
  method: string;
  statusCode: number;
  durationMs: number;
  timestamp: string;
  errorMessage?: string;
  clientIp?: string;
  scopes?: string[];
}



export interface AIPreferences {
  enabled: boolean;
  autoSummarize: boolean;
  proactiveSuggestions: boolean;
  smartReply: boolean;
  projectHealthAI: boolean;
}

export interface ShortcutPreferences {
  quickSearch: boolean;
  createTask: boolean;
  createProject: boolean;
  openInbox: boolean;
  focusMode: boolean;
  navigation: boolean;
}

export interface AccessibilityPreferences {
  reducedMotion: boolean;
  highContrast: boolean;
  largeText: boolean;
  keyboardNavigation: boolean;
  focusIndicators: boolean;
}

export interface NotificationPreferences {
  taskAssignments: { push: boolean; email: boolean };
  mentions: { push: boolean; email: boolean };
  projectUpdates: { push: boolean; email: boolean };
  fileUploads: { push: boolean; email: boolean };
  quietHours: { enabled: boolean; start: string; end: string };
}

export interface UserSettings {
  notificationPreferences: NotificationPreferences;
  aiPreferences: AIPreferences;
  shortcutPreferences: ShortcutPreferences;
  accessibilityPreferences: AccessibilityPreferences;
}
