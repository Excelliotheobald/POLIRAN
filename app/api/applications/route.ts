import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { startOfTodayForDateColumn } from "@/lib/job-postings";
import { prisma } from "@/lib/prisma";

function unauthorized() {
  return NextResponse.json({ error: "Sesi tidak ditemukan. Silakan masuk kembali." }, { status: 401 });
}

function parseUpload(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const upload = value as Record<string, unknown>;
  const name = typeof upload.name === "string" ? upload.name.trim().slice(0, 160) : "";
  const dataUrl = typeof upload.dataUrl === "string" ? upload.dataUrl : "";
  if (!name || !/^data:application\/(pdf|msword|vnd\.openxmlformats-officedocument\.wordprocessingml\.document);base64,/i.test(dataUrl)) return null;
  if (dataUrl.length > 7_000_000) return null;
  return { name, dataUrl };
}

const applicantSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  jobSeekerProfile: {
    select: {
      provinsi: true,
      kota: true,
      educationLevel: true,
      educationMajor: true,
      skills: true,
      interests: true,
      desiredWorkField: true,
      employmentStatus: true,
    },
  },
} as const;

export async function GET(request: Request) {
  const user = await getSessionUser(request);
  if (!user) return unauthorized();

  const jobId = new URL(request.url).searchParams.get("jobId");

  if (user.role === "JOB_SEEKER") {
    if (jobId) {
      const application = await prisma.jobApplication.findUnique({
        where: { jobId_applicantId: { jobId, applicantId: user.id } },
      });
      return NextResponse.json({ application }, { headers: { "Cache-Control": "no-store" } });
    }
    const applications = await prisma.jobApplication.findMany({
      where: { applicantId: user.id },
      orderBy: { createdAt: "desc" },
      include: {
        job: {
          select: {
            id: true,
            title: true,
            city: true,
            deadline: true,
            status: true,
            company: { select: { displayName: true } },
          },
        },
      },
    });
    return NextResponse.json({ applications }, { headers: { "Cache-Control": "no-store" } });
  }

  if (user.role === "COMPANY") {
    const profile = await prisma.companyProfile.findUnique({ where: { userId: user.id }, select: { id: true } });
    if (!profile) return NextResponse.json({ applications: [] }, { headers: { "Cache-Control": "no-store" } });

    if (jobId) {
      const job = await prisma.jobVacancy.findFirst({ where: { id: jobId, companyId: profile.id }, select: { id: true } });
      if (!job) return NextResponse.json({ error: "Lowongan tidak ditemukan." }, { status: 404 });
    }

    const applications = await prisma.jobApplication.findMany({
      where: { job: { companyId: profile.id }, ...(jobId ? { jobId } : {}) },
      orderBy: { createdAt: "desc" },
      include: {
        applicant: { select: applicantSelect },
        job: { select: { id: true, title: true, city: true, status: true } },
      },
    });
    return NextResponse.json({ applications }, { headers: { "Cache-Control": "no-store" } });
  }

  return NextResponse.json({ error: "Akses tidak diizinkan." }, { status: 403 });
}

export async function POST(request: Request) {
  const user = await getSessionUser(request);
  if (!user) return unauthorized();
  if (user.role !== "JOB_SEEKER") {
    return NextResponse.json({ error: "Hanya pelamar yang dapat melamar pekerjaan." }, { status: 403 });
  }

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error();
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }

  const jobId = typeof body.jobId === "string" ? body.jobId.trim() : "";
  const coverNote = typeof body.coverNote === "string" ? body.coverNote.trim().slice(0, 500) : "";
  if (!jobId) return NextResponse.json({ error: "Lowongan tidak ditemukan." }, { status: 400 });

  const profile = await prisma.jobSeekerProfile.findUnique({ where: { userId: user.id } });
  if (!profile || profile.nik?.length !== 16) {
    return NextResponse.json(
      { error: "Lengkapi profil terlebih dahulu untuk melamar.", code: "PROFILE_INCOMPLETE" },
      { status: 422 },
    );
  }

  const cvFile = parseUpload(body.cvFile);
  const portfolioFile = parseUpload(body.portfolioFile);
  const job = await prisma.jobVacancy.findFirst({
    where: {
      id: jobId,
      status: "PUBLISHED",
      OR: [{ deadline: null }, { deadline: { gte: startOfTodayForDateColumn() } }],
    },
    select: { id: true, cvRequirement: true, portfolioRequirement: true },
  });
  if (!job) return NextResponse.json({ error: "Lowongan tidak ditemukan atau sudah ditutup." }, { status: 404 });
  if (job.cvRequirement === "REQUIRED" && !cvFile) return NextResponse.json({ error: "CV / Resume wajib diunggah." }, { status: 400 });
  if (job.portfolioRequirement === "REQUIRED" && !portfolioFile) return NextResponse.json({ error: "Portofolio wajib diunggah." }, { status: 400 });
  if ((body.cvFile && !cvFile) || (body.portfolioFile && !portfolioFile)) return NextResponse.json({ error: "Format berkas harus PDF, DOC, atau DOCX dan maksimal 5 MB." }, { status: 400 });

  const existing = await prisma.jobApplication.findUnique({
    where: { jobId_applicantId: { jobId, applicantId: user.id } },
  });
  if (existing) {
    return NextResponse.json({ error: "Anda sudah melamar lowongan ini.", application: existing }, { status: 409 });
  }

  const [application] = await prisma.$transaction([
    prisma.jobApplication.create({
      data: {
        jobId,
        applicantId: user.id,
        coverNote: coverNote || null,
        cvFileName: cvFile?.name ?? null,
        cvFileUrl: cvFile?.dataUrl ?? null,
        portfolioFileName: portfolioFile?.name ?? null,
        portfolioFileUrl: portfolioFile?.dataUrl ?? null,
      },
    }),
    prisma.jobVacancy.update({ where: { id: jobId }, data: { applicantsCount: { increment: 1 } } }),
  ]);

  return NextResponse.json({ message: "Lamaran berhasil dikirim.", application }, { status: 201 });
}
