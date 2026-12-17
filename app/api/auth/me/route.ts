import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { resolveCompanyDisplayName } from "@/lib/company-profile";

export async function GET(request: Request) {
  try {
    const user = await getSessionUser(request);
    if (!user) {
      return NextResponse.json({ user: null }, { headers: { "Cache-Control": "no-store" } });
    }

    const hasProfile = !!user.jobSeekerProfile;
    const profileComplete = !!user.jobSeekerProfile?.nik && user.jobSeekerProfile.nik.length === 16;
    const companyName = user.role === "COMPANY" ? resolveCompanyDisplayName(user.companyProfile, user.name) : null;
    const displayName = companyName ?? user.name;
    const profileImage = user.role === "COMPANY"
      ? user.companyProfile?.logoImage ?? null
      : user.jobSeekerProfile?.photoUrl ?? null;
    return NextResponse.json({
      user: {
        ...user,
        hasProfile,
        profileComplete,
        profile: user.jobSeekerProfile,
        displayName,
        companyName,
        picName: user.role === "COMPANY" ? user.name : null,
        profileImage,
      },
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Auth me error:", error);
    return NextResponse.json({ user: null }, { headers: { "Cache-Control": "no-store" } });
  }
}
