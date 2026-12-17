import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { validateNik } from "@/lib/nik";
import { parseUploadedDocument, type UploadedDocument } from "@/lib/documents";

type UpdateProfileBody = {
  name?: string;
  email?: string;
  phone?: string;
  nik?: string;
  provinsi?: string;
  kota?: string;
  kecamatan?: string;
  kelurahan?: string;
  rt?: string;
  rw?: string;
  alamat?: string;
  educationLevel?: string;
  educationMajor?: string;
  skills?: string[];
  interests?: Array<string | number>;
  desiredWorkField?: string;
  employmentStatus?: string;
  jobSeekingStatus?: string;
  photoUrl?: string | null;
  ktpFile?: UploadedDocument | null;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^62\d{8,13}$/;
const RT_RW_PATTERN = /^\d{1,3}$/;
const INTEREST_PATTERN = /^(?:[1-9]|1[0-4])$/;

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function nullableText(value: unknown) {
  return text(value) || null;
}

function normalizePhone(value: string) {
  const digits = value.replace(/\D/g, "");
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("8")) return `62${digits}`;
  return digits;
}

function badRequest(message: string) {
  return NextResponse.json({ error: message }, { status: 400 });
}

export async function PATCH(request: Request) {
  let body: UpdateProfileBody;
  try {
    body = await request.json();
  } catch {
    return badRequest("Format permintaan tidak valid.");
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return badRequest("Format permintaan tidak valid.");
  }

  try {
    const sessionUser = await getSessionUser(request);
    if (!sessionUser) {
      return NextResponse.json(
        { error: "Sesi sudah berakhir. Silakan masuk kembali." },
        { status: 401 },
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: sessionUser.id },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        isActive: true,
        jobSeekerProfile: {
          select: {
            id: true,
            nik: true,
            provinsi: true,
            kota: true,
            district: true,
            village: true,
            rt: true,
            rw: true,
            address: true,
            educationLevel: true,
            educationMajor: true,
            skills: true,
            interests: true,
            desiredWorkField: true,
            employmentStatus: true,
            jobSeekingStatus: true,
          },
        },
      },
    });
    if (!user || !user.isActive) {
      return NextResponse.json({ error: "Sesi sudah berakhir. Silakan masuk kembali." }, { status: 401 });
    }
    const profile = user.jobSeekerProfile;

    if (user.role !== "JOB_SEEKER") {
      return NextResponse.json(
        { error: "Halaman ini hanya untuk pelamar kerja." },
        { status: 403 },
      );
    }

    if (!profile) {
      return NextResponse.json(
        { error: "Profil belum dibuat. Lengkapi profil dasar terlebih dahulu." },
        { status: 404 },
      );
    }

    const nextName = body.name !== undefined ? text(body.name) : user.name;
    if (!nextName) return badRequest("Nama lengkap wajib diisi.");

    const nextEmail = body.email !== undefined ? text(body.email).toLowerCase() : user.email;
    if (!EMAIL_PATTERN.test(nextEmail)) return badRequest("Format email belum benar.");

    const nextPhone = body.phone !== undefined ? normalizePhone(text(body.phone)) : user.phone;
    if (!PHONE_PATTERN.test(nextPhone)) {
      return badRequest("Nomor WhatsApp harus berupa angka dengan kode negara 62.");
    }

    const nextNik = body.nik !== undefined ? text(body.nik).replace(/\D/g, "") : profile.nik ?? "";
    if (body.nik !== undefined) {
      const nikValidation = validateNik(nextNik);
      if (!nikValidation.valid) return badRequest(nikValidation.error);
    }

    const nextProvinsi = body.provinsi !== undefined ? nullableText(body.provinsi) : profile.provinsi;
    const nextKota = body.kota !== undefined ? nullableText(body.kota) : profile.kota;
    const nextDistrict = body.kecamatan !== undefined ? nullableText(body.kecamatan) : profile.district;
    const nextVillage = body.kelurahan !== undefined ? nullableText(body.kelurahan) : profile.village;
    const nextRt = body.rt !== undefined ? nullableText(body.rt) : profile.rt;
    const nextRw = body.rw !== undefined ? nullableText(body.rw) : profile.rw;
    const nextAddress = body.alamat !== undefined ? nullableText(body.alamat) : profile.address;

    if (nextRt && !RT_RW_PATTERN.test(nextRt)) return badRequest("RT harus 1-3 digit.");
    if (nextRw && !RT_RW_PATTERN.test(nextRw)) return badRequest("RW harus 1-3 digit.");

    let nextSkills: string[] | undefined;
    if (body.skills !== undefined) {
      if (!Array.isArray(body.skills)) return badRequest("Format keahlian tidak valid.");

      nextSkills = [
        ...new Set(
          body.skills
            .map((skill) => String(skill).trim())
            .filter(Boolean),
        ),
      ].slice(0, 30);

      if (nextSkills.some((skill) => skill.length > 50)) {
        return badRequest("Nama keahlian maksimal 50 karakter.");
      }
    }

    let nextInterests: string[] | undefined;
    if (body.interests !== undefined) {
      if (!Array.isArray(body.interests)) return badRequest("Format minat tidak valid.");

      nextInterests = [
        ...new Set(
          body.interests
            .map((interest) => String(interest).trim())
            .filter(Boolean),
        ),
      ];

      if (nextInterests.some((interest) => !INTEREST_PATTERN.test(interest))) {
        return badRequest("Pilihan minat pekerjaan tidak valid.");
      }
    }

    let nextPhotoUrl: string | null | undefined;
    if (body.photoUrl !== undefined) {
      if (body.photoUrl === null) {
        nextPhotoUrl = null;
      } else if (
        typeof body.photoUrl === "string" &&
        /^data:image\/(jpeg|png|webp);base64,/i.test(body.photoUrl) &&
        body.photoUrl.length <= 1_500_000
      ) {
        nextPhotoUrl = body.photoUrl;
      } else {
        return badRequest("Foto profil harus berupa gambar JPG, PNG, atau WebP dengan ukuran wajar.");
      }
    }

    let nextKtpFile: UploadedDocument | null | undefined;
    if (body.ktpFile !== undefined) {
      if (body.ktpFile === null) {
        nextKtpFile = null;
      } else {
        const parsedKtp = parseUploadedDocument(body.ktpFile);
        if (!parsedKtp) {
          return badRequest("Berkas e-KTP harus JPG, PNG, WebP, atau PDF maksimal 5 MB.");
        }
        nextKtpFile = parsedKtp;
      }
    }

    const nextEducationLevel =
      body.educationLevel !== undefined ? nullableText(body.educationLevel) : profile.educationLevel;
    const nextEducationMajor =
      body.educationMajor !== undefined ? nullableText(body.educationMajor) : profile.educationMajor;
    const nextDesiredWorkField =
      body.desiredWorkField !== undefined ? nullableText(body.desiredWorkField) : profile.desiredWorkField;
    const nextEmploymentStatus =
      body.employmentStatus !== undefined ? nullableText(body.employmentStatus) : profile.employmentStatus;
    const nextJobSeekingStatus =
      body.jobSeekingStatus !== undefined ? nullableText(body.jobSeekingStatus) : profile.jobSeekingStatus;

    const userData: Prisma.UserUpdateInput = {};
    if (nextName !== user.name) userData.name = nextName;
    if (nextEmail !== user.email) userData.email = nextEmail;
    if (nextPhone !== user.phone) userData.phone = nextPhone;

    const profileData: Prisma.JobSeekerProfileUpdateInput = {};
    if (body.nik !== undefined) profileData.nik = nextNik;
    if (body.provinsi !== undefined) profileData.provinsi = nextProvinsi;
    if (body.kota !== undefined) profileData.kota = nextKota;
    if (body.kecamatan !== undefined) profileData.district = nextDistrict;
    if (body.kelurahan !== undefined) profileData.village = nextVillage;
    if (body.rt !== undefined) profileData.rt = nextRt;
    if (body.rw !== undefined) profileData.rw = nextRw;
    if (body.alamat !== undefined) profileData.address = nextAddress;
    if (body.educationLevel !== undefined) profileData.educationLevel = nextEducationLevel;
    if (body.educationMajor !== undefined) profileData.educationMajor = nextEducationMajor;
    if (nextSkills !== undefined) profileData.skills = nextSkills;
    if (nextInterests !== undefined) profileData.interests = nextInterests;
    if (body.desiredWorkField !== undefined) profileData.desiredWorkField = nextDesiredWorkField;
    if (body.employmentStatus !== undefined) profileData.employmentStatus = nextEmploymentStatus;
    if (body.jobSeekingStatus !== undefined) profileData.jobSeekingStatus = nextJobSeekingStatus;
    if (nextPhotoUrl !== undefined) profileData.photoUrl = nextPhotoUrl;
    if (nextKtpFile !== undefined) {
      profileData.ktpFileName = nextKtpFile?.name ?? null;
      profileData.ktpFileUrl = nextKtpFile?.dataUrl ?? null;
    }

    if (Object.keys(userData).length === 0 && Object.keys(profileData).length === 0) {
      return badRequest("Tidak ada perubahan yang perlu disimpan.");
    }

    await prisma.$transaction(async (tx) => {
      if (Object.keys(userData).length > 0) {
        await tx.user.update({
          where: { id: user.id },
          data: userData,
        });
      }

      if (Object.keys(profileData).length > 0) {
        await tx.jobSeekerProfile.update({
          where: { userId: user.id },
          data: profileData,
        });
      }
    });

    return NextResponse.json({
      message: "Profil berhasil diperbarui.",
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return NextResponse.json(
          { error: "Email, nomor WhatsApp, atau NIK sudah digunakan." },
          { status: 409 },
        );
      }

      if (error.code === "P2025") {
        return NextResponse.json(
          { error: "Profil tidak ditemukan. Silakan lengkapi profil dasar terlebih dahulu." },
          { status: 404 },
        );
      }
    }

    console.error("Profile update error:", error);
    return NextResponse.json(
      { error: "Profil belum bisa disimpan. Coba lagi beberapa saat lagi." },
      { status: 500 },
    );
  }
}
