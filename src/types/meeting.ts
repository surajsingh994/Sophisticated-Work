export type MeetingType =
  | "Daily Standup"
  | "Sprint Planning"
  | "Sprint Review"
  | "Retrospective"
  | "One-on-One"
  | "Sales Call"
  | "Client Meeting"
  | "Discovery Call"
  | "Marketing Meeting"
  | "HR Meeting"
  | "Interview"
  | "Board Meeting"
  | "Town Hall"
  | "Brainstorm"
  | "Custom";

export type MeetingStatus = "Scheduled" | "In Progress" | "Completed" | "Cancelled";

export type AttendeeRSVP = "Accepted" | "Declined" | "Tentative" | "Pending";

export type AttendeeRole = "Organizer" | "Host" | "Presenter" | "Recorder" | "Participant" | "Observer";

export interface MeetingAttendee {
  userId: string;
  role: AttendeeRole;
  rsvp: AttendeeRSVP;
  isRequired: boolean;
}

export interface ActionItem {
  id: string;
  meetingId: string;
  title: string;
  ownerId: string;
  dueDate: string;
  priority: "Low" | "Medium" | "High";
  status: "Pending" | "In Progress" | "Completed";
  linkedTaskId?: string;
  progress?: number;
}

export interface MeetingDecision {
  id: string;
  meetingId: string;
  description: string;
  status: "Approved" | "Rejected" | "Pending" | "Escalated";
  recordedAt: string;
  recordedBy: string;
}

export interface Meeting {
  id: string;
  workspaceId: string;
  title: string;
  description?: string;
  meetingType: MeetingType;
  projectId?: string;
  department?: string;
  teamId?: string;
  clientId?: string;
  organizerId: string;
  attendees: MeetingAttendee[];
  date: string;
  startTime: string;
  endTime: string;
  timeZone: string;
  location?: string;
  videoLink?: string;
  status: MeetingStatus;
  
  // AI & Content
  agenda?: string;
  notes?: string;
  recordingUrl?: string;
  attachments?: string[];
  
  // AI Outputs
  transcript?: string;
  executiveSummary?: string;
  detailedSummary?: string;
  discussionPoints?: string[];
  risks?: string[];
  opportunities?: string[];
  pendingQuestions?: string[];
  extractedActionItems?: any[];
  extractedDecisions?: any[];

  privacy: "Private" | "Project Members" | "Workspace" | "Custom Invitees";
  
  createdAt: string;
  updatedAt: string;
}
