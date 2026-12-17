import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { Job } from "@/lib/jobs";
import {
  formatSalary,
  shortEmploymentLabel,
  todayInJakarta,
  workSystemLabel,
  type JobPostingInput,
  type ValidJobPosting,
} from "@/lib/job-options";

export const jobListSelect = {
  id: true,
  title: true,
  category: true,
  employmentType: true,
  experienceLevel: true,
  experience: true,
  workSystem: true,
  city: true,
  province: true,
  salaryMode: true,
  minimumSalary: true,
  maximumSalary: true,
  salaryPeriod: true,
  deadline: true,
  status: true,
  publishedAt: true,
  createdAt: true,
  company: { select: { displayName: true, logoImage: true } },
} satisfies Prisma.JobVacancySelect;

type JobListRow = Prisma.JobVacancyGetPayload<{ select: typeof jobListSelect }>;

/** Deadline is a DATE column, so compare against today's date at UTC midnight. */
export function startOfTodayForDateColumn(): Date {
  return new Date(`${todayInJakarta()}T00:00:00.000Z`);
}

export function toJobCard(row: JobListRow): Job {
  return {
    id: row.id,
    title: row.title,
    company: row.company.displayName,
    companyLogo: row.company.logoImage,
    location: row.city,
    employment: shortEmploymentLabel(row.employmentType),
    experience: row.experience ?? row.experienceLevel ?? "",
    category: row.category,
    workSystem: workSystemLabel(row.workSystem),
    salary: formatSalary(row.salaryMode as "RANGE" | "FIXED" | "NEGOTIABLE", row.minimumSalary, row.maximumSalary, row.salaryPeriod),
    deadline: row.deadline?.toISOString().slice(0, 10) ?? "",
  };
}

function asText(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function asStrings(value: unknown) {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string").map((item) => item.trim()).filter(Boolean)
    : [];
}

function asStages(value: unknown): JobPostingInput["selectionStages"] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is Record<string, unknown> => !!item && typeof item === "object")
    .map((item) => ({
      title: asText(item.title),
      detail: asText(item.detail),
      days: typeof item.days === "number" ? String(item.days) : asText(item.days),
    }));
}

/** Parses an untrusted request body into the posting form shape. */
export function parseJobPostingInput(body: Record<string, unknown>): JobPostingInput {
  return {
    title: asText(body.title),
    category: asText(body.category),
    subcategory: asText(body.subcategory),
    quota: typeof body.quota === "number" ? body.quota : Number(body.quota),
    employmentType: asText(body.employmentType),
    level: asText(body.level),
    workSystem: asText(body.workSystem),
    province: asText(body.province),
    city: asText(body.city),
    address: asText(body.address),
    description: asText(body.description),
    responsibilities: asStrings(body.responsibilities),
    education: asText(body.education),
    studyField: asText(body.studyField),
    experience: asText(body.experience),
    requiredDocuments: asStrings(body.requiredDocuments),
    cvRequirement: body.cvRequirement === "OPTIONAL" ? "OPTIONAL" : "REQUIRED",
    portfolioRequirement: body.portfolioRequirement === "OPTIONAL" ? "OPTIONAL" : "REQUIRED",
    skills: asStrings(body.skills),
    requirements: asText(body.requirements),
    preferredQualifications: asText(body.preferredQualifications),
    benefits: asStrings(body.benefits),
    extraBenefits: asText(body.extraBenefits),
    salaryMode: asText(body.salaryMode) as JobPostingInput["salaryMode"],
    minimumSalary: asText(body.minimumSalary),
    maximumSalary: asText(body.maximumSalary),
    fixedSalary: asText(body.fixedSalary),
    salaryPeriod: asText(body.salaryPeriod),
    deadline: asText(body.deadline),
    selectionStages: asStages(body.selectionStages),
    integrityAccepted: body.integrityAccepted === true,
  };
}

/** Lenient mapping for drafts: unfilled fields fall back to placeholders. */
export function toDraftJobData(input: JobPostingInput) {
  const quota = Number.isInteger(input.quota) && input.quota > 0 ? input.quota : 1;
  const deadline = /^\d{4}-\d{2}-\d{2}$/.test(input.deadline)
    ? new Date(`${input.deadline}T23:59:59.999Z`)
    : null;

  return {
    title: input.title || "Draf tanpa judul",
    category: input.category || "Belum ditentukan",
    subcategory: input.subcategory || null,
    quota,
    employmentType: input.employmentType || "Belum ditentukan",
    experienceLevel: input.level || null,
    workSystem: input.workSystem || "WFO",
    province: input.province || "Belum ditentukan",
    city: input.city || "Belum ditentukan",
    address: input.address,
    description: input.description,
    responsibilities: input.responsibilities.filter(Boolean),
    education: input.education || null,
    studyField: input.studyField || null,
    experience: input.experience || null,
    documents: input.requiredDocuments,
    cvRequirement: input.cvRequirement,
    portfolioRequirement: input.portfolioRequirement,
    skills: input.skills,
    mandatoryRequirements: input.requirements || null,
    optionalRequirements: input.preferredQualifications || null,
    salaryMode: input.salaryMode || "negotiable",
    minimumSalary: null,
    maximumSalary: null,
    fixedSalary: null,
    salaryPeriod: input.salaryPeriod || null,
    benefits: input.benefits,
    extraBenefits: input.extraBenefits || null,
    selectionStages: input.selectionStages,
    deadline,
    status: "DRAFT" as const,
    publishedAt: null,
  };
}

/** Strict mapping for validated postings ready to publish. */
export function toPublishedJobData(data: ValidJobPosting, publishedAt: Date) {
  return {
    title: data.title,
    category: data.category,
    subcategory: data.subcategory,
    quota: data.quota,
    employmentType: data.employmentType,
    experienceLevel: data.level,
    workSystem: data.workSystem,
    province: data.province,
    city: data.city,
    address: data.address ?? "",
    description: data.description,
    responsibilities: data.responsibilities,
    education: data.education,
    studyField: data.studyField,
    experience: data.experience,
    documents: data.requiredDocuments,
    cvRequirement: data.cvRequirement,
    portfolioRequirement: data.portfolioRequirement,
    skills: data.skills,
    mandatoryRequirements: data.requirements,
    optionalRequirements: data.preferredQualifications,
    salaryMode: data.salaryMode,
    minimumSalary: data.salaryMin,
    maximumSalary: data.salaryMax,
    fixedSalary: data.salaryMode === "FIXED" ? data.salaryMin : null,
    salaryPeriod: data.salaryPeriod,
    benefits: data.benefits,
    extraBenefits: data.extraBenefits,
    selectionStages: data.selectionStages,
    deadline: new Date(`${data.deadline}T00:00:00.000Z`),
    status: "PUBLISHED" as const,
    publishedAt,
  };
}

/** Published postings whose application deadline has not passed, newest first. */
export async function listOpenJobPostings(limit?: number): Promise<Job[]> {
  const rows = await prisma.jobVacancy.findMany({
    where: {
      status: "PUBLISHED",
      deadline: { gte: startOfTodayForDateColumn() },
    },
    orderBy: { publishedAt: "desc" },
    take: limit,
    select: jobListSelect,
  });
  return rows.map(toJobCard);
}
