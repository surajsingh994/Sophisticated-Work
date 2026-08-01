
import { AIConversationRole } from "./index";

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
  progress: number; // 0 to 100
  isTourCompleted: boolean;
  lastStepCompletedAt?: string;
}

export interface ProductTourStep {
  target: string; // CSS selector
  title: string;
  content: string;
  position?: "top" | "bottom" | "left" | "right";
}

export interface DocArticle {
  id: string;
  categoryId: string;
  title: string;
  slug: string;
  content: string; // Markdown
  excerpt: string;
  authorId: string;
  tags: string[];
  viewCount: number;
  helpfulCount: number;
  unhelpfulCount: number;
  relatedArticleIds: string[];
  videoUrl?: string;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DocCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
  order: number;
}

export interface FAQ {
  id: string;
  question: string;
  answer: string;
  categoryId: string;
  order: number;
}

export type FeedbackType = "FEEDBACK" | "BUG" | "FEATURE_REQUEST" | "IMPROVEMENT";
export type FeedbackStatus = "OPEN" | "UNDER_REVIEW" | "PLANNED" | "IN_PROGRESS" | "COMPLETED" | "CLOSED";

export interface Feedback {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  type: FeedbackType;
  title: string;
  description: string;
  screenshots?: string[];
  status: FeedbackStatus;
  votes: number;
  voterIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface RoadmapItem {
  id: string;
  title: string;
  description: string;
  status: "BACKLOG" | "PLANNED" | "IN_PROGRESS" | "RELEASED" | "COMPLETED";
  quarter?: string; // e.g. Q3 2026
  votes: number;
  voterIds: string[];
  tags: string[];
}

export interface ReleaseNote {
  id: string;
  version: string;
  title: string;
  type: "MAJOR" | "MINOR" | "PATCH" | "SECURITY" | "FIX";
  content: string; // Markdown
  publishedAt: string;
  isPublished: boolean;
}

export interface ProductAnnouncement {
  id: string;
  title: string;
  content: string;
  type: "NEW_FEATURE" | "MAINTENANCE" | "TIPS" | "UPDATE";
  isPinned: boolean;
  isDismissible: boolean;
  expiresAt?: string;
  createdAt: string;
}

export interface UserPreferences {
  userId: string;
  language: string;
  timezone: string;
  dateFormat: string;
  timeFormat: "12h" | "24h";
  notifications: {
    email: boolean;
    push: boolean;
    inApp: boolean;
    digest: "NONE" | "DAILY" | "WEEKLY";
  };
  defaultDashboard: string;
  defaultProjectView: "LIST" | "BOARD" | "TIMELINE" | "CALENDAR";
  accessibility: {
    highContrast: boolean;
    reducedMotion: boolean;
    fontSize: "SMALL" | "MEDIUM" | "LARGE";
  };
  ai: {
    enabled: boolean;
    autoSummarize: boolean;
    proactiveSuggestions: boolean;
  };
  sidebar: {
    behavior: "EXPANDED" | "COLLAPSED" | "AUTO";
    showIconsOnly: boolean;
  };
}

export interface SupportTicket {
  id: string;
  userId: string;
  subject: string;
  description: string;
  status: "OPEN" | "PENDING" | "RESOLVED" | "CLOSED";
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  category: string;
  attachments: string[];
  messages: {
    id: string;
    role: AIConversationRole;
    content: string;
    timestamp: string;
    attachments?: string[];
  }[];
  createdAt: string;
  updatedAt: string;
}

export interface ProductHealthMetric {
  id: string;
  workspaceId: string;
  type: "WORKSPACE" | "PROJECT" | "TASK";
  targetId: string;
  score: number; // 0-100
  metrics: {
    activity: number;
    completion: number;
    staleness: number;
    storage: number;
  };
  recommendations: string[];
  updatedAt: string;
}

export interface ProductInsight {
  id: string;
  workspaceId: string;
  type: "DEADLINE_RISK" | "INACTIVE_MEMBERS" | "STALE_TASKS" | "AUTOMATION_OPT" | "STORAGE_OPT";
  title: string;
  description: string;
  priority: "LOW" | "MEDIUM" | "HIGH";
  actionLink?: string;
  createdAt: string;
}

export interface AnalyticsMetric {
  id: string;
  workspaceId: string;
  date: string;
  dau: number;
  wau: number;
  mau: number;
  featureUsage: Record<string, number>;
  tasksCompleted: number;
  projectsCompleted: number;
  storageUsed: number;
  aiRequests: number;
}

export interface SystemDiagnostic {
  id: string;
  component: string;
  status: "HEALTHY" | "DEGRADED" | "DOWN";
  latency?: number;
  lastCheck: string;
  details?: string;
}
