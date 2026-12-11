import { useSyncExternalStore } from "react";

export const DASHBOARD_PERUSAHAAN_PATH = "/dashboard/perusahaan";
export const JOB_CREATE_BASE_PATH = "/dashboard/perusahaan/lowongan/buat";

export const JOB_STEPS = [
  { step: 1, label: "Informasi Pekerjaan", href: JOB_CREATE_BASE_PATH },
  { step: 2, label: "Deskripsi & Tugas", href: `${JOB_CREATE_BASE_PATH}/tahap-2` },
  { step: 3, label: "Kualifikasi & Benefit", href: `${JOB_CREATE_BASE_PATH}/tahap-3` },
  { step: 4, label: "Publikasi & Review", href: `${JOB_CREATE_BASE_PATH}/tahap-4` },
] as const;

export type WorkSystem = "WFO" | "Hybrid" | "WFH";
export type SalaryMode = "range" | "fixed" | "negotiable";

export interface JobDraft {
  jobTitle: string;
  category: string;
  subcategory: string;
  quota: number;
  employmentType: string;
  experienceLevel: string;
  workSystem: WorkSystem;
  province: string;
  city: string;
  address: string;
  description: string;
  responsibilities: string[];
  education: string;
  studyField: string;
  experience: string;
  documents: string[];
  skills: string[];
  mandatoryRequirements: string;
  optionalRequirements: string;
  salaryMode: SalaryMode;
  minimumSalary: string;
  maximumSalary: string;
  fixedSalary: string;
  salaryPeriod: string;
  benefits: string[];
  extraBenefits: string;
  deadline: string;
}

export const DOCUMENT_OPTIONS = [
  "CV / Resume",
  "Portofolio Karya",
  "Sertifikat BNSP",
  "Cover Letter",
] as const;

export const BENEFIT_OPTIONS = [
  "BPJS Kesehatan",
  "BPJS Ketenagakerjaan",
  "Tunjangan Makan & Transportasi",
  "Bonus Kinerja Tahunan",
  "Cuti Tahunan 12 Hari",
  "Pelatihan & Sertifikasi",
  "Lembur Berbayar",
  "Asuransi Swasta Tambahan",
] as const;

export const DEFAULT_JOB_DRAFT: JobDraft = {
  jobTitle: "",
  category: "",
  subcategory: "",
  quota: 2,
  employmentType: "",
  experienceLevel: "",
  workSystem: "WFO",
  province: "",
  city: "",
  address: "",
  description:
    "PT Nusantara Digital Teknologi membuka kesempatan berkarir bagi Frontend Developer yang antusias dalam membangun antarmuka web modern, responsif, dan mudah diakses. Anda akan berkolaborasi erat dengan tim UI/UX designer, backend engineer, dan product manager untuk mewujudkan solusi digital terpercaya di ekosistem perkotaan dan pemerintahan digital Jawa Tengah.",
  responsibilities: [
    "Mengembangkan antarmuka aplikasi web berbasis React.js dan Next.js dengan arsitektur kode bersih dan teruji.",
    "Menerjemahkan wireframe dan desain Figma ke dalam komponen UI Tailwind CSS yang responsif di desktop maupun mobile.",
    "Mengoptimalkan performa halaman, kecepatan rendering, dan kepatuhan standar aksesibilitas web (WCAG 2.1).",
    "Melakukan integrasi REST API dan GraphQL bersama tim backend developer.",
    "Berpartisipasi aktif dalam sesi code review, sprint planning, dan pengujian kualitas berkala.",
  ],
  education: "",
  studyField: "Teknik Informatika, Ilmu Komputer, Sistem Informasi, atau bidang terkait",
  experience: "",
  documents: ["CV / Resume", "Portofolio Karya"],
  skills: ["React.js", "Next.js", "Tailwind CSS", "TypeScript", "REST API", "Git & GitHub", "Komunikasi Tim"],
  mandatoryRequirements: "",
  optionalRequirements: "",
  salaryMode: "range",
  minimumSalary: "5500000",
  maximumSalary: "7200000",
  fixedSalary: "6500000",
  salaryPeriod: "Per Bulan",
  benefits: [
    "BPJS Kesehatan",
    "BPJS Ketenagakerjaan",
    "Tunjangan Makan & Transportasi",
    "Bonus Kinerja Tahunan",
    "Cuti Tahunan 12 Hari",
    "Pelatihan & Sertifikasi",
  ],
  extraBenefits:
    "Laptop dinas Core i7, subsidi koneksi internet, pantry dengan kopi/snack gratis, area parkir kendaraan aman.",
  deadline: "2026-12-15",
};

const STORAGE_KEY = "poliran-job-draft";
const DRAFT_EVENT = "poliran-job-draft-change";

let cachedRaw: string | null | undefined;
let cachedDraft: JobDraft = DEFAULT_JOB_DRAFT;

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(DRAFT_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(DRAFT_EVENT, callback);
  };
}

function getServerSnapshot(): JobDraft {
  return DEFAULT_JOB_DRAFT;
}

function getSnapshot(): JobDraft {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) {
      return cachedDraft;
    }
    cachedRaw = raw;
    if (!raw) {
      cachedDraft = DEFAULT_JOB_DRAFT;
      return cachedDraft;
    }
    const parsed = JSON.parse(raw) as Partial<JobDraft>;
    cachedDraft = { ...DEFAULT_JOB_DRAFT, ...parsed };
    return cachedDraft;
  } catch {
    return DEFAULT_JOB_DRAFT;
  }
}

export function updateJobDraft(patch: Partial<JobDraft>): JobDraft {
  const current = typeof window !== "undefined" ? getSnapshot() : DEFAULT_JOB_DRAFT;
  const next: JobDraft = { ...current, ...patch };
  const serialized = JSON.stringify(next);
  cachedRaw = serialized;
  cachedDraft = next;

  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, serialized);
      window.dispatchEvent(new Event(DRAFT_EVENT));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }
  return next;
}

export function clearJobDraft() {
  cachedRaw = null;
  cachedDraft = DEFAULT_JOB_DRAFT;
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.removeItem(STORAGE_KEY);
      window.dispatchEvent(new Event(DRAFT_EVENT));
    } catch {
      // Ignore storage errors
    }
  }
}

export function useJobDraft() {
  const draft = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return [draft, updateJobDraft] as const;
}

export function formatRupiah(amount: string): string {
  return `Rp ${Number(amount || 0).toLocaleString("id-ID")}`;
}

export function formatSalaryDisplay(
  salary: Pick<JobDraft, "salaryMode" | "minimumSalary" | "maximumSalary" | "fixedSalary">,
): string {
  if (salary.salaryMode === "fixed") {
    return formatRupiah(salary.fixedSalary);
  }
  if (salary.salaryMode === "negotiable") {
    return "Gaji kompetitif / dapat dinegosiasikan";
  }
  return `${formatRupiah(salary.minimumSalary)} – ${formatRupiah(salary.maximumSalary)}`;
}

export function formatSalarySummary(
  salary: Pick<JobDraft, "salaryMode" | "minimumSalary" | "maximumSalary" | "fixedSalary" | "salaryPeriod">,
): string {
  if (salary.salaryMode === "negotiable") {
    return "Gaji Kompetitif / Dapat Dinegosiasikan";
  }
  const period = salary.salaryPeriod.toLowerCase().replace("per ", "");
  return `${formatSalaryDisplay(salary)} / ${period}`;
}
