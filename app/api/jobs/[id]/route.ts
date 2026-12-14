import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { isCompanyProfileComplete } from "@/lib/company-profile";
import { startOfTodayForDateColumn } from "@/lib/job-postings";
import { prisma } from "@/lib/prisma";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const job = await prisma.jobVacancy.findFirst({
    where: {
      id,
      status: "PUBLISHED",
      OR: [{ deadline: null }, { deadline: { gte: startOfTodayForDateColumn() } }],
    },
    select: {
      id: true,
      title: true,
      category: true,
      subcategory: true,
      quota: true,
      employmentType: true,
      experienceLevel: true,
      experience: true,
      workSystem: true,
      province: true,
      city: true,
      address: true,
      description: true,
      responsibilities: true,
      education: true,
      studyField: true,
      documents: true,
      skills: true,
      mandatoryRequirements: true,
      optionalRequirements: true,
      salaryMode: true,
      minimumSalary: true,
      maximumSalary: true,
      fixedSalary: true,
      salaryPeriod: true,
      benefits: true,
      extraBenefits: true,
      selectionStages: true,
      deadline: true,
      status: true,
      publishedAt: true,
      company: { select: { displayName: true } },
    },
  });

  if (!job) {
    return NextResponse.json({ error: "Lowongan tidak ditemukan atau sudah ditutup." }, { status: 404 });
  }

  return NextResponse.json(
    { job: { ...job, company: job.company.displayName } },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser(request);
  if (!user || user.role !== "COMPANY") return NextResponse.json({ error: "Akses perusahaan diperlukan." }, { status: 403 });
  const { id } = await context.params;
  const profile = await prisma.companyProfile.findUnique({ where: { userId: user.id } });
  if (!profile || !isCompanyProfileComplete(profile)) return NextResponse.json({ error: "Lengkapi profil perusahaan terlebih dahulu untuk mengelola lowongan.", code: "COMPANY_PROFILE_INCOMPLETE" }, { status: 422 });
  const existing = await prisma.jobVacancy.findFirst({ where: { id, companyId: profile.id } });
  if (!existing) return NextResponse.json({ error: "Lowongan tidak ditemukan atau bukan milik perusahaan ini." }, { status: 404 });

  let body: { status?: "DRAFT" | "PUBLISHED" | "CLOSED" };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 }); }
  if (!body.status || !["DRAFT", "PUBLISHED", "CLOSED"].includes(body.status)) {
    return NextResponse.json({ error: "Status lowongan tidak valid." }, { status: 400 });
  }
  const job = await prisma.jobVacancy.update({ where: { id }, data: { status: body.status, publishedAt: body.status === "PUBLISHED" ? existing.publishedAt ?? new Date() : existing.publishedAt, closedAt: body.status === "CLOSED" ? new Date() : null } });
  return NextResponse.json({ job });
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser(request);
  if (!user || user.role !== "COMPANY") return NextResponse.json({ error: "Akses perusahaan diperlukan." }, { status: 403 });
  const { id } = await context.params;
  const profile = await prisma.companyProfile.findUnique({ where: { userId: user.id } });
  if (!profile || !isCompanyProfileComplete(profile)) return NextResponse.json({ error: "Lengkapi profil perusahaan terlebih dahulu untuk mengelola lowongan.", code: "COMPANY_PROFILE_INCOMPLETE" }, { status: 422 });
  const existing = await prisma.jobVacancy.findFirst({ where: { id, companyId: profile.id } });
  if (!existing) return NextResponse.json({ error: "Lowongan tidak ditemukan atau bukan milik perusahaan ini." }, { status: 404 });
  await prisma.jobVacancy.delete({ where: { id } });
  return NextResponse.json({ message: "Lowongan dihapus." });
}
