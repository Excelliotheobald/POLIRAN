import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { isCompanyProfileComplete } from "@/lib/company-profile";
import { prisma } from "@/lib/prisma";
import { validateJobPosting } from "@/lib/job-options";
import { parseJobPostingInput, toDraftJobData, toPublishedJobData } from "@/lib/job-postings";

type SubmissionStatus = "DRAFT" | "PUBLISHED";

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
  if (!profile || !isCompanyProfileComplete(profile)) {
    return NextResponse.json(
      {
        error: "Lengkapi profil perusahaan sebelum membuat lowongan.",
        code: "COMPANY_PROFILE_INCOMPLETE",
      },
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
  const input = parseJobPostingInput(body);
  const draftId = typeof body.draftId === "string" ? body.draftId.trim() : "";

  const existingDraft = draftId
    ? await prisma.jobVacancy.findFirst({ where: { id: draftId, companyId: profile.id, status: "DRAFT" }, select: { id: true } })
    : null;

  if (status === "DRAFT") {
    const data = toDraftJobData(input);
    const job = existingDraft
      ? await prisma.jobVacancy.update({ where: { id: existingDraft.id }, data })
      : await prisma.jobVacancy.create({ data: { ...data, companyId: profile.id } });
    return NextResponse.json({ message: "Draf lowongan tersimpan.", job }, { status: existingDraft ? 200 : 201 });
  }

  const validated = validateJobPosting(input);
  if (!validated.ok) {
    return NextResponse.json({ error: validated.error, step: validated.step }, { status: 400 });
  }

  const publicationData = toPublishedJobData(validated.data, new Date());
  const job = existingDraft
    ? await prisma.jobVacancy.update({ where: { id: existingDraft.id }, data: publicationData })
    : await prisma.jobVacancy.create({ data: { ...publicationData, companyId: profile.id } });

  return NextResponse.json({ message: "Lowongan berhasil dipublikasikan.", job }, { status: existingDraft ? 200 : 201 });
}
