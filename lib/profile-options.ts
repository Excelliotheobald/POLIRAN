export const INTEREST_OPTIONS = [
  { id: "1", label: "Teknologi & IT", description: "Perangkat lunak, jaringan, data, dan dukungan TI." },
  { id: "2", label: "Manufaktur & Produksi", description: "Pabrik, produksi, dan quality control." },
  { id: "3", label: "Administrasi & Perkantoran", description: "Dokumen, arsip, dan perkantoran." },
  { id: "4", label: "Logistik & Pergudangan", description: "Gudang, pengiriman, dan rantai pasok." },
  { id: "5", label: "Konstruksi & Bangunan", description: "Bangunan dan pekerjaan proyek." },
  { id: "6", label: "Perdagangan & Ritel", description: "Toko, penjualan, dan kasir." },
  { id: "7", label: "Desain Kreatif & Multimedia", description: "Grafis, konten visual, dan video." },
  { id: "8", label: "Marketing & Komunikasi", description: "Promosi, media sosial, dan komunikasi merek." },
  { id: "9", label: "Otomotif & Alat Berat", description: "Bengkel dan servis kendaraan." },
  { id: "10", label: "Layanan & Customer Service", description: "Front office dan bantuan pelanggan." },
  { id: "11", label: "Keamanan & Kebersihan", description: "Satpam dan cleaning service." },
  { id: "12", label: "Pendidikan", description: "Mengajar dan administrasi pendidikan." },
  { id: "13", label: "Kesehatan", description: "Layanan kesehatan dan pendukung medis." },
  { id: "14", label: "Kuliner & Perhotelan", description: "Restoran, dapur, dan perhotelan." },
] as const;

export const INTEREST_MAX_SELECTION = 5;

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

