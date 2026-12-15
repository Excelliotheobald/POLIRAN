import { NextResponse } from "next/server";
import { isCompanyProfileComplete } from "@/lib/company-profile";
import { startOfTodayForDateColumn } from "@/lib/job-postings";
import { prisma } from "@/lib/prisma";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const currentJob = await prisma.jobVacancy.findFirst({
    where: { id, status: "PUBLISHED", OR: [{ deadline: null }, { deadline: { gte: startOfTodayForDateColumn() } }] },
    select: { category: true, subcategory: true },
  });
  if (!currentJob) return NextResponse.json({ jobs: [] }, { headers: { "Cache-Control": "no-store" } });

  const jobs = await prisma.jobVacancy.findMany({
    where: {
      id: { not: id }, status: "PUBLISHED",
      OR: [{ deadline: null }, { deadline: { gte: startOfTodayForDateColumn() } }],
      AND: [currentJob.subcategory ? { OR: [{ category: currentJob.category }, { subcategory: currentJob.subcategory }] } : { category: currentJob.category }],
    },
    orderBy: { publishedAt: "desc" }, take: 12,
    select: { id: true, title: true, employmentType: true, workSystem: true, city: true, province: true, company: { select: { displayName: true, officialName: true, sector: true, city: true, province: true, fullAddress: true, updatedAt: true } } },
  });

  const verifiedJobs = jobs.filter((job) => isCompanyProfileComplete(job.company)).slice(0, 3).map((job) => ({ id: job.id, title: job.title, employmentType: job.employmentType, workSystem: job.workSystem, city: job.city, province: job.province, company: job.company.displayName }));
  return NextResponse.json({ jobs: verifiedJobs }, { headers: { "Cache-Control": "no-store" } });
}
