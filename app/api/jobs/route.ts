import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { isCompanyProfileComplete } from "@/lib/company-profile";
import { prisma } from "@/lib/prisma";

function asText(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function asStrings(value: unknown) {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string").map((item) => item.trim()).filter(Boolean) : [];
}

function asMoney(value: unknown) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? Math.trunc(parsed) : null;
}

function serializeJob(job: Awaited<ReturnType<typeof prisma.jobVacancy.findMany>>[number]) {
  return {
    ...job,
    minimumSalary: job.minimumSalary,
    maximumSalary: job.maximumSalary,
    fixedSalary: job.fixedSalary,
  };
}

export async function GET(request: Request) {
  const mine = new URL(request.url).searchParams.get("mine") === "1";
  let where = { status: "PUBLISHED" as const, OR: [{ deadline: null }, { deadline: { gte: new Date() } }] };
  if (mine) {
    const user = await getSessionUser(request);
    if (!user || user.role !== "COMPANY") return NextResponse.json({ error: "Akses perusahaan diperlukan." }, { status: 403 });
    const profile = await prisma.companyProfile.findUnique({ where: { userId: user.id } });
    if (!profile) return NextResponse.json({ jobs: [] }, { headers: { "Cache-Control": "no-store" } });
    where = { ...where, companyId: profile.id } as typeof where & { companyId: string };
  }
  const jobs = await prisma.jobVacancy.findMany({
    where: mine ? where : { status: "PUBLISHED", OR: [{ deadline: null }, { deadline: { gte: new Date() } }] },
    include: { company: { select: { displayName: true, officialName: true, city: true, province: true, logoImage: true } } },
    orderBy: { publishedAt: "desc" },
  });
  return NextResponse.json({ jobs }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const user = await getSessionUser(request);
  if (!user || user.role !== "COMPANY") {
    return NextResponse.json({ error: "Hanya perusahaan yang dapat membuat lowongan." }, { status: 403 });
  }

  const profile = await prisma.companyProfile.findUnique({ where: { userId: user.id } });
  if (!profile || !isCompanyProfileComplete(profile)) {
    return NextResponse.json({ error: "Lengkapi profil perusahaan sebelum membuat lowongan.", code: "COMPANY_PROFILE_INCOMPLETE" }, { status: 422 });
  }

  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 }); }

  const title = asText(body.title);
  const category = asText(body.category);
  const employmentType = asText(body.employmentType);
  const workSystem = asText(body.workSystem);
  const province = asText(body.province);
  const city = asText(body.city);
  const address = asText(body.address);
  const description = asText(body.description);
  const status = body.status === "DRAFT" ? "DRAFT" : "PUBLISHED";
  const deadlineText = asText(body.deadline);
  const deadline = deadlineText ? new Date(`${deadlineText}T23:59:59.999Z`) : null;
  const quota = Number(body.quota);

  if (!title || !category || !employmentType || !workSystem || !province || !city || !address || description.length < 50 || !Number.isInteger(quota) || quota < 1 || (deadline && Number.isNaN(deadline.getTime()))) {
    return NextResponse.json({ error: "Data lowongan belum lengkap atau tidak valid." }, { status: 400 });
  }

  const job = await prisma.jobVacancy.create({
    data: {
      companyId: profile.id, title, category, subcategory: asText(body.subcategory) || null, quota,
      employmentType, experienceLevel: asText(body.experienceLevel) || null, workSystem, province, city, address,
      description, responsibilities: asStrings(body.responsibilities), education: asText(body.education) || null,
      studyField: asText(body.studyField) || null, experience: asText(body.experience) || null, documents: asStrings(body.documents),
      skills: asStrings(body.skills), mandatoryRequirements: asText(body.mandatoryRequirements) || null,
      optionalRequirements: asText(body.optionalRequirements) || null, salaryMode: asText(body.salaryMode) || "negotiable",
      minimumSalary: asMoney(body.minimumSalary), maximumSalary: asMoney(body.maximumSalary), fixedSalary: asMoney(body.fixedSalary),
      salaryPeriod: asText(body.salaryPeriod) || null, benefits: asStrings(body.benefits), extraBenefits: asText(body.extraBenefits) || null,
      deadline, status, publishedAt: status === "PUBLISHED" ? new Date() : null,
    },
    include: { company: { select: { displayName: true, officialName: true } } },
  });
  return NextResponse.json({ job: serializeJob(job) }, { status: 201 });
}
