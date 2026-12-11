import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { isCompanyProfileComplete } from "@/lib/company-profile";
import { prisma } from "@/lib/prisma";
import { validateJobPosting, type JobPostingInput } from "@/lib/job-options";

type SubmissionStatus = "DRAFT" | "PUBLISHED";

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

function asInput(body: Record<string, unknown>): JobPostingInput {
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

function draftData(input: JobPostingInput) {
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

export async function GET(request: Request) {
  const mine = new URL(request.url).searchParams.get("mine") === "1";
  const user = mine ? await getSessionUser(request) : null;

  if (mine && (!user || user.role !== "COMPANY")) {
    return NextResponse.json({ error: "Akses perusahaan diperlukan." }, { status: 403 });
  }

  const profile = mine
    ? await prisma.companyProfile.findUnique({ where: { userId: user!.id }, select: { id: true } })
    : null;
  if (mine && !profile) return NextResponse.json({ jobs: [] }, { headers: { "Cache-Control": "no-store" } });

  const jobs = await prisma.jobVacancy.findMany({
    where: mine
      ? { companyId: profile!.id }
      : { status: "PUBLISHED", OR: [{ deadline: null }, { deadline: { gte: new Date() } }] },
    include: { company: { select: { displayName: true, officialName: true, city: true, province: true, logoImage: true } } },
    orderBy: { createdAt: "desc" },
  });
  const responseJobs = mine
    ? jobs.map((job) => ({ ...job, location: job.city, expiresAt: job.deadline }))
    : jobs;
  return NextResponse.json({ jobs: responseJobs }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const user = await getSessionUser(request);
  if (!user || user.role !== "COMPANY") {
    return NextResponse.json({ error: "Hanya perusahaan yang dapat membuat lowongan." }, { status: 403 });
  }

  const profile = await prisma.companyProfile.findUnique({ where: { userId: user.id } });
  if (!profile) {
    return NextResponse.json(
      { error: "Profil perusahaan tidak ditemukan.", code: "COMPANY_PROFILE_MISSING" },
      { status: 422 },
    );
  }

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error();
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }

  const status: SubmissionStatus = body.status === "DRAFT" ? "DRAFT" : "PUBLISHED";
  const input = asInput(body);
  const draftId = asText(body.draftId);

  if (status === "PUBLISHED" && !isCompanyProfileComplete(profile)) {
    return NextResponse.json(
      { error: "Lengkapi profil perusahaan sebelum mempublikasikan lowongan.", code: "COMPANY_PROFILE_INCOMPLETE" },
      { status: 422 },
    );
  }

  const existingDraft = draftId
    ? await prisma.jobVacancy.findFirst({ where: { id: draftId, companyId: profile.id, status: "DRAFT" }, select: { id: true } })
    : null;

  if (status === "DRAFT") {
    const data = draftData(input);
    const job = existingDraft
      ? await prisma.jobVacancy.update({ where: { id: existingDraft.id }, data })
      : await prisma.jobVacancy.create({ data: { ...data, companyId: profile.id } });
    return NextResponse.json({ message: "Draf lowongan tersimpan.", job }, { status: existingDraft ? 200 : 201 });
  }

  const validated = validateJobPosting(input);
  if (!validated.ok) {
    return NextResponse.json({ error: validated.error, step: validated.step }, { status: 400 });
  }

  const { deadline, ...data } = validated.data;
  const publicationData = {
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
    deadline: new Date(`${deadline}T00:00:00.000Z`),
    status: "PUBLISHED" as const,
    publishedAt: new Date(),
  };
  const job = existingDraft
    ? await prisma.jobVacancy.update({ where: { id: existingDraft.id }, data: publicationData })
    : await prisma.jobVacancy.create({ data: { ...publicationData, companyId: profile.id } });

  return NextResponse.json({ message: "Lowongan berhasil dipublikasikan.", job }, { status: existingDraft ? 200 : 201 });
}
