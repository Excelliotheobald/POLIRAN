import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const sessionToken = request.headers.get("cookie")?.split("; ").find(c => c.startsWith("poliran_session="))?.split("=")[1];
  const sessionHash = request.headers.get("cookie")?.split("; ").find(c => c.startsWith("poliran_session_hash="))?.split("=")[1];

  if (!sessionToken || !sessionHash) {
    return NextResponse.json({ user: null }, { status: 200 });
  }

  try {
    const session = await prisma.session.findFirst({
      where: {
        tokenHash: sessionHash,
        expiresAt: { gt: new Date() },
        revokedAt: null,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            role: true,
            isActive: true,
            jobSeekerProfile: {
              select: {
                id: true,
                nik: true,
                provinsi: true,
                kota: true,
                district: true,
                village: true,
                rt: true,
                rw: true,
                address: true,
                educationLevel: true,
                educationMajor: true,
                skills: true,
                interests: true,
                desiredWorkField: true,
                employmentStatus: true,
                jobSeekingStatus: true,
                verificationStatus: true,
                verificationNote: true,
                updatedAt: true,
              },
            },
          },
        },
      },
    });

    if (!session || !session.user.isActive) {
      return NextResponse.json({ user: null }, { status: 200 });
    }

    const user = session.user;
    const hasProfile = !!user.jobSeekerProfile;
    const profileComplete = hasProfile && user.jobSeekerProfile!.nik && user.jobSeekerProfile!.nik.length === 16;

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        hasProfile,
        profileComplete,
        profile: user.jobSeekerProfile,
      },
    });
  } catch (error) {
    console.error("Auth me error:", error);
    return NextResponse.json({ user: null }, { status: 200 });
  }
}