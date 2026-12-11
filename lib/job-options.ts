// Shared by the create-job form (client) and the job API (server), so both
// validate against the same option lists and limits.

export const JOB_CATEGORIES = [
  "Teknologi Informasi & Digital",
  "Manufaktur & Produksi Pabrik",
  "Logistik, Pergudangan & Transportasi",
  "Administrasi & Operasional Kantor",
  "Keamanan & Keselamatan Kerja (K3)",
  "Perhotelan, Pariwisata & F&B",
] as const;

export const JOB_SUBCATEGORIES = [
  "Web Development & Frontend",
  "Mobile App Development (Android/iOS)",
  "Quality Assurance & Software Tester",
  "UI/UX Design & Product Research",
  "Technical Support & IT Networking",
] as const;

export const EMPLOYMENT_TYPES = [
  "Penuh Waktu (Full-time)",
  "Paruh Waktu (Part-time)",
  "Kontrak PKWT (Fixed Contract)",
  "Magang Bersertifikat (Internship)",
  "Harian Lepas (Freelance)",
] as const;

export const JOB_LEVELS = [
  "Entry Level (0 - 1 Tahun)",
  "Junior Associate",
  "Mid-Level (1 - 3 Tahun)",
  "Senior Specialist (3 - 5 Tahun)",
  "Lead / Supervisor (> 5 Tahun)",
] as const;

export const WORK_SYSTEMS = [
  { id: "WFO", label: "WFO" },
  { id: "Hybrid", label: "Hybrid" },
  { id: "WFH", label: "Remote" },
] as const;

export const JOB_PROVINCES = [
  "Jawa Tengah",
  "DKI Jakarta",
  "Jawa Barat",
  "Jawa Timur",
  "D.I. Yogyakarta",
] as const;

export const JOB_CITIES = [
  "Kota Semarang",
  "Kab. Semarang (Ungaran)",
  "Kota Surakarta (Solo)",
  "Kab. Kendal",
  "Kab. Demak",
] as const;

export const SALARY_PERIODS = [
  "Per Bulan",
  "Per Minggu",
  "Per Proyek / Kontrak",
] as const;

export const JOB_BENEFITS = [
  "BPJS Kesehatan",
  "BPJS Ketenagakerjaan",
  "Tunjangan Makan & Transportasi",
  "Bonus Kinerja Tahunan",
  "Cuti Tahunan 12 Hari",
  "Pelatihan & Sertifikasi",
  "Lembur Berbayar",
  "Asuransi Swasta Tambahan",
] as const;

export const EDUCATION_LEVELS = [
  "SMA / SMK Sederajat",
  "Diploma / D3 atau S1 (Terbuka untuk SMK jika berpengalaman)",
  "Sarjana (S1 / Terapan)",
  "Magister (S2)",
] as const;

export const EXPERIENCE_LEVELS = [
  "Fresh Graduate / Tanpa Pengalaman",
  "1 - 2 Tahun Pengalaman (Terbuka untuk Fresh Graduate berbakat)",
  "3 - 5 Tahun Pengalaman",
  "Lebih dari 5 Tahun (Senior)",
] as const;

export const REQUIRED_DOCUMENTS = [
  "CV / Resume",
  "Portofolio Karya",
  "Sertifikat BNSP",
  "Cover Letter",
] as const;

export const DEFAULT_SELECTION_STAGES = [
  { title: "Seleksi Administrasi", detail: "", days: "" },
  { title: "Wawancara", detail: "", days: "" },
  { title: "Penawaran Kerja", detail: "", days: "" },
];

export const DESCRIPTION_MIN = 100;
export const DESCRIPTION_MAX = 2000;
const MAX_SALARY = 1_000_000_000;

export type SalaryModeInput = "range" | "fixed" | "negotiable";

export type SelectionStageInput = { title: string; detail: string; days: string };
export type SelectionStage = { title: string; detail: string | null; days: number | null };

export type JobPostingInput = {
  title: string;
  category: string;
  subcategory: string;
  quota: number;
  employmentType: string;
  level: string;
  workSystem: string;
  province: string;
  city: string;
  address: string;
  description: string;
  responsibilities: string[];
  education: string;
  studyField: string;
  experience: string;
  requiredDocuments: string[];
  skills: string[];
  requirements: string;
  preferredQualifications: string;
  benefits: string[];
  extraBenefits: string;
  salaryMode: SalaryModeInput;
  minimumSalary: string;
  maximumSalary: string;
  fixedSalary: string;
  salaryPeriod: string;
  deadline: string;
  selectionStages: SelectionStageInput[];
  integrityAccepted: boolean;
};

export type ValidJobPosting = {
  title: string;
  category: string;
  subcategory: string | null;
  quota: number;
  employmentType: string;
  level: string | null;
  workSystem: string;
  province: string;
  city: string;
  address: string | null;
  description: string;
  responsibilities: string[];
  education: string;
  studyField: string | null;
  experience: string;
  requiredDocuments: string[];
  skills: string[];
  requirements: string;
  preferredQualifications: string | null;
  benefits: string[];
  extraBenefits: string | null;
  salaryMode: "RANGE" | "FIXED" | "NEGOTIABLE";
  salaryMin: number | null;
  salaryMax: number | null;
  salaryPeriod: string | null;
  deadline: string;
  selectionStages: SelectionStage[];
};

