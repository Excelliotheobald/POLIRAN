export const INTEREST_OPTIONS = [
  { id: "1", label: "Teknologi & IT" },
  { id: "2", label: "Manufaktur & Produksi" },
  { id: "3", label: "Administrasi & Perkantoran" },
  { id: "4", label: "Logistik & Pergudangan" },
  { id: "5", label: "Konstruksi & Bangunan" },
  { id: "6", label: "Perdagangan & Ritel" },
  { id: "7", label: "Desain Kreatif & Multimedia" },
  { id: "8", label: "Marketing & Komunikasi" },
  { id: "9", label: "Otomotif & Alat Berat" },
  { id: "10", label: "Layanan & Customer Service" },
  { id: "11", label: "Keamanan & Kebersihan" },
  { id: "12", label: "Pendidikan" },
  { id: "13", label: "Kesehatan" },
  { id: "14", label: "Kuliner & Perhotelan" },
] as const;

export const INTEREST_LABELS: Record<string, string> = Object.fromEntries(
  INTEREST_OPTIONS.map(({ id, label }) => [id, label]),
);

export const EDUCATION_LEVELS = [
  "SD",
  "SMP",
  "SMA/SMK",
  "D3",
  "D4/S1",
  "S2",
  "S3",
] as const;

export const EMPLOYMENT_STATUSES = [
  "Belum bekerja",
  "Bekerja penuh waktu",
  "Bekerja paruh waktu",
  "Wirausaha",
  "Freelance",
  "Pelajar/Mahasiswa",
] as const;

export const JOB_SEEKING_STATUSES = [
  "Aktif mencari kerja",
  "Terbuka pada tawaran",
  "Tidak sedang mencari",
] as const;

export function getInterestLabel(id: string) {
  return INTEREST_LABELS[id] ?? `Bidang ${id}`;
}

export function getVerificationLabel(status?: string | null) {
  switch (status) {
    case "VERIFIED":
      return "Terverifikasi";
    case "NEEDS_REVISION":
      return "Perlu perbaikan";
    case "REJECTED":
      return "Ditolak";
    case "PENDING":
      return "Menunggu verifikasi";
    default:
      return "Belum diajukan";
  }
}
