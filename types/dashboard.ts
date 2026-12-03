export type StatTone = "navy" | "gold" | "green" | "blue";
export type ActionTone = "navy" | "gold" | "green" | "blue";
export type JobStatus = "Aktif" | "Draf" | "Ditutup";
export type ApplicantStatus = "Baru" | "Ditinjau" | "Wawancara" | "Diterima" | "Ditolak";
export type EventTone = "navy" | "gold" | "green" | "blue";
export type PerformanceStatus = "Stabil" | "Naik" | "Perlu Perhatian";
export type ResourceTone = "navy" | "gold" | "green" | "blue";

export interface DashboardCompany {
  name: string;
  shortName: string;
  tagline: string;
  industry: string;
  location: string;
  logo: string;
}

export interface DashboardNavCounts {
  lowongan: number;
  pelamar: number;
  notifikasi: number;
}

export interface DashboardStat {
  id: string;
  label: string;
  value: string;
  change: string;
  detail: string;
  icon: string;
  tone: StatTone;
}

export interface DashboardQuickAction {
  id: string;
  label: string;
  description: string;
  icon: string;
  tone: ActionTone;
}

export interface DashboardJob {
  id: string;
  title: string;
  employmentType: string;
  location: string;
  applicants: number;
  status: JobStatus;
  salary: string;
}

export interface DashboardApplicant {
  id: string;
  name: string;
  position: string;
  status: ApplicantStatus;
  appliedAt: string;
  email: string;
  phone: string;
  experience: string;
  education: string;
  city: string;
}

export interface DashboardCandidate {
  id: string;
  name: string;
  education: string;
  skills: string[];
  experience: string;
  compatibility: number;
  matchedPosition: string;
  location: string;
}

export interface DashboardActivity {
  id: string;
  title: string;
  date: string;
  month: string;
  time: string;
  type: string;
}

export interface DashboardEvent {
  id: string;
  title: string;
  detail: string;
  time: string;
  icon: string;
  tone: EventTone;
}

export interface DashboardPerformance {
  id: string;
  title: string;
  views: number;
  applicants: number;
  interviews: number;
  progress: number;
  trend: string;
  status: PerformanceStatus;
}

export interface DashboardAchievement {
  id: string;
  label: string;
  value: string;
  description: string;
  icon: string;
  tone: ActionTone;
  progress: number;
}

export interface DashboardTeamMember {
  id: string;
  name: string;
  role: string;
  status: string;
  tasks: number;
}

export interface DashboardResource {
  id: string;
  title: string;
  description: string;
  category: string;
  icon: string;
  tone: ResourceTone;
  readTime: string;
}

export interface DashboardAnalyticsPoint {
  label: string;
  applicants: number;
  hired: number;
}

export type AnalyticsRange = "7 Bulan" | "30 Hari" | "12 Bulan";

export interface DashboardData {
  company: DashboardCompany;
  notificationCount: number;
  navCounts: DashboardNavCounts;
  stats: DashboardStat[];
  quickActions: DashboardQuickAction[];
  jobs: DashboardJob[];
  applicants: DashboardApplicant[];
  candidates: DashboardCandidate[];
  activities: DashboardActivity[];
  events: DashboardEvent[];
  performance: DashboardPerformance[];
  achievements: DashboardAchievement[];
  team: DashboardTeamMember[];
  resources: DashboardResource[];
  analytics: Record<AnalyticsRange, DashboardAnalyticsPoint[]>;
}
