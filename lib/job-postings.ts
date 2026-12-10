import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { Job } from "@/lib/jobs";
import {
  formatSalary,
  shortEmploymentLabel,
  todayInJakarta,
  workSystemLabel,
} from "@/lib/job-options";

export const jobListSelect = {
  id: true,
  title: true,
  category: true,
  employmentType: true,
  level: true,
  workSystem: true,
  city: true,
  province: true,
  salaryMode: true,
  salaryMin: true,
  salaryMax: true,
  salaryPeriod: true,
  deadline: true,
  status: true,
  publishedAt: true,
  createdAt: true,
  companyProfile: { select: { companyName: true } },
} satisfies Prisma.JobPostingSelect;

type JobListRow = Prisma.JobPostingGetPayload<{ select: typeof jobListSelect }>;

/** Deadline is a DATE column, so compare against today's date at UTC midnight. */
export function startOfTodayForDateColumn(): Date {
  return new Date(`${todayInJakarta()}T00:00:00.000Z`);
}

export function toJobCard(row: JobListRow): Job {
  return {
    id: row.id,
    title: row.title,
    company: row.companyProfile.companyName,
    location: row.city,
    employment: shortEmploymentLabel(row.employmentType),
    experience: row.level,
    category: row.category,
    workSystem: workSystemLabel(row.workSystem),
    salary: formatSalary(row.salaryMode, row.salaryMin, row.salaryMax, row.salaryPeriod),
    deadline: row.deadline.toISOString().slice(0, 10),
  };
}

/** Published postings whose application deadline has not passed, newest first. */
export async function listOpenJobPostings(limit?: number): Promise<Job[]> {
  const rows = await prisma.jobPosting.findMany({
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
