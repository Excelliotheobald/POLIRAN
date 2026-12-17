import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { validateNik } from "@/lib/nik";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { nik?: unknown };
    const nik = typeof body.nik === "string" ? body.nik.replace(/\D/g, "") : "";

    const validation = validateNik(nik);
    if (!validation.valid) {
      return NextResponse.json({ valid: false, error: validation.error }, { status: 400 });
    }

    const existingProfile = await prisma.jobSeekerProfile.findFirst({
      where: { nik },
    });

    return NextResponse.json({
      valid: true,
      alreadyRegistered: !!existingProfile,
      error: null,
    });
  } catch (error) {
    console.error("NIK check error:", error);
    return NextResponse.json(
      { valid: false, error: "Terjadi kesalahan saat validasi" },
      { status: 500 },
    );
  }
}
