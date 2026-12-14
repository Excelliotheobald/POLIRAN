import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function listJobIds(userId: string) {
  const rows = await prisma.savedJob.findMany({ where: { userId }, select: { jobId: true } });
  return rows.map((row) => row.jobId);
}

export async function GET(request: Request) {
  const user = await getSessionUser(request);
  if (!user || user.role !== "JOB_SEEKER") {
    return NextResponse.json({ error: "Masuk sebagai pelamar untuk melihat simpanan." }, { status: 401 });
  }
  return NextResponse.json({ jobIds: await listJobIds(user.id) }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const user = await getSessionUser(request);
  if (!user || user.role !== "JOB_SEEKER") {
    return NextResponse.json({ error: "Masuk sebagai pelamar untuk menyimpan lowongan." }, { status: 401 });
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
  const saved = body.saved === true;
  if (!jobId) return NextResponse.json({ error: "Lowongan tidak ditemukan." }, { status: 400 });

  const job = await prisma.jobVacancy.findUnique({ where: { id: jobId }, select: { id: true } });
  if (!job) return NextResponse.json({ error: "Lowongan tidak ditemukan." }, { status: 404 });

  if (saved) {
    await prisma.savedJob.upsert({
      where: { userId_jobId: { userId: user.id, jobId } },
      create: { userId: user.id, jobId },
      update: {},
    });
  } else {
    await prisma.savedJob.deleteMany({ where: { userId: user.id, jobId } });
  }

  return NextResponse.json({ jobIds: await listJobIds(user.id) });
}
