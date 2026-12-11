import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { jobListSelect, startOfTodayForDateColumn, toJobCard } from "@/lib/job-postings";

/** Postings owned by the logged-in company, including closed and expired ones. */
export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Sesi berakhir. Silakan masuk kembali." }, { status: 401 });
  }
  if (user.role !== "COMPANY") {
    return NextResponse.json({ error: "Hanya untuk akun perusahaan." }, { status: 403 });
  }

  try {
    const rows = await prisma.jobVacancy.findMany({
      where: { company: { userId: user.id } },
      orderBy: { createdAt: "desc" },
      select: jobListSelect,
    });
    const today = startOfTodayForDateColumn();
    const jobs = rows.map((row) => ({
      ...toJobCard(row),
      status: row.status,
      isOpen: row.status === "PUBLISHED" && row.deadline !== null && row.deadline >= today,
    }));
    return NextResponse.json({ jobs });
  } catch (error) {
    console.error("List company job postings error:", error);
    return NextResponse.json(
      { error: "Lowongan belum bisa dimuat. Coba lagi beberapa saat lagi." },
      { status: 500 },
    );
  }
}
