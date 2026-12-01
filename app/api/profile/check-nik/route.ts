import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const INDONESIAN_PROVINCES = [
  "ACEH", "SUMATERA_UTARA", "SUMATERA_BARAT", "RIAU", "JAMBI", "SUMATERA_SELATAN",
  "BENGKULU", "BANTEN", "BALI", "NUSA_TENGGARA_BARAT", "NUSA_TENGGARA_TIMUR", "KALIMANTAN_BARAT",
  "KALIMANTAN_TENGAH", "KALIMANTAN_SELATAN", "KALIMANTAN_TIMUR", "KALIMANTAN_UTARA", "SULAWESI_UTARA",
  "SULAWESI_SELATAN", "SULAWESI_TENGAH", "SULAWESI_Barat", "MALUKU", "MALUKU_UTARA", "PAPUA",
  "PAPUA_BARAT", "DKI_JAKARTA", "JABAR", "JATENG", "JATIM", "Banten", "Bali", "West Nusa Tenggara",
  "East Nusa Tenggara", "West Kalimantan", "Central Kalimantan", "South Kalimantan", "North Kalimantan",
  "West Sulawesi", "Southeast Sulawesi", "Central Sulawesi", "West Sulawesi", "Banten", "Jakarta",
]

export async function POST(request: Request) {
  try {
    const { nik } = await request.json();

    if (!nik || nik.length !== 16) {
      return NextResponse.json(
        { valid: false, error: "NIK harus 16 digit" },
        { status: 400 }
      );
    }

    // Validasi format dasar: semua angka
    if (!/^\d+$/.test(nik)) {
      return NextResponse.json(
        { valid: false, error: "NIK harus hanya terdiri dari angka" },
        { status: 400 }
      );
    }

    // Validasi kode wilayah (6 digit pertama)
    const wilayahKode = nik.substring(0, 6).toUpperCase();
    const provinsiValid = INDONESIAN_PROVINCES.some(p => p.toLowerCase().includes(wilayahKode.toLowerCase()));

    if (!provinsiValid) {
      return NextResponse.json(
        { valid: false, error: "Kode wilayah NIK tidak valid" },
        { status: 400 }
      );
    }

    // Validasi tanggal lahir (6 digit ke-7 sampai ke-12 = DDMMYY)
    const tanggalStr = nik.substring(6, 12);
    const day = parseInt(tanggalStr.substring(0, 2), 10);
    const month = parseInt(tanggalStr.substring(2, 4), 10);
    const year = parseInt(tanggalStr.substring(4, 6), 10) + 2000; // Asumsi tahun 2000an

    // Cek tanggal valid
    const dateValid = day >= 1 && day <= 31 && month >= 1 && month <= 12 && year >= 1900 && year <= 2026;

    if (!dateValid) {
      return NextResponse.json(
        { valid: false, error: "Format tanggal lahir NIK tidak valid" },
        { status: 400 }
      );
    }

    // Cek apakah NIK sudah terdaftar di database
    const existingProfile = await prisma.jobSeekerProfile.findFirst({
      where: { nik },
    });

    return NextResponse.json(
      {
        valid: true,
        alreadyRegistered: !!existingProfile,
        error: null,
      }
    );

  } catch (error) {
    console.error("NIK check error:", error);
    return NextResponse.json(
      { valid: false, error: "Terjadi kesalahan saat validasi" },
      { status: 500 }
    );
  }
}