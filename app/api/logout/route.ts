import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const sessionToken = request.headers.get("cookie")?.split("; ").find(c => c.startsWith("poliran_session="))?.split("=")[1];
  const sessionHash = request.headers.get("cookie")?.split("; ").find(c => c.startsWith("poliran_session_hash="))?.split("=")[1];

  if (sessionToken && sessionHash) {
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

  return response;
}