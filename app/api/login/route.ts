import { NextResponse } from "next/server";
import { verifyPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { randomBytes } from "node:crypto";

type LoginBody = {
  identifier?: string;
  password?: string;
  rememberMe?: boolean;
};

export async function POST(request: Request) {
  let body: LoginBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Format permintaan tidak valid" },
      { status: 400 },
    );
  }

  const identifier = body.identifier?.trim() ?? "";
  const password = body.password ?? "";
  const rememberMe = body.rememberMe ?? true;

  if (!identifier || !password) {
    return NextResponse.json(
      { error: "Email/NIK dan kata sandi wajib diisi" },
      { status: 400 },
    );
  }

  try {
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: identifier.toLowerCase() },
          { phone: identifier },
          { id: identifier },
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
        jobSeekerProfile: {
          select: { id: true, nik: true, verificationStatus: true },
        },
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Akun tidak ditemukan" },
        { status: 401 },
      );
    }

    const isValidPassword = await verifyPassword(password, user.passwordHash);
    if (!isValidPassword) {
      return NextResponse.json(
        { error: "Kata sandi salah" },
        { status: 401 },
      );
    }

    const token = randomBytes(32).toString("hex");
    const tokenHash = randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + (rememberMe ? 30 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000));

    await prisma.session.create({
      data: {
        tokenHash,
        userId: user.id,
        expiresAt,
      },
    });

    const response = NextResponse.json({
      message: "Login berhasil",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        hasProfile: !!user.jobSeekerProfile,
        profileComplete: user.jobSeekerProfile ? user.jobSeekerProfile.nik && user.jobSeekerProfile.nik.length === 16 : false,
      },
    });

    response.cookies.set("poliran_session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: rememberMe ? 30 * 24 * 60 * 60 : 24 * 60 * 60,
      path: "/",
    });

    response.cookies.set("poliran_session_hash", tokenHash, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: rememberMe ? 30 * 24 * 60 * 60 : 24 * 60 * 60,
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat login. Silakan coba lagi." },
      { status: 500 },
    );
  }
}