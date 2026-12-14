import { NextResponse } from "next/server";
import { hashPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";

type RegisterCompanyBody = {
  email?: string;
  password?: string;
  passwordConfirm?: string;
  name?: string;
  phone?: string;
  company?: string;
  address?: string;
  city?: string;
  npwp?: string;
  picName?: string;
  picPhone?: string;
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
  const picName = body.name?.trim() ?? body.picName?.trim() ?? "";
  const picPhone = body.phone
    ? normalizePhone(body.phone)
    : body.picPhone
      ? normalizePhone(body.picPhone)
      : "";
  const company = body.company?.trim() ?? "";
  const address = body.address?.trim() ?? "";
  const city = body.city?.trim() || null;
  const npwp = body.npwp?.trim() || null;

  if (!email || !password || !passwordConfirm || !picName || !picPhone || !company || !address) {
    return NextResponse.json(
      { error: "Nama perusahaan, email, kata sandi, nama PIC, telepon PIC, dan alamat wajib diisi." },
      { status: 400 },
    );
  }

  if (company.length > 120) {
    return NextResponse.json(
      { error: "Nama perusahaan maksimal 120 karakter." },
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
      { error: "Nomor telepon tidak valid" },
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
          error: existingUser.email === email ? "Email sudah terdaftar" : "Nomor telepon sudah terdaftar",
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
        companyProfile: {
          create: {
            companyName: company,
            address,
            npwp,
            displayName: company,
            officialName: company,
            sector: null,
            city,
            province: null,
            fullAddress: address,
            companyDescription: null,
          },
        },
      },
      select: { id: true, name: true, email: true, phone: true, role: true },
    });

    return NextResponse.json(
      { message: "Pendaftaran perusahaan berhasil", user, npwp, company, address, city },
      { status: 201 },
    );
  } catch (error) {
    console.error("Company registration error:", error);

    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      return NextResponse.json(
        { error: "Email atau nomor telepon sudah terdaftar" },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { error: "Terjadi kesalahan saat mendaftar. Silakan coba lagi." },
      { status: 500 },
    );
  }
}
