import { NextResponse } from "next/server";
import { isCompanyProfileComplete } from "@/lib/company-profile";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";

/** Minimal profile of the logged-in company, for headers and previews. */
export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Sesi berakhir. Silakan masuk kembali." }, { status: 401 });
  }
  if (user.role !== "COMPANY") {
    return NextResponse.json({ error: "Hanya untuk akun perusahaan." }, { status: 403 });
  }

  try {
    const account = await prisma.user.findUnique({
      where: { id: user.id },
      select: {
        email: true,
        phone: true,
        companyProfile: {
          select: {
            displayName: true,
            officialName: true,
            legalEntity: true,
            sector: true,
            employeeCount: true,
            foundedYear: true,
            city: true,
            province: true,
            fullAddress: true,
            websiteUrl: true,
            companyDescription: true,
            cultureDescription: true,
            cultureValues: true,
            logoImage: true,
            coverImage: true,
            updatedAt: true,
          },
        },
      },
    });
    return NextResponse.json({
      picName: user.name,
      picEmail: account?.email ?? null,
      picPhone: account?.phone ?? null,
      companyName: account?.companyProfile?.displayName ?? user.name,
      isComplete: isCompanyProfileComplete(account?.companyProfile),
    });
  } catch (error) {
    console.error("Company profile error:", error);
    return NextResponse.json({ error: "Profil perusahaan belum bisa dimuat." }, { status: 500 });
  }
}