export type JobValidationResult =
  | { ok: true; data: ValidJobPosting }
  | { ok: false; step: 1 | 2 | 3 | 4; error: string };

function includes(list: readonly string[], value: string) {
  return list.includes(value);
}

function parseRupiah(value: string): number | null {
  const digits = value.replace(/\D/g, "");
  if (!digits) return null;
  const amount = Number(digits);
  return Number.isSafeInteger(amount) && amount > 0 && amount <= MAX_SALARY
    ? amount
    : null;
}

export function todayInJakarta(now: Date = new Date()): string {
  return now.toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
}

/**
 * Validates the whole form. On failure, `step` points at the form step that
 * holds the first invalid field so the UI can send the user back there.
 */
export function validateJobPosting(
  input: JobPostingInput,
  today: string = todayInJakarta(),
): JobValidationResult {
  const fail = (step: 1 | 2 | 3 | 4, error: string): JobValidationResult => ({
    ok: false,
    step,
    error,
  });

  const title = input.title.trim();
  if (title.length < 3) return fail(1, "Nama posisi minimal 3 karakter.");
  if (title.length > 120) return fail(1, "Nama posisi maksimal 120 karakter.");
  if (!includes(JOB_CATEGORIES, input.category)) {
    return fail(1, "Pilih kategori pekerjaan.");
  }
  if (input.subcategory && !includes(JOB_SUBCATEGORIES, input.subcategory)) {
    return fail(1, "Subkategori pekerjaan tidak valid.");
  }
  if (!Number.isInteger(input.quota) || input.quota < 1 || input.quota > 1000) {
    return fail(1, "Jumlah tenaga kerja harus antara 1 dan 1000 orang.");
  }
  if (!includes(EMPLOYMENT_TYPES, input.employmentType)) {
    return fail(1, "Pilih jenis kontrak pekerjaan.");
  }
  if (input.level && !includes(JOB_LEVELS, input.level)) {
    return fail(1, "Level posisi tidak valid.");
  }
  if (!WORK_SYSTEMS.some((system) => system.id === input.workSystem)) {
    return fail(1, "Pilih sistem kerja.");
  }
  if (!includes(JOB_PROVINCES, input.province)) {
    return fail(1, "Pilih provinsi penempatan.");
  }
  if (!includes(JOB_CITIES, input.city)) {
    return fail(1, "Pilih kabupaten/kota penempatan.");
  }
  const address = input.address.trim();
  if (input.workSystem === "WFO" && !address) {
    return fail(1, "Alamat lokasi kerja wajib diisi untuk sistem kerja WFO.");
  }
  if (address.length > 500) return fail(1, "Alamat maksimal 500 karakter.");

  const description = input.description.trim();
  if (description.length < DESCRIPTION_MIN) {
    return fail(2, `Deskripsi posisi minimal ${DESCRIPTION_MIN} karakter.`);
  }
  if (description.length > DESCRIPTION_MAX) {
    return fail(2, `Deskripsi posisi maksimal ${DESCRIPTION_MAX} karakter.`);
  }
  const responsibilities = input.responsibilities
    .map((item) => item.trim())
    .filter(Boolean);
  if (responsibilities.length === 0) {
    return fail(2, "Isi minimal satu butir tanggung jawab.");
  }
  if (responsibilities.length > 20) {
    return fail(2, "Tanggung jawab maksimal 20 butir.");
  }
  if (responsibilities.some((item) => item.length > 300)) {
    return fail(2, "Setiap butir tanggung jawab maksimal 300 karakter.");
  }

  if (!includes(EDUCATION_LEVELS, input.education)) {
    return fail(3, "Pilih pendidikan minimum.");
  }
  const studyField = input.studyField.trim();
  if (studyField.length > 200) return fail(3, "Jurusan / bidang studi maksimal 200 karakter.");
  if (!includes(EXPERIENCE_LEVELS, input.experience)) {
    return fail(3, "Pilih pengalaman kerja.");
  }
  const requiredDocuments = [...new Set(input.requiredDocuments)];
  if (requiredDocuments.length === 0) {
    return fail(3, "Pilih minimal satu dokumen yang dibutuhkan dari pelamar.");
  }
  if (requiredDocuments.some((document) => !includes(REQUIRED_DOCUMENTS, document))) {
    return fail(3, "Pilihan dokumen tidak valid.");
  }
  const requirements = input.requirements.trim();
  if (requirements.length < 10) return fail(3, "Isi persyaratan wajib minimal 10 karakter.");
  if (requirements.length > 2000) return fail(3, "Persyaratan wajib maksimal 2000 karakter.");
  const preferredQualifications = input.preferredQualifications.trim();
  if (preferredQualifications.length > 2000) {
    return fail(3, "Persyaratan tambahan maksimal 2000 karakter.");
  }

  let salaryMin: number | null = null;
  let salaryMax: number | null = null;
  if (input.salaryMode === "range") {
    salaryMin = parseRupiah(input.minimumSalary);
    salaryMax = parseRupiah(input.maximumSalary);
    if (salaryMin === null || salaryMax === null) {
      return fail(3, "Isi gaji minimum dan maksimum dengan angka yang valid.");
    }
    if (salaryMin > salaryMax) {
      return fail(3, "Gaji minimum tidak boleh lebih besar dari gaji maksimum.");
    }
  } else if (input.salaryMode === "fixed") {
    salaryMin = parseRupiah(input.fixedSalary);
    if (salaryMin === null) return fail(3, "Isi nominal gaji tetap.");
    salaryMax = salaryMin;
  } else if (input.salaryMode !== "negotiable") {
    return fail(3, "Pilih tampilan gaji.");
  }
  const salaryPeriod =
    input.salaryMode === "negotiable" ? null : input.salaryPeriod;
  if (salaryPeriod !== null && !includes(SALARY_PERIODS, salaryPeriod)) {
    return fail(3, "Pilih periode pembayaran.");
  }

  const skills = [...new Set(input.skills.map((skill) => skill.trim()).filter(Boolean))];
  if (skills.length > 20) return fail(3, "Keahlian maksimal 20 item.");
  if (skills.some((skill) => skill.length > 50)) {
    return fail(3, "Setiap keahlian maksimal 50 karakter.");
  }
  const benefits = [...new Set(input.benefits)];
  if (benefits.some((benefit) => !includes(JOB_BENEFITS, benefit))) {
    return fail(3, "Pilihan benefit tidak valid.");
  }
  const extraBenefits = input.extraBenefits.trim();
  if (extraBenefits.length > 300) return fail(3, "Fasilitas tambahan maksimal 300 karakter.");

  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.deadline) || Number.isNaN(Date.parse(input.deadline))) {
    return fail(4, "Isi batas waktu penerimaan lamaran.");
  }
  if (input.deadline < today) {
    return fail(4, "Batas waktu lamaran tidak boleh sebelum hari ini.");
  }
  const selectionStages: SelectionStage[] = [];
  for (const stage of input.selectionStages) {
    const title = stage.title.trim();
    const detail = stage.detail.trim();
    const daysText = stage.days.trim();
    if (!title && !detail && !daysText) continue;
    if (!title) return fail(4, "Setiap tahapan seleksi wajib punya nama.");
    if (title.length > 100) return fail(4, "Nama tahapan seleksi maksimal 100 karakter.");
    if (detail.length > 200) return fail(4, "Keterangan tahapan seleksi maksimal 200 karakter.");
    const days = daysText ? Number(daysText) : null;
    if (days !== null && (!Number.isInteger(days) || days < 0 || days > 365)) {
      return fail(4, "Perkiraan hari tahapan seleksi harus angka 0–365.");
    }
    selectionStages.push({ title, detail: detail || null, days });
  }
  if (selectionStages.length === 0) return fail(4, "Isi minimal satu tahapan seleksi.");
  if (selectionStages.length > 10) return fail(4, "Tahapan seleksi maksimal 10.");

  if (!input.integrityAccepted) {
    return fail(4, "Centang pernyataan integritas sebelum mempublikasikan.");
  }

  return {
    ok: true,
    data: {
      title,
      category: input.category,
      subcategory: input.subcategory || null,
      quota: input.quota,
      employmentType: input.employmentType,
      level: input.level || null,
      workSystem: input.workSystem,
      province: input.province,
      city: input.city,
      address: address || null,
      description,
      responsibilities,
      education: input.education,
      studyField: studyField || null,
      experience: input.experience,
      requiredDocuments,
      skills,
      requirements,
      preferredQualifications: preferredQualifications || null,
      benefits,
      extraBenefits: extraBenefits || null,
      salaryMode:
        input.salaryMode === "range"
          ? "RANGE"
          : input.salaryMode === "fixed"
            ? "FIXED"
            : "NEGOTIABLE",
      salaryMin,
      salaryMax,
      salaryPeriod,
      deadline: input.deadline,
      selectionStages,
    },
  };
}

const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export function formatSalary(
  mode: "RANGE" | "FIXED" | "NEGOTIABLE",
  min: number | null,
  max: number | null,
  period: string | null,
): string {
  const suffix = period ? ` ${period.toLowerCase()}` : "";
  if (mode === "RANGE" && min !== null && max !== null) {
    return `${rupiah.format(min)} – ${rupiah.format(max)}${suffix}`;
  }
  if (mode === "FIXED" && min !== null) {
    return `${rupiah.format(min)}${suffix}`;
  }
  return "Gaji dapat dibicarakan";
}

/** Short badge label, e.g. "Penuh Waktu (Full-time)" -> "Penuh Waktu". */
export function shortEmploymentLabel(employmentType: string): string {
  return employmentType.replace(/\s*\(.*\)\s*$/, "");
}

export function workSystemLabel(workSystem: string): string {
  return WORK_SYSTEMS.find((system) => system.id === workSystem)?.label ?? workSystem;
}
