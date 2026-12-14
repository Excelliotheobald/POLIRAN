import { NextResponse } from "next/server";
import type { ApplicationStatus } from "@prisma/client";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const VALID_STATUSES: ApplicationStatus[] = [
  "SUBMITTED",
  "REVIEWED",
  "SHORTLISTED",
  "INTERVIEW",
  "ACCEPTED",
  "HIRED",
  "REJECTED",
];

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser(request);
  if (!user || user.role !== "COMPANY") {
    return NextResponse.json({ error: "Akses perusahaan diperlukan." }, { status: 403 });
  }
  const { id } = await context.params;

  const profile = await prisma.companyProfile.findUnique({ where: { userId: user.id }, select: { id: true } });
  if (!profile) return NextResponse.json({ error: "Profil perusahaan tidak ditemukan." }, { status: 404 });

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error();
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }

  const status = body.status;
  if (typeof status !== "string" || !VALID_STATUSES.includes(status as ApplicationStatus)) {
    return NextResponse.json({ error: "Status lamaran tidak valid." }, { status: 400 });
  }

  const application = await prisma.jobApplication.findUnique({
    where: { id },
    include: { job: { select: { companyId: true } } },
  });
  if (!application || application.job.companyId !== profile.id) {
    return NextResponse.json({ error: "Lamaran tidak ditemukan." }, { status: 404 });
  }

  const updated = await prisma.jobApplication.update({
    where: { id },
    data: { status: status as ApplicationStatus },
  });
  return NextResponse.json({ application: updated });
}
