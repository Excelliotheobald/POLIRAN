import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const protectedPaths = ["/dashboard", "/profil", "/lengkapi-profil"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const sessionToken = request.cookies.get("poliran_session")?.value;
  const sessionHash = request.cookies.get("poliran_session_hash")?.value;

  const isProtected = protectedPaths.some((path) => pathname.startsWith(path));

  if (isProtected) {
    if (!sessionToken && !sessionHash) {
      const loginPath = pathname.startsWith("/dashboard/perusahaan") || pathname.startsWith("/company-profile")
        ? "/login/perusahaan"
        : pathname.startsWith("/dashboard/pelamar") || pathname.startsWith("/profil") || pathname.startsWith("/lengkapi-profil")
          ? "/login/pelamar"
          : "/login";
      const loginUrl = new URL(loginPath, request.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/login/:path*",
    "/register/:path*",
    "/lengkapi-profil",
    "/profil/:path*",
  ],
};
