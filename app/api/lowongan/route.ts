import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { isCompanyProfileComplete } from "@/lib/company-profile";
import { listOpenJobPostings } from "@/lib/job-postings";
import { verifySameOriginRequest } from "@/lib/password-recovery";
import { validateJobPosting, type JobPostingInput } from "@/lib/job-options";

export async function GET(request: Request) {
  const limitParam = Number(new URL(request.url).searchParams.get("limit"));
  const limit =
    Number.isInteger(limitParam) && limitParam > 0 ? Math.min(limitParam, 100) : undefined;

  try {
    const jobs = await listOpenJobPostings(limit);
    return NextResponse.json({ jobs });
  } catch (error) {
    console.error("List job postings error:", error);
    return NextResponse.json(
      { error: "Lowongan belum bisa dimuat. Coba lagi beberapa saat lagi." },
      { status: 500 },
    );
  }
}

function asString(value: unknown) {
  return typeof value === "string" ? value : "";
}

function asStringArray(value: unknown) {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

function asStages(value: unknown): JobPostingInput["selectionStages"] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is Record<string, unknown> => !!item && typeof item === "object")
    .map((item) => ({
      title: asString(item.title),
      detail: asString(item.detail),
      days: typeof item.days === "number" ? String(item.days) : asString(item.days),
    }));
}

export async function POST(request: Request) {
  if (!verifySameOriginRequest(request)) {
    return NextResponse.json({ error: "Permintaan ditolak." }, { status: 403 });
  }

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Sesi berakhir. Silakan masuk kembali." },
      { status: 401 },
    );
  }
  if (user.role !== "COMPANY") {
    return NextResponse.json(
      { error: "Hanya akun perusahaan yang dapat membuat lowongan." },
      { status: 403 },
    );
  }

  const companyProfile = await prisma.companyProfile.findUnique({
    where: { userId: user.id },
  });
  if (!companyProfile || !isCompanyProfileComplete(companyProfile)) {
    return NextResponse.json(
      { error: "Lengkapi profil perusahaan sebelum membuat lowongan.", code: "COMPANY_PROFILE_INCOMPLETE" },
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

  const input: JobPostingInput = {
    title: asString(body.title),
    category: asString(body.category),
    subcategory: asString(body.subcategory),
    quota: typeof body.quota === "number" ? body.quota : Number.NaN,
    employmentType: asString(body.employmentType),
    level: asString(body.level),
    workSystem: asString(body.workSystem),
    province: asString(body.province),
    city: asString(body.city),
    address: asString(body.address),
    description: asString(body.description),
    responsibilities: asStringArray(body.responsibilities),
    education: asString(body.education),
    studyField: asString(body.studyField),
    experience: asString(body.experience),
    requiredDocuments: asStringArray(body.requiredDocuments),
    cvRequirement: body.cvRequirement === "OPTIONAL" ? "OPTIONAL" : "REQUIRED",
    portfolioRequirement: body.portfolioRequirement === "OPTIONAL" ? "OPTIONAL" : "REQUIRED",
    skills: asStringArray(body.skills),
    requirements: asString(body.requirements),
    preferredQualifications: asString(body.preferredQualifications),
    benefits: asStringArray(body.benefits),
    extraBenefits: asString(body.extraBenefits),
    salaryMode: asString(body.salaryMode) as JobPostingInput["salaryMode"],
    minimumSalary: asString(body.minimumSalary),
    maximumSalary: asString(body.maximumSalary),
    fixedSalary: asString(body.fixedSalary),
    salaryPeriod: asString(body.salaryPeriod),
    deadline: asString(body.deadline),
    selectionStages: asStages(body.selectionStages),
    integrityAccepted: body.integrityAccepted === true,
  };

  const result = validateJobPosting(input);
  if (!result.ok) {
    return NextResponse.json({ error: result.error, step: result.step }, { status: 400 });
  }

  try {
    const { deadline, ...data } = result.data;
    const posting = await prisma.jobVacancy.create({
      data: {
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
        benefits: data.benefits,
        extraBenefits: data.extraBenefits,
        salaryMode: data.salaryMode,
        minimumSalary: data.salaryMin,
        maximumSalary: data.salaryMax,
        fixedSalary: data.salaryMode === "FIXED" ? data.salaryMin : null,
        salaryPeriod: data.salaryPeriod,
        selectionStages: data.selectionStages,
        deadline: new Date(`${deadline}T00:00:00.000Z`),
        status: "PUBLISHED",
        publishedAt: new Date(),
        companyId: companyProfile.id,
      },
      select: { id: true, title: true },
    });

    return NextResponse.json(
      { message: "Lowongan berhasil dipublikasikan.", job: posting },
      { status: 201 },
    );
  } catch (error) {
    console.error("Create job posting error:", error);
    return NextResponse.json(
      { error: "Lowongan belum bisa disimpan. Coba lagi beberapa saat lagi." },
      { status: 500 },
    );
  }
}
