import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionCookie, hashSessionToken } from "@/lib/auth";

export async function POST(request: Request) {
  const { token, legacyHash } = getSessionCookie(request);
  const sessionHash = token ? hashSessionToken(token) : legacyHash;

  if (sessionHash) {
    try {
      await prisma.session.updateMany({
        where: {
          tokenHash: sessionHash,
        },
        data: {
          revokedAt: new Date(),
        },
      });
    } catch (error) {
      console.error("Logout error:", error);
    }
  }

  const response = NextResponse.json({ message: "Logout berhasil" });

  response.cookies.set("poliran_session", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
    path: "/",
  });

  response.cookies.set("poliran_session_hash", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
    path: "/",
  });
  response.cookies.set("poliran_remember_me", "", { maxAge: 0, path: "/" });
  response.headers.set("Cache-Control", "no-store");

  return response;
}
