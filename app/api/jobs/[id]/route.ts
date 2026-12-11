import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { isCompanyProfileComplete } from "@/lib/company-profile";
import { prisma } from "@/lib/prisma";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser(request);
  if (!user || user.role !== "COMPANY") return NextResponse.json({ error: "Akses perusahaan diperlukan." }, { status: 403 });
  const { id } = await context.params;
  const profile = await prisma.companyProfile.findUnique({ where: { userId: user.id } });
  if (!profile || !isCompanyProfileComplete(profile)) return NextResponse.json({ error: "Lengkapi profil perusahaan terlebih dahulu." }, { status: 422 });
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
  const existing = profile ? await prisma.jobVacancy.findFirst({ where: { id, companyId: profile.id } }) : null;
  if (!existing) return NextResponse.json({ error: "Lowongan tidak ditemukan atau bukan milik perusahaan ini." }, { status: 404 });
  await prisma.jobVacancy.delete({ where: { id } });
  return NextResponse.json({ message: "Lowongan dihapus." });
}
