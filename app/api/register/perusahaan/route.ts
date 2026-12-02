import { NextResponse } from "next/server";
import { hashPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";

type RegisterCompanyBody = {
  email?: string;
  password?: string;
  passwordConfirm?: string;
  picName?: string;
  picRole?: string;
  picRelation?: string;
  picPhone?: string;
  officialName?: string;
  displayName?: string;
  legalEntity?: string;
  sector?: string;
  establishedYear?: string;
  employeeCount?: string;
  websiteUrl?: string;
  companyDescription?: string;
  country?: string;
  province?: string;
  city?: string;
  district?: string;
  postalCode?: string;
  fullAddress?: string;
  nib?: string;
  nibDate?: string;
  npwp?: string;
  npwpName?: string;
  aktaNumber?: string;
  notarisName?: string;
  skKemenkumham?: string;
  licenseType?: string;
  licenseNumber?: string;
};

function normalizePhone(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (digits.startsWith("62")) return digits;
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("8")) return `62${digits}`;
  return digits;
}

export async function POST(request: Request) {
  let body: RegisterCompanyBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Format permintaan tidak valid" },
      { status: 400 },
    );
  }

  const email = body.email?.trim().toLowerCase() ?? "";
  const password = body.password ?? "";
  const passwordConfirm = body.passwordConfirm ?? "";
  const picName = body.picName?.trim() ?? "";
  const picRole = body.picRole?.trim() ?? "";
  const picRelation = body.picRelation?.trim() ?? "";
  const picPhone = body.picPhone ? normalizePhone(body.picPhone) : "";

  if (!email || !password || !passwordConfirm || !picName || !picRole || !picRelation || !picPhone) {
    return NextResponse.json(
      { error: "Semua field wajib diisi" },
      { status: 400 },
    );
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { error: "Format email tidak valid" },
      { status: 400 },
    );
  }

  if (!/^62\d{8,13}$/.test(picPhone)) {
    return NextResponse.json(
      { error: "Nomor WhatsApp PIC tidak valid" },
      { status: 400 },
    );
  }

  if (password.length < 8) {
    return NextResponse.json(
      { error: "Kata sandi minimal 8 karakter" },
      { status: 400 },
    );
  }

  if (!/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
    return NextResponse.json(
      { error: "Kata sandi harus mengandung minimal 1 huruf kapital dan 1 angka" },
      { status: 400 },
    );
  }

  if (password !== passwordConfirm) {
    return NextResponse.json(
      { error: "Kata sandi tidak cocok" },
      { status: 400 },
    );
  }

  try {
    const existingUser = await prisma.user.findFirst({
      where: { OR: [{ email }, { phone: picPhone }] },
      select: { email: true, phone: true },
    });

    if (existingUser) {
      return NextResponse.json(
        {
          error: existingUser.email === email ? "Email sudah terdaftar" : "Nomor WhatsApp sudah terdaftar",
        },
        { status: 409 },
      );
    }

    const passwordHash = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        name: picName,
        email,
        phone: picPhone,
        passwordHash,
        role: "COMPANY",
      },
      select: { id: true, name: true, email: true, phone: true, role: true },
    });

    return NextResponse.json(
      { message: "Pendaftaran perusahaan berhasil", user },
      { status: 201 },
    );
  } catch (error) {
    console.error("Company registration error:", error);

    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      return NextResponse.json(
        { error: "Email atau nomor WhatsApp sudah terdaftar" },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { error: "Terjadi kesalahan saat mendaftar. Silakan coba lagi." },
      { status: 500 },
    );
  }
}