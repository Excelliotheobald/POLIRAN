import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  try {
    const job = await prisma.jobVacancy.update({
      where: { id },
      data: { viewsCount: { increment: 1 } },
      select: { viewsCount: true },
    });
    return NextResponse.json({ viewsCount: job.viewsCount });
  } catch {
    return NextResponse.json({ error: "Lowongan tidak ditemukan." }, { status: 404 });
  }
}
