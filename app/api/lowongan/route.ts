import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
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
    skills: asStringArray(body.skills),
    benefits: asStringArray(body.benefits),
    salaryMode: asString(body.salaryMode) as JobPostingInput["salaryMode"],
    minimumSalary: asString(body.minimumSalary),
    maximumSalary: asString(body.maximumSalary),
    fixedSalary: asString(body.fixedSalary),
    salaryPeriod: asString(body.salaryPeriod),
    deadline: asString(body.deadline),
    integrityAccepted: body.integrityAccepted === true,
  };

  const result = validateJobPosting(input);
  if (!result.ok) {
    return NextResponse.json({ error: result.error, step: result.step }, { status: 400 });
  }

  try {
    // Accounts registered before company profiles existed have none yet; the
    // account name is the best available fallback until a company profile page exists.
    const companyProfile = await prisma.companyProfile.upsert({
      where: { userId: user.id },
      update: {},
      create: { userId: user.id, companyName: user.name },
      select: { id: true },
    });

    const { deadline, ...data } = result.data;
    const posting = await prisma.jobPosting.create({
      data: {
        ...data,
        deadline: new Date(`${deadline}T00:00:00.000Z`),
        status: "PUBLISHED",
        publishedAt: new Date(),
        companyProfileId: companyProfile.id,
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
