import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const user = await getSessionUser(request);
    if (!user) {
      return NextResponse.json({ user: null }, { headers: { "Cache-Control": "no-store" } });
    }

    const hasProfile = !!user.jobSeekerProfile;
    const profileComplete = !!user.jobSeekerProfile?.nik && user.jobSeekerProfile.nik.length === 16;
    return NextResponse.json({
      user: { ...user, hasProfile, profileComplete, profile: user.jobSeekerProfile },
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Auth me error:", error);
    return NextResponse.json({ user: null }, { headers: { "Cache-Control": "no-store" } });
  }
}
