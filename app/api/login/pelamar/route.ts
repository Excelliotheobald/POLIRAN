import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/password";
import { getSessionCookie, hashSessionToken } from "@/lib/auth";
import { randomBytes } from "node:crypto";

export async function POST(request: Request) {
  try {
    const { identifier, password, rememberMe } = await request.json();

    if (!identifier || !password) {
      return NextResponse.json(
        { error: "Email/NIK dan kata sandi wajib diisi" },
        { status: 400 }
      );
    }

    // Cari user berdasarkan email, phone, atau NIK
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: identifier.trim().toLowerCase() },
          { phone: identifier },
          { jobSeekerProfile: { nik: identifier } }
        ],
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        passwordHash: true,
        role: true,
      },
    });

    if (!user || !user.passwordHash) {
      return NextResponse.json(
        { error: "Email/NIK atau kata sandi salah" },
        { status: 401 }
      );
    }

    // Verifikasi password
    const passwordValid = await verifyPassword(password, user.passwordHash);

    if (!passwordValid) {
      return NextResponse.json(
        { error: "Email/NIK atau kata sandi salah" },
        { status: 401 }
      );
    }

    if (user.role !== "JOB_SEEKER") {
      return NextResponse.json({ error: "Akun ini bukan akun pelamar" }, { status: 403 });
    }

    const currentSession = getSessionCookie(request);
    const currentSessionHash = currentSession.token
      ? hashSessionToken(currentSession.token)
      : currentSession.legacyHash;
    if (currentSessionHash) {
      await prisma.session.updateMany({
        where: { tokenHash: currentSessionHash, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }

    const token = randomBytes(32).toString("hex");
    const tokenHash = hashSessionToken(token);
    const maxAge = rememberMe ? 30 * 24 * 60 * 60 : 24 * 60 * 60;
    await prisma.session.create({
      data: { tokenHash, userId: user.id, expiresAt: new Date(Date.now() + maxAge * 1000) },
    });

    const response = NextResponse.json(
      { 
        success: true, 
        user: { 
          id: user.id, 
          name: user.name, 
          email: user.email, 
          phone: user.phone, 
          role: user.role 
        }
      },
      { status: 200 }
    );
    response.cookies.set("poliran_session", token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", maxAge, path: "/" });
    response.cookies.set("poliran_session_hash", tokenHash, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", maxAge, path: "/" });
    response.cookies.set("poliran_remember_me", rememberMe ? "yes" : "", { maxAge: rememberMe ? maxAge : 0, path: "/" });
    response.headers.set("Cache-Control", "no-store");
    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat login. Silakan coba lagi." },
      { status: 500 }
    );
  }
}
