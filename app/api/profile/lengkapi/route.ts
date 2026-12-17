import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { validateNik } from "@/lib/nik";
import { parseUploadedDocument } from "@/lib/documents";

type CompleteProfileBody = {
  userId?: string;
  nik?: string;
  provinsi?: string;
  kota?: string;
  kecamatan?: string;
  kelurahan?: string;
  rt?: string;
  rw?: string;
  alamat?: string;
  address?: string;
  district?: string;
  village?: string;
  educationLevel?: string;
  educationMajor?: string;
  desiredWorkField?: string;
  employmentStatus?: string;
  jobSeekingStatus?: string;
  skills?: string[];
  interests?: Array<number | string>;
  ktpFile?: unknown;
};

export async function POST(request: Request) {
  let body: CompleteProfileBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Format permintaan tidak valid" },
      { status: 400 },
    );
  }

  const {
    nik: rawNik,
    provinsi,
    kota,
    kecamatan,
    kelurahan,
    rt,
    rw,
    alamat,
    address,
    district,
    village,
    educationLevel,
    educationMajor,
    desiredWorkField,
    employmentStatus,
    jobSeekingStatus,
    skills,
    interests,
    ktpFile: rawKtpFile,
  } = body;
  const nik = rawNik?.replace(/\D/g, "");

  const user = await getSessionUser(request);
  if (!user || user.role !== "JOB_SEEKER") {
    return NextResponse.json(
      { error: "Sesi pelamar tidak ditemukan. Silakan masuk kembali." },
      { status: 401 },
    );
  }
  const userId = user.id;

  if (!nik || nik.length !== 16) {
    return NextResponse.json(
      { error: "NIK harus 16 digit." },
      { status: 400 },
    );
  }

  const nikValidation = validateNik(nik);
  if (!nikValidation.valid) {
    return NextResponse.json({ error: nikValidation.error }, { status: 400 });
  }

  const ktpFile = rawKtpFile !== undefined ? parseUploadedDocument(rawKtpFile) : null;
  if (rawKtpFile !== undefined && !ktpFile) {
    return NextResponse.json(
      { error: "Berkas e-KTP harus JPG, PNG, WebP, atau PDF maksimal 5 MB." },
      { status: 400 },
    );
  }

  // Cek apakah NIK sudah terdaftar (double check di server)
  const existingNik = await prisma.jobSeekerProfile.findFirst({
    where: { nik },
  });

  if (existingNik && existingNik.userId !== userId) {
     return NextResponse.json(
      { error: "NIK sudah terdaftar di akun lain." },
      { status: 400 },
    );
  }

  if (!interests || interests.length === 0) {
    return NextResponse.json(
      { error: "Pilih minimal satu bidang minat." },
      { status: 400 },
    );
  }

  try {
    // Cek apakah profile sudah ada
    const existingProfile = await prisma.jobSeekerProfile.findFirst({
      where: { userId },
    });

    if (existingProfile) {
      // Update profile existing
      const profile = await prisma.jobSeekerProfile.update({
        where: { userId },
        data: {
          nik,
          provinsi,
          kota,
          district: district ?? kecamatan,
          village: village ?? kelurahan,
          rt,
          rw,
          address: address ?? alamat,
          educationLevel,
          educationMajor,
          desiredWorkField,
          employmentStatus,
          jobSeekingStatus,
          skills: skills ?? existingProfile.skills,
          interests: interests.map(String),
          ...(ktpFile ? { ktpFileName: ktpFile.name, ktpFileUrl: ktpFile.dataUrl } : {}),
        },
        select: { id: true, nik: true },
      });
      return NextResponse.json(
        { message: "Profil berhasil diperbarui", profile },
        { status: 200 },
      );
    } else {
      // Create new profile
      const profile = await prisma.jobSeekerProfile.create({
        data: {
          userId,
          nik,
          provinsi,
          kota,
          district: kecamatan,
          village: kelurahan,
          rt,
          rw,
          address: alamat,
          skills: [],
          interests: interests.map(String),
          ktpFileName: ktpFile?.name ?? null,
          ktpFileUrl: ktpFile?.dataUrl ?? null,
        },
        select: { id: true, nik: true },
      });
      return NextResponse.json(
        { message: "Profil berhasil disimpan", profile },
        { status: 200 },
      );
    }
  } catch (error) {
    console.error("Profile completion error:", error);
    const errMessage = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
      { error: `Gagal menyimpan profil: ${errMessage}` },
      { status: 500 },
    );
  }
}
