export type WorkSystem = "WFO" | "Hybrid" | "WFH";

export type RecruitmentStage = {
  id: string;
  title: string;
  detail: string;
  offsetDays: number;
};

export type JobDraft = {
  title: string;
  category: string;
  subcategory: string;
  quota: number;
  employmentType: string;
  level: string;
  workSystem: WorkSystem;
  province: string;
  city: string;
  address: string;
  description: string;
  responsibilities: string[];
  skills: string[];
  benefits: string[];
  salaryMode: "range" | "fixed" | "negotiable";
  minimumSalary: string;
  maximumSalary: string;
  fixedSalary: string;
  salaryPeriod: string;
  selectionStages: RecruitmentStage[];
};

export const JOB_DRAFT_KEY = "poliran-job-draft";

export const emptyJobDraft: JobDraft = {
  title: "",
  category: "",
  subcategory: "",
  quota: 1,
  employmentType: "",
  level: "",
  workSystem: "WFO",
  province: "",
  city: "",
  address: "",
  description: "",
  responsibilities: [""],
  skills: [],
  benefits: [],
  salaryMode: "range",
  minimumSalary: "",
  maximumSalary: "",
  fixedSalary: "",
  salaryPeriod: "Per Bulan",
  selectionStages: [],
};

export function readJobDraft(): JobDraft {
  if (typeof window === "undefined") return emptyJobDraft;
  try {
    const stored = window.sessionStorage.getItem(JOB_DRAFT_KEY);
    if (!stored) return emptyJobDraft;
    return { ...emptyJobDraft, ...JSON.parse(stored) as Partial<JobDraft> };
  } catch {
    return emptyJobDraft;
  }
}

export function saveJobDraft(changes: Partial<JobDraft>) {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(
    JOB_DRAFT_KEY,
    JSON.stringify({ ...readJobDraft(), ...changes }),
  );
}
