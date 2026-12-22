export type ClientStatus = "Active" | "Onboarding" | "Completed" | "Inactive";

export type LeadStatus =
  | "New"
  | "Contacted"
  | "Interested"
  | "Converted"
  | "Lost";

export type FollowUpType = "Call" | "Email" | "Meeting" | "Proposal" | "Check-in";
export type FollowUpPriority = "High" | "Medium" | "Low";
export type ThemeMode = "light" | "dark";

export type ActivityType =
  | "client_added"
  | "client_updated"
  | "client_deleted"
  | "lead_added"
  | "lead_updated"
  | "lead_status_changed"
  | "lead_converted"
  | "lead_deleted"
  | "followup_added"
  | "followup_updated"
  | "followup_completed"
  | "followup_reopened"
  | "followup_deleted"
  | "settings_updated"
  | "data_imported"
  | "demo_reset";

export interface Client {
  id: string;
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  businessType: string;
  status: ClientStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
  sourceLeadId?: string;
  isDemo?: boolean;
}

export interface Lead {
  id: string;
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  source: string;
  estimatedValue: number;
  status: LeadStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
  convertedClientId?: string;
  isDemo?: boolean;
}

export interface FollowUp {
  id: string;
  title: string;
  contactName: string;
  relatedType?: "client" | "lead" | "none";
  relatedId?: string;
  dueDate: string; // YYYY-MM-DD local date string
  type: FollowUpType;
  priority: FollowUpPriority;
  notes: string;
  completed: boolean;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
  isDemo?: boolean;
}

export interface ActivityItem {
  id: string;
  type: ActivityType;
  title: string;
  description: string;
  timestamp: string;
}

export interface WorkspaceSettings {
  businessName: string;
  profileName: string;
  theme: ThemeMode;
}

export interface CRMData {
  version: number;
  clients: Client[];
  leads: Lead[];
  followUps: FollowUp[];
  activities: ActivityItem[];
  settings: WorkspaceSettings;
  lastUpdated: string;
}

export interface BackupPayload {
  app: "CLIENTORA";
  exportedAt: string;
  version: number;
  data: CRMData;
}

export const CLIENT_STATUSES: ClientStatus[] = [
  "Active",
  "Onboarding",
  "Completed",
  "Inactive",
];

export const LEAD_STATUSES: LeadStatus[] = [
  "New",
  "Contacted",
  "Interested",
  "Converted",
  "Lost",
];

export const FOLLOW_UP_TYPES: FollowUpType[] = [
  "Call",
  "Email",
  "Meeting",
  "Proposal",
  "Check-in",
];

export const FOLLOW_UP_PRIORITIES: FollowUpPriority[] = [
  "High",
  "Medium",
  "Low",
];

export const LEAD_SOURCES = [
  "Website",
  "Referral",
  "LinkedIn",
  "Cold Outreach",
  "Partner",
  "Event / Conference",
  "Other",
];

export const BUSINESS_TYPES = [
  "Technology & SaaS",
  "Consulting",
  "E-Commerce",
  "Healthcare",
  "Real Estate & Architecture",
  "Financial Services",
  "Logistics",
  "Creative Agency",
  "Education",
  "Other",
];
