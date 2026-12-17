import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

function monthKey(date: Date) {
  return `${date.getUTCFullYear()}-${date.getUTCMonth()}`;
}

export async function GET() {
  const [totalProfiles, profileDates, hiredApplications, categoryRows, applicationCounts] = await Promise.all([
    prisma.jobSeekerProfile.count(),
    prisma.jobSeekerProfile.findMany({ select: { createdAt: true, district: true } }),
    prisma.jobApplication.findMany({
      where: { status: "HIRED" },
      select: {
        applicantId: true,
        createdAt: true,
        job: { select: { category: true } },
        applicant: { select: { jobSeekerProfile: { select: { district: true, createdAt: true } } } },
      },
    }),
    prisma.jobVacancy.groupBy({ by: ["category"], _count: { _all: true } }),
    prisma.jobApplication.groupBy({ by: ["jobId"], _count: { _all: true } }),
  ]);

  const hiredUserIds = new Set(hiredApplications.map((app) => app.applicantId));
  const employed = hiredUserIds.size;
  const rate = totalProfiles > 0 ? Math.round((employed / totalProfiles) * 100) : 0;

  let avgDays = 0;
  if (hiredApplications.length > 0) {
    const diffs = hiredApplications
      .map((app) => {
        const startedAt = app.applicant.jobSeekerProfile?.createdAt;
        return startedAt ? (app.createdAt.getTime() - startedAt.getTime()) / 86_400_000 : null;
      })
      .filter((value): value is number => value !== null && value >= 0);
    avgDays = diffs.length > 0 ? Math.round(diffs.reduce((sum, value) => sum + value, 0) / diffs.length) : 0;
  }

  const districtTotals = new Map<string, number>();
  for (const profile of profileDates) {
    const name = profile.district?.trim() || "Belum diisi";
    districtTotals.set(name, (districtTotals.get(name) ?? 0) + 1);
  }
  const hiredByDistrict = new Map<string, Set<string>>();
  for (const app of hiredApplications) {
    const name = app.applicant.jobSeekerProfile?.district?.trim() || "Belum diisi";
    const set = hiredByDistrict.get(name) ?? new Set<string>();
    set.add(app.applicantId);
    hiredByDistrict.set(name, set);
  }
  const areas = [...districtTotals.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, total]) => {
      const hired = hiredByDistrict.get(name)?.size ?? 0;
      return {
        name,
        total: String(total),
        employed: String(hired),
        rate: total > 0 ? `${Math.round((hired / total) * 100)}%` : "0%",
      };
    });

  const jobCategory = new Map<string, string>();
  const categoryJobs = await prisma.jobVacancy.findMany({ select: { id: true, category: true } });
  for (const job of categoryJobs) jobCategory.set(job.id, job.category);

  const applicationsByCategory = new Map<string, number>();
  const hiredByCategory = new Map<string, number>();
  for (const row of applicationCounts) {
    const category = jobCategory.get(row.jobId);
    if (category) applicationsByCategory.set(category, (applicationsByCategory.get(category) ?? 0) + row._count._all);
  }
  for (const app of hiredApplications) {
    hiredByCategory.set(app.job.category, (hiredByCategory.get(app.job.category) ?? 0) + 1);
  }

  const industries = categoryRows
    .sort((a, b) => b._count._all - a._count._all)
    .slice(0, 4)
    .map((row) => {
      const totalApps = applicationsByCategory.get(row.category) ?? 0;
      const hired = hiredByCategory.get(row.category) ?? 0;
      return {
        name: row.category,
        total: String(row._count._all),
        rate: totalApps > 0 ? Math.round((hired / totalApps) * 100) : 0,
      };
    });

  const now = new Date();
  const months: { key: string; label: string }[] = [];
  for (let offset = 9; offset >= 0; offset -= 1) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - offset, 1));
    months.push({ key: monthKey(d), label: MONTH_LABELS[d.getUTCMonth()] });
  }
  const seekersByMonth = new Map<string, number>();
  for (const profile of profileDates) {
    const key = monthKey(profile.createdAt);
    seekersByMonth.set(key, (seekersByMonth.get(key) ?? 0) + 1);
  }
  const hiredByMonth = new Map<string, number>();
  for (const app of hiredApplications) {
    const key = monthKey(app.createdAt);
    hiredByMonth.set(key, (hiredByMonth.get(key) ?? 0) + 1);
  }
  const chart = {
    months: months.map((m) => m.label),
    seekers: months.map((m) => seekersByMonth.get(m.key) ?? 0),
    employment: months.map((m) => hiredByMonth.get(m.key) ?? 0),
  };

  return NextResponse.json(
    {
      summary: { total: totalProfiles, employed, rate, avgDays },
      areas,
      industries,
      chart,
    },
    { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" } },
  );
}
