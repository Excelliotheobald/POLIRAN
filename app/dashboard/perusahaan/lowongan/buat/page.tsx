"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  CirclePlus,
  Clock3,
  FileCheck2,
  FileText,
  Gift,
  GraduationCap,
  Lightbulb,
  Mail,
  MapPin,
  Minus,
  Phone,
  Plus,
  Send,
  ShieldCheck,
  Trash2,
  UsersRound,
  Wallet,
  X,
} from "lucide-react";
import {
  DEFAULT_SELECTION_STAGES,
  DESCRIPTION_MAX,
  DESCRIPTION_MIN,
  EDUCATION_LEVELS,
  EMPLOYMENT_TYPES,
  EXPERIENCE_LEVELS,
  JOB_BENEFITS,
  JOB_CATEGORIES,
  JOB_CITIES,
  JOB_LEVELS,
  JOB_PROVINCES,
  JOB_SUBCATEGORIES,
  REQUIRED_DOCUMENTS,
  SALARY_PERIODS,
  WORK_SYSTEMS,
  formatSalary,
  shortEmploymentLabel,
  todayInJakarta,
  validateJobPosting,
  workSystemLabel,
  type JobPostingInput,
} from "@/lib/job-options";

type Step = 1 | 2 | 3 | 4;
type CompanyInfo = { companyName: string; picName: string; picEmail: string | null; picPhone: string | null; isComplete: boolean };

const STEPS = ["Informasi Pekerjaan", "Deskripsi & Tanggung Jawab", "Kualifikasi & Benefit", "Publikasi & Review"];
const STEP_SUBTITLES: Record<Step, string> = {
  1: "Lengkapi informasi dasar untuk mulai mencari kandidat yang tepat.",
  2: "Jelaskan peran dan tanggung jawab posisi yang ditawarkan.",
  3: "Lengkapi kualifikasi dan kompensasi untuk menjangkau kandidat yang sesuai.",
  4: "Tinjau alur rekrutmen dan pratinjau lowongan sebelum dipublikasikan.",
};

const DRAFT_KEY = "poliran-job-draft-v2";
const DRAFT_ID_KEY = "poliran-job-draft-id-v2";
const DRAFT_EVENT = "poliran-job-draft-change";

const EMPTY_FORM: JobPostingInput = {
  title: "",
  category: "",
  subcategory: "",
  quota: 1,
  employmentType: "",
  level: "",
  workSystem: "WFO",
  province: "",
  city: "",
  address: "",
  description: "",
  responsibilities: [""],
  education: "",
  studyField: "",
  experience: "",
  requiredDocuments: ["CV / Resume"],
  skills: [],
  requirements: "",
  preferredQualifications: "",
  benefits: [],
  extraBenefits: "",
  salaryMode: "range",
  minimumSalary: "",
  maximumSalary: "",
  fixedSalary: "",
  salaryPeriod: "Per Bulan",
  deadline: "",
  selectionStages: DEFAULT_SELECTION_STAGES.map((stage) => ({ ...stage })),
  integrityAccepted: false,
};
const EMPTY_FORM_JSON = JSON.stringify(EMPTY_FORM);

/** Maps a saved job posting (API row) back into the creation form shape. */
function jobToForm(job: Record<string, unknown>): JobPostingInput {
  const text = (value: unknown) => (typeof value === "string" ? value : "");
  const list = (value: unknown) =>
    Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
  const amount = (value: unknown) => (typeof value === "number" ? String(value) : "");
  const rawMode = text(job.salaryMode).toLowerCase();
  const salaryMode = (["range", "fixed", "negotiable"].includes(rawMode) ? rawMode : "range") as JobPostingInput["salaryMode"];
  const stages = Array.isArray(job.selectionStages) ? job.selectionStages : [];
  const deadline = text(job.deadline).slice(0, 10);

  return {
    title: text(job.title),
    category: text(job.category),
    subcategory: text(job.subcategory),
    quota: typeof job.quota === "number" && job.quota > 0 ? job.quota : 1,
    employmentType: text(job.employmentType),
    level: text(job.experienceLevel),
    workSystem: text(job.workSystem) || "WFO",
    province: text(job.province),
    city: text(job.city),
    address: text(job.address),
    description: text(job.description),
    responsibilities: list(job.responsibilities).length > 0 ? list(job.responsibilities) : [""],
    education: text(job.education),
    studyField: text(job.studyField),
    experience: text(job.experience),
    requiredDocuments: list(job.documents).length > 0 ? list(job.documents) : ["CV / Resume"],
    skills: list(job.skills),
    requirements: text(job.mandatoryRequirements),
    preferredQualifications: text(job.optionalRequirements),
    benefits: list(job.benefits),
    extraBenefits: text(job.extraBenefits),
    salaryMode,
    minimumSalary: amount(job.minimumSalary),
    maximumSalary: amount(job.maximumSalary),
    fixedSalary: amount(job.fixedSalary) || amount(job.minimumSalary),
    salaryPeriod: text(job.salaryPeriod) || "Per Bulan",
    deadline,
    selectionStages:
      stages.length > 0
        ? stages.map((stage) => {
            const item = (stage ?? {}) as Record<string, unknown>;
            return {
              title: text(item.title),
              detail: text(item.detail),
              days: typeof item.days === "number" ? String(item.days) : text(item.days),
            };
          })
        : DEFAULT_SELECTION_STAGES.map((stage) => ({ ...stage })),
    integrityAccepted: false,
  };
}

const fieldClass =
  "h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-[13px] text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#fbbf24] focus:bg-white focus:ring-2 focus:ring-[#fbbf24]/25";
const inputClass =
  "h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-[12px] text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#fbbf24] focus:bg-white focus:ring-2 focus:ring-[#fbbf24]/25";
const selectClass =
  "h-11 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-3.5 pr-9 text-[12px] text-slate-700 outline-none transition focus:border-[#fbbf24] focus:bg-white focus:ring-2 focus:ring-[#fbbf24]/25";
const textareaClass =
  "w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-[11px] leading-relaxed outline-none focus:border-[#fbbf24] focus:bg-white focus:ring-2 focus:ring-[#fbbf24]/25";
const labelClass = "mb-2 block text-[12px] font-semibold text-slate-700";
const smallLabelClass = "mb-2 block text-[11px] font-semibold text-slate-700";
const cardClass = "rounded-2xl border border-slate-200 bg-white p-5 shadow-card-float sm:p-7";
const primaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[#142540] px-4 py-2.5 text-[11px] font-bold text-white transition hover:bg-[#203858] disabled:cursor-not-allowed disabled:opacity-60";
const secondaryButtonClass =
  "rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50";
const backButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-[#142540]";

// Components live at module level so React keeps their identity between
// renders; defining them inside the page remounts inputs on every keystroke.

function SelectField({
  id,
  label,
  icon: Icon,
  required = false,
  value,
  onChange,
  small = false,
  children,
}: {
  id: string;
  label: ReactNode;
  icon?: typeof BriefcaseBusiness;
  required?: boolean;
  value: string;
  onChange: (value: string) => void;
  small?: boolean;
  children: ReactNode;
}) {
  return (
    <div>
      <label className={small ? smallLabelClass : labelClass} htmlFor={id}>
        {label} {required ? <span className="text-rose-500">*</span> : null}
      </label>
      <div className="relative">
        {Icon ? <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /> : null}
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={small ? selectClass : `${fieldClass} appearance-none ${Icon ? "pl-10" : "pr-10"}`}
        >
          {children}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      </div>
    </div>
  );
}

function CheckOption({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2.5 text-[11px] transition ${checked ? "border-amber-200 bg-amber-50/60 text-slate-800" : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}>
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="h-4 w-4 rounded border-slate-300 accent-[#142540] focus:ring-[#fbbf24]"
      />
      <span>{label}</span>
    </label>
  );
}

function RupiahInput({ id, value, onChange }: { id: string; value: string; onChange: (value: string) => void }) {
  return (
    <div className="flex h-11 items-center rounded-xl border border-slate-200 bg-slate-50 focus-within:border-[#fbbf24] focus-within:ring-2 focus-within:ring-[#fbbf24]/25">
      <span className="pl-3.5 text-[11px] font-bold text-slate-500">Rp</span>
      <input
        id={id}
        type="number"
        min="0"
        inputMode="numeric"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-full min-w-0 flex-1 rounded-r-xl bg-transparent px-3 text-[12px] font-semibold outline-none"
      />
    </div>
  );
}

function Stepper({ step }: { step: Step }) {
  return (
    <section className="mb-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-4 shadow-card-float sm:p-5" aria-label="Tahapan pembuatan lowongan">
      <ol className="grid min-w-[620px] grid-cols-4 gap-3">
        {STEPS.map((label, index) => {
          const number = index + 1;
          const done = number < step;
          const active = number === step;
          return (
            <li key={label} className="min-w-0">
              <div className="flex items-center gap-2">
                <span
                  aria-current={active ? "step" : undefined}
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${done ? "bg-emerald-600 text-white" : active ? "bg-[#142540] text-[#fbbf24] ring-4 ring-amber-100" : "bg-slate-100 text-slate-400"}`}
                >
                  {done ? <Check className="h-4 w-4" /> : number}
                </span>
                <span className={`truncate text-[10px] font-semibold sm:text-[11px] ${active ? "text-[#142540]" : done ? "text-emerald-700" : "text-slate-400"}`}>{label}</span>
              </div>
              <div className={`ml-10 mt-2 h-1 rounded-full ${done ? "bg-emerald-500" : active ? "bg-[#142540]" : "bg-slate-100"}`} />
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function BenefitChip({
  label,
  selected,
  onToggle,
}: {
  label: string;
  selected: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onToggle}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-[11px] font-semibold transition ${selected ? "border-[#142540] bg-[#142540] text-white" : "border-dashed border-slate-300 bg-white text-slate-600 hover:border-amber-300 hover:bg-amber-50"}`}
    >
      {selected ? <CheckCircle2 className="h-3.5 w-3.5 text-[#fbbf24]" /> : <CirclePlus className="h-3.5 w-3.5 text-slate-400" />}
      {label}
    </button>
  );
}

// Phones are stored as 62xxxxxxxxxx; show them the way Indonesians write them.
function formatPhone(phone: string): string {
  const local = phone.startsWith("62") ? `0${phone.slice(2)}` : phone;
  return local.replace(/^(\d{4})(\d{4})(\d+)$/, "$1-$2-$3");
}

function parseAmount(value: string): number | null {
  const amount = Number(value.replace(/\D/g, ""));
  return Number.isFinite(amount) && amount > 0 ? amount : null;
}

function salaryText(form: JobPostingInput): string {
  const mode = form.salaryMode === "range" ? "RANGE" : form.salaryMode === "fixed" ? "FIXED" : "NEGOTIABLE";
  if (mode === "FIXED") return formatSalary(mode, parseAmount(form.fixedSalary), null, form.salaryPeriod);
  return formatSalary(mode, parseAmount(form.minimumSalary), parseAmount(form.maximumSalary), form.salaryPeriod);
}

function daysUntil(deadline: string): number | null {
  if (!deadline) return null;
  const target = Date.parse(`${deadline}T00:00:00Z`);
  const today = Date.parse(`${todayInJakarta()}T00:00:00Z`);
  if (Number.isNaN(target)) return null;
  return Math.round((target - today) / 86_400_000);
}

function formatDate(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function JobPreviewCard({ form, companyName }: { form: JobPostingInput; companyName: string }) {
  const location = [form.city, form.province].filter(Boolean).join(", ");
  const hasSalary = form.salaryMode === "range"
    ? Boolean(form.minimumSalary && form.maximumSalary)
    : form.salaryMode === "fixed"
      ? Boolean(form.fixedSalary)
      : true;
  const benefits = [...form.benefits, ...(form.extraBenefits.trim() ? [form.extraBenefits.trim()] : [])];

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card-float">
      <div className="flex items-center justify-between bg-[#142540] px-4 py-3 text-white"><span className="text-[10px] font-bold tracking-[0.12em]">PRATINJAU LOWONGAN</span><span className="rounded-full bg-white/10 px-2 py-1 text-[8px] font-semibold text-emerald-200">PORTAL POLIRAN</span></div>
      <div className="p-4">
        <p className="text-[14px] font-extrabold text-[#142540]">{form.title || "Belum diisi"}</p>
        <p className="mt-1 text-[10px] text-slate-500">{companyName}</p>
        <div className="mt-4 flex flex-wrap gap-2 text-[9px] text-slate-600">
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1"><BriefcaseBusiness className="h-3 w-3" /> {[form.employmentType ? shortEmploymentLabel(form.employmentType) : "Belum diisi", workSystemLabel(form.workSystem)].join(" · ")}</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1"><UsersRound className="h-3 w-3" /> {form.level || "Belum diisi"}</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1"><GraduationCap className="h-3 w-3" /> Min. {form.education || "Belum diisi"}</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1"><UsersRound className="h-3 w-3" /> {form.quota} orang dibutuhkan</span>
        </div>
        <p className="mt-3 flex items-start gap-1.5 text-[10px] text-slate-500"><MapPin className="mt-0.5 h-3 w-3 shrink-0" /> {location || "Belum diisi"}</p>
        <p className="mt-1.5 flex items-center gap-1.5 text-[10px] text-slate-500"><CalendarDays className="h-3 w-3 shrink-0" /> Batas lamaran: {form.deadline ? formatDate(form.deadline) : "Belum diisi"}</p>
        <div className="mt-4 rounded-xl bg-slate-50 p-3"><div className="flex items-center gap-1.5 text-[9px] font-semibold text-slate-500"><Wallet className="h-3 w-3" /> Gaji</div><p className={`mt-1 text-[15px] font-extrabold ${hasSalary ? "text-[#142540]" : "text-slate-400"}`}>{hasSalary ? salaryText(form) : "Belum diisi"}</p></div>
        <div className="mt-4"><p className="text-[10px] font-bold text-slate-700">Ringkasan Deskripsi</p><p className={`mt-1 line-clamp-4 text-[9px] leading-relaxed ${form.description.trim() ? "text-slate-500" : "text-slate-400"}`}>{form.description.trim() || "Belum diisi"}</p></div>
        <div className="mt-4"><p className="text-[10px] font-bold text-slate-700">Keahlian &amp; Skill Utama</p>{form.skills.length ? <div className="mt-2 flex flex-wrap gap-1.5">{form.skills.map((skill) => <span key={skill} className="rounded-md border border-slate-200 px-2 py-1 text-[8px] font-medium text-slate-600">{skill}</span>)}</div> : <p className="mt-2 text-[9px] text-slate-400">Belum diisi</p>}</div>
        <div className="mt-4 border-t border-slate-100 pt-3"><p className="text-[10px] font-bold text-slate-700">Benefit &amp; Fasilitas</p>{benefits.length ? <ul className="mt-2 space-y-1.5 text-[9px] text-slate-600">{benefits.map((benefit) => <li key={benefit} className="flex gap-1.5"><Check className="h-3 w-3 shrink-0 text-emerald-600" /> {benefit}</li>)}</ul> : <p className="mt-2 text-[9px] text-slate-400">Belum diisi</p>}</div>
        <p className="mt-4 rounded-xl bg-slate-50 py-2.5 text-center text-[10px] font-semibold text-slate-400">Tombol &ldquo;Lamar Sekarang&rdquo; tampil untuk pencari kerja</p>
      </div>
    </section>
  );
}

function subscribeDraft(callback: () => void) {
  window.addEventListener(DRAFT_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(DRAFT_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function readDraftSnapshot(): string | null {
  try {
    return window.sessionStorage.getItem(DRAFT_KEY);
  } catch {
    return null;
  }
}

export default function CreateJobPage() {
  const params = useParams();
  const editId = typeof params?.id === "string" ? params.id : null;
  const [step, setStep] = useState<Step>(1);
  const [form, setForm] = useState<JobPostingInput>(EMPTY_FORM);
  const [skillInput, setSkillInput] = useState("");
  const [company, setCompany] = useState<CompanyInfo | null>(null);
  const [companyLoading, setCompanyLoading] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [published, setPublished] = useState(false);
  const [draftId, setDraftId] = useState<string | null>(null);
  const [editLoading, setEditLoading] = useState(editId !== null);
  const [editError, setEditError] = useState<string | null>(null);

  const savedDraft = useSyncExternalStore(subscribeDraft, readDraftSnapshot, () => null);
  const showDraftBanner = !editId && !!savedDraft && savedDraft !== EMPTY_FORM_JSON && JSON.stringify(form) === EMPTY_FORM_JSON;

  useEffect(() => {
    fetch("/api/perusahaan/profil", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: Partial<CompanyInfo> | null) => {
        if (data?.companyName) {
          setCompany({
            companyName: data.companyName,
            picName: data.picName ?? "",
            picEmail: data.picEmail ?? null,
            picPhone: data.picPhone ?? null,
            isComplete: data.isComplete === true,
          });
        }
      })
      .catch(() => {})
      .finally(() => setCompanyLoading(false));
  }, []);

  useEffect(() => {
    if (!editId) return;
    let cancelled = false;
    fetch("/api/jobs?mine=1", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error(String(res.status));
        return res.json() as Promise<{ jobs?: Record<string, unknown>[] }>;
      })
      .then((data) => {
        if (cancelled) return;
        const job = data.jobs?.find((item) => item.id === editId);
        if (!job) {
          setEditError("Lowongan tidak ditemukan atau bukan milik perusahaan Anda.");
          return;
        }
        setForm(jobToForm(job));
      })
      .catch(() => {
        if (!cancelled) setEditError("Lowongan belum bisa dimuat. Muat ulang halaman untuk mencoba lagi.");
      })
      .finally(() => {
        if (!cancelled) setEditLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [editId]);

  const update = <K extends keyof JobPostingInput>(key: K, value: JobPostingInput[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const toggleInList = (key: "requiredDocuments" | "benefits", item: string, checked: boolean) => {
    setForm((current) => ({
      ...current,
      [key]: checked ? [...current[key], item] : current[key].filter((value) => value !== item),
    }));
  };

  const addSkill = () => {
    const skill = skillInput.trim();
    if (skill && !form.skills.some((item) => item.toLowerCase() === skill.toLowerCase())) {
      update("skills", [...form.skills, skill]);
    }
    setSkillInput("");
  };

  const updateStage = (index: number, key: "title" | "detail" | "days", value: string) => {
    setForm((current) => ({
      ...current,
      selectionStages: current.selectionStages.map((stage, stageIndex) =>
        stageIndex === index ? { ...stage, [key]: value } : stage,
      ),
    }));
  };

  // Only validates the steps before `nextStep`; later steps are not filled in yet.
  const goToStep = (nextStep: Step) => {
    if (nextStep > step) {
      const result = validateJobPosting(form);
      if (!result.ok && result.step < nextStep) {
        setStep(result.step);
        toast.error(result.error);
        return;
      }
    }
    setStep(nextStep);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const saveDraft = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const res = editId
        ? await fetch(`/api/jobs/${editId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...form, integrityAccepted: false, status: "DRAFT" }),
          })
        : await fetch("/api/jobs", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...form, integrityAccepted: false, status: "DRAFT", draftId }),
          });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        toast.error(data?.error ?? "Draf belum dapat disimpan.");
        return;
      }

      if (!editId) {
        const nextDraftId = typeof data?.job?.id === "string" ? data.job.id : draftId;
        setDraftId(nextDraftId);
        window.sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ ...form, integrityAccepted: false }));
        if (nextDraftId) window.sessionStorage.setItem(DRAFT_ID_KEY, nextDraftId);
        window.dispatchEvent(new Event(DRAFT_EVENT));
      }
      toast.success(editId ? "Perubahan draf tersimpan." : "Draf tersimpan.");
    } catch {
      toast.error("Koneksi bermasalah. Draf belum tersimpan.");
    } finally {
      setSubmitting(false);
    }
  };

  const loadDraft = () => {
    try {
      const parsed = JSON.parse(savedDraft ?? "") as Partial<JobPostingInput>;
      setForm({ ...EMPTY_FORM, ...parsed, integrityAccepted: false });
      setDraftId(window.sessionStorage.getItem(DRAFT_ID_KEY));
      toast.success("Draf dimuat.");
    } catch {
      toast.error("Draf tidak dapat dibaca.");
    }
  };

  const clearDraft = () => {
    try {
      window.sessionStorage.removeItem(DRAFT_KEY);
      window.sessionStorage.removeItem(DRAFT_ID_KEY);
      window.dispatchEvent(new Event(DRAFT_EVENT));
      setDraftId(null);
    } catch {}
  };

  const openPublishConfirmation = () => {
    const result = validateJobPosting(form);
    if (!result.ok) {
      setStep(result.step);
      toast.error(result.error);
      return;
    }
    setConfirmOpen(true);
  };

  const publish = async () => {
    setSubmitting(true);
    try {
      const res = editId
        ? await fetch(`/api/jobs/${editId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...form, status: "PUBLISHED" }),
          })
        : await fetch("/api/jobs", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...form, status: "PUBLISHED", draftId }),
          });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setConfirmOpen(false);
        if (data?.code === "COMPANY_PROFILE_INCOMPLETE") {
          toast.error("Isi lengkap profil perusahaan dahulu.");
          return;
        }
        if (data?.step) setStep(data.step);
        toast.error(data?.error ?? "Lowongan belum bisa disimpan.");
        return;
      }
      if (!editId) clearDraft();
      setConfirmOpen(false);
      setPublished(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      toast.error("Terjadi kesalahan jaringan. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  const companyName = company?.companyName ?? "Perusahaan Anda";
  const remainingDays = daysUntil(form.deadline);

  const stepFooter = (back: ReactNode, next: ReactNode, note?: string) => (
    <>
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-card-float sm:flex-row sm:items-center sm:justify-between sm:p-5">
        {back}
        <div className="flex flex-col gap-2 sm:flex-row">
          <button type="button" onClick={saveDraft} disabled={submitting} className={secondaryButtonClass}>Simpan Draf</button>
          {next}
        </div>
      </div>
      {note ? <p className="text-center text-[10px] text-slate-400 sm:text-right">{note}</p> : null}
    </>
  );

  if (editId && editLoading) {
    return (
      <div className="flex items-center justify-center py-16" aria-busy="true" aria-label="Memuat lowongan">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-amber-500 border-t-transparent" />
      </div>
    );
  }

  if (editId && editError) {
    return (
      <div className="py-6">
        <section className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-card-float sm:p-10">
          <h1 className="text-xl font-extrabold text-[#142540]">Lowongan tidak dapat dibuka</h1>
          <p className="mx-auto mt-2 max-w-md text-[12px] leading-relaxed text-slate-500">{editError}</p>
          <Link href="/dashboard/perusahaan/lowongan" className={`${primaryButtonClass} mt-6`}>
            Kembali ke Kelola Lowongan
          </Link>
        </section>
      </div>
    );
  }

  if (published) {
    return (
      <div className="py-6">
        <section className="mx-auto max-w-2xl rounded-2xl border border-emerald-100 bg-white p-7 text-center shadow-card-float sm:p-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600"><CheckCircle2 className="h-8 w-8" /></div>
          <h1 className="mt-4 text-xl font-extrabold text-[#142540]">{editId ? "Perubahan Disimpan" : "Lowongan Dipublikasikan"}</h1>
          <p className="mx-auto mt-2 max-w-md text-[12px] leading-relaxed text-slate-500">
            &ldquo;{form.title}&rdquo; sudah tersimpan dan tampil di halaman Lowongan Pekerjaan sampai {formatDate(form.deadline)}.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
            <Link href="/lowongan-pekerjaan" className={secondaryButtonClass}>Lihat di Lowongan Pekerjaan</Link>
            <Link href="/dashboard/perusahaan" className={primaryButtonClass}>Kembali ke Dashboard <ArrowRight className="h-4 w-4 text-[#fbbf24]" /></Link>
          </div>
        </section>
      </div>
    );
  }

  if (companyLoading) {
    return (
      <div className="flex min-h-[420px] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-amber-500 border-t-transparent" />
      </div>
    );
  }

  if (!company || !company.isComplete) {
    return (
      <div className="mx-auto max-w-3xl py-5">
        <section className="flex flex-col gap-4 rounded-2xl border border-amber-200 border-l-4 border-l-amber-400 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div>
              <h1 className="text-base font-extrabold text-[#142540]">Profil perusahaan belum lengkap</h1>
              <p className="mt-1 text-[12px] leading-5 text-slate-500">Lengkapi data wajib agar lowongan dapat dibuat dan tampil di portal Pelamar.</p>
            </div>
          </div>
          <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
            <Link href="/dashboard/perusahaan/profil" className={primaryButtonClass}>Lengkapi profil <ArrowRight className="h-4 w-4 text-[#fbbf24]" /></Link>
            <Link href="/dashboard/perusahaan/lowongan" className={secondaryButtonClass}>Kembali</Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="text-slate-800">
      <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-[24px] font-extrabold tracking-tight text-[#142540] sm:text-[28px]">{editId ? "Edit Lowongan" : "Buat Lowongan Baru"}</h1>
          <p className="mt-1 text-[12px] text-slate-500">{STEP_SUBTITLES[step]}</p>
        </div>
        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-[10px] font-semibold text-emerald-700">
          <span className="h-2 w-2 rounded-full bg-emerald-500" /> {step === 4 ? "Tahap akhir" : "Draf baru"}
        </div>
      </div>

      {showDraftBanner ? (
        <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between" role="status">
          <p className="text-[11px] text-amber-900">Ada draf lowongan yang tersimpan di browser ini.</p>
          <div className="flex gap-2">
            <button type="button" onClick={clearDraft} className={secondaryButtonClass}>Buang Draf</button>
            <button type="button" onClick={loadDraft} className={primaryButtonClass}>Muat Draf</button>
          </div>
        </div>
      ) : null}

      <Stepper step={step} />

      {step === 1 ? (
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card-float">
            <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-7">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700"><FileText className="h-4 w-4" /></div>
              <div><h2 className="text-[14px] font-bold text-[#142540]">Informasi Pokok &amp; Penempatan Kerja</h2><p className="text-[11px] text-slate-500">Bagian 1 dari 4 · Informasi posisi dan lokasi kerja</p></div>
            </div>
            <div className="space-y-7 px-5 py-6 sm:px-7">
              <div className="grid gap-5 md:grid-cols-2">
                <div className="md:col-span-2">
                  <label className={labelClass} htmlFor="position-title">Nama Posisi Pekerjaan <span className="text-rose-500">*</span></label>
                  <input id="position-title" value={form.title} onChange={(event) => update("title", event.target.value)} maxLength={120} placeholder="Contoh: Staff Administrasi & Operasional" className={fieldClass} />
                  <p className="mt-1.5 text-[10px] text-slate-400">Gunakan nama posisi yang jelas dan mudah dipahami pencari kerja.</p>
                </div>
                <SelectField id="job-category" label="Kategori Pekerjaan" icon={BriefcaseBusiness} required value={form.category} onChange={(value) => update("category", value)}>
                  <option value="" disabled>Pilih kategori pekerjaan</option>
                  {JOB_CATEGORIES.map((option) => <option key={option}>{option}</option>)}
                </SelectField>
                <SelectField id="job-subcategory" label="Subkategori Pekerjaan" icon={BriefcaseBusiness} value={form.subcategory} onChange={(value) => update("subcategory", value)}>
                  <option value="">Pilih subkategori</option>
                  {JOB_SUBCATEGORIES.map((option) => <option key={option}>{option}</option>)}
                </SelectField>
                <div>
                  <label className={labelClass} htmlFor="job-quota">Jumlah Tenaga Kerja Dibutuhkan <span className="text-rose-500">*</span></label>
                  <div className="flex h-12 items-center rounded-xl border border-slate-200 bg-slate-50">
                    <button type="button" aria-label="Kurangi jumlah" onClick={() => update("quota", Math.max(1, form.quota - 1))} className="flex h-full w-12 items-center justify-center text-slate-500 hover:text-[#142540]"><Minus className="h-4 w-4" /></button>
                    <span id="job-quota" className="flex-1 text-center text-[13px] font-bold">{form.quota} orang</span>
                    <button type="button" aria-label="Tambah jumlah" onClick={() => update("quota", Math.min(1000, form.quota + 1))} className="flex h-full w-12 items-center justify-center text-slate-500 hover:text-[#142540]"><Plus className="h-4 w-4" /></button>
                  </div>
                </div>
                <SelectField id="employment-type" label="Jenis Kontrak Pekerjaan" icon={FileText} required value={form.employmentType} onChange={(value) => update("employmentType", value)}>
                  <option value="" disabled>Pilih jenis kontrak</option>
                  {EMPLOYMENT_TYPES.map((option) => <option key={option}>{option}</option>)}
                </SelectField>
                <SelectField id="experience-level" label="Level Posisi" icon={UsersRound} value={form.level} onChange={(value) => update("level", value)}>
                  <option value="">Pilih level posisi</option>
                  {JOB_LEVELS.map((option) => <option key={option}>{option}</option>)}
                </SelectField>
                <fieldset>
                  <legend className={labelClass}>Sistem Kerja <span className="text-rose-500">*</span></legend>
                  <div className="grid h-12 grid-cols-3 gap-2">
                    {WORK_SYSTEMS.map((system) => (
                      <button key={system.id} type="button" aria-pressed={form.workSystem === system.id} onClick={() => update("workSystem", system.id)} className={`rounded-xl border px-2 text-[11px] font-semibold transition ${form.workSystem === system.id ? "border-[#142540] bg-[#142540] text-white" : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300"}`}>
                        {form.workSystem === system.id ? <CheckCircle2 className="mr-1 inline h-3.5 w-3.5 text-[#fbbf24]" /> : null}{system.label}
                      </button>
                    ))}
                  </div>
                </fieldset>
              </div>

              <div className="border-t border-slate-100 pt-6">
                <div className="mb-4 flex items-center gap-2"><MapPin className="h-4 w-4 text-amber-600" /><div><h3 className="text-[13px] font-bold text-[#142540]">Penempatan Lokasi Kerja</h3><p className="text-[10px] text-slate-500">Tentukan lokasi utama untuk posisi ini.</p></div></div>
                <div className="grid gap-5 md:grid-cols-2">
                  <SelectField id="job-province" label="Provinsi Penempatan" required value={form.province} onChange={(value) => update("province", value)}>
                    <option value="" disabled>Pilih provinsi</option>
                    {JOB_PROVINCES.map((option) => <option key={option}>{option}</option>)}
                  </SelectField>
                  <SelectField id="job-city" label="Kabupaten / Kota" required value={form.city} onChange={(value) => update("city", value)}>
                    <option value="" disabled>Pilih kabupaten / kota</option>
                    {JOB_CITIES.map((option) => <option key={option}>{option}</option>)}
                  </SelectField>
                  <div className="md:col-span-2">
                    <label className={labelClass} htmlFor="job-address">Alamat Lengkap Kantor / Lokasi Kerja {form.workSystem === "WFO" ? <span className="text-rose-500">*</span> : null}</label>
                    <textarea id="job-address" rows={3} value={form.address} onChange={(event) => update("address", event.target.value)} maxLength={500} placeholder="Masukkan alamat kantor atau lokasi kerja" className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-[13px] text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#fbbf24] focus:bg-white focus:ring-2 focus:ring-[#fbbf24]/25" />
                    <p className="mt-1.5 text-[10px] text-slate-400">Wajib diisi untuk sistem kerja WFO.</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
              <Link href="/dashboard/perusahaan" className="inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-[11px] font-semibold text-slate-500 hover:bg-white hover:text-[#142540]"><ArrowLeft className="h-4 w-4" /> Kembali ke dashboard</Link>
              <div className="flex flex-col gap-2 sm:flex-row">
                <button type="button" onClick={saveDraft} disabled={submitting} className={secondaryButtonClass}>Simpan Draf</button>
                <button type="button" onClick={() => goToStep(2)} className={primaryButtonClass}>Lanjut ke Tahap 2 <ArrowRight className="h-4 w-4 text-[#fbbf24]" /></button>
              </div>
            </div>
          </section>

          <aside className="space-y-4">
            <JobPreviewCard form={form} companyName={companyName} />
            <section className="rounded-2xl border border-amber-100 bg-amber-50/70 p-5">
              <div className="flex items-start gap-3"><div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700"><CircleHelp className="h-4 w-4" /></div><div><h2 className="text-[12px] font-bold text-amber-950">Tips membuat lowongan</h2><p className="mt-1 text-[10px] leading-relaxed text-amber-900/70">Gunakan nama posisi dan lokasi yang spesifik agar pencari kerja lebih mudah menemukan lowongan Anda.</p></div></div>
            </section>
          </aside>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
          <div className="space-y-5">
            <section className={cardClass}>
              <div className="mb-5 flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700"><FileText className="h-4 w-4" /></div><div><h2 className="text-[14px] font-bold text-[#142540]">Deskripsi Posisi &amp; Gambaran Pekerjaan <span className="text-rose-500">*</span></h2><p className="text-[11px] text-slate-500">Jelaskan peran dan tujuan posisi yang ditawarkan.</p></div></div>
              <p className="mb-3 text-[11px] leading-relaxed text-slate-500">Jelaskan gambaran umum posisi ini, tujuan pekerjaan, lingkungan kerja, atau informasi lain yang membantu kandidat memahami peran yang ditawarkan.</p>
              <textarea id="job-description-input" value={form.description} onChange={(event) => update("description", event.target.value)} maxLength={DESCRIPTION_MAX} rows={7} placeholder="Tuliskan deskripsi lengkap posisi kerja..." aria-describedby="description-count" className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-[12px] leading-6 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#fbbf24] focus:bg-white focus:ring-2 focus:ring-[#fbbf24]/25" />
              <div className="mt-2 flex flex-col justify-between gap-1 px-1 text-[10px] sm:flex-row sm:items-center">
                <span className={form.description.trim().length >= DESCRIPTION_MIN ? "font-semibold text-emerald-700" : "text-slate-400"}>
                  {form.description.trim().length >= DESCRIPTION_MIN ? "Deskripsi memenuhi panjang minimal." : `Tambahkan ${DESCRIPTION_MIN - form.description.trim().length} karakter agar mencapai minimal ${DESCRIPTION_MIN} karakter.`}
                </span>
                <span id="description-count" className="text-slate-500"><strong className="text-[#142540]">{form.description.length}</strong> / {DESCRIPTION_MAX} karakter</span>
              </div>
            </section>

            <section className={cardClass}>
              <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="text-[14px] font-bold text-[#142540]">Tanggung Jawab Utama <span className="text-rose-500">*</span></h2><p className="mt-1 text-[11px] leading-relaxed text-slate-500">Masukkan butir-butir tanggung jawab utama secara terstruktur. Kandidat lebih mudah memahami poin-poin yang ringkas dan terfokus.</p></div><span className="w-fit rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-500">{form.responsibilities.length} butir</span></div>
              <div className="space-y-2.5" aria-label="Daftar tanggung jawab">
                {form.responsibilities.map((responsibility, index) => (
                  <div key={`responsibility-${index}`} className="flex items-start gap-2 rounded-xl border border-slate-100 bg-slate-50 p-2.5 transition focus-within:border-amber-200 focus-within:bg-white">
                    <span className="mt-2 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#142540] text-[10px] font-bold text-white">{index + 1}</span>
                    <input value={responsibility} onChange={(event) => update("responsibilities", form.responsibilities.map((item, itemIndex) => (itemIndex === index ? event.target.value : item)))} maxLength={300} aria-label={`Tanggung jawab ${index + 1}`} placeholder="Tuliskan tanggung jawab pekerjaan..." className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-[11px] leading-relaxed text-slate-700 outline-none focus:border-[#fbbf24] focus:ring-2 focus:ring-[#fbbf24]/20" />
                    <button type="button" onClick={() => update("responsibilities", form.responsibilities.length > 1 ? form.responsibilities.filter((_, itemIndex) => itemIndex !== index) : form.responsibilities)} disabled={form.responsibilities.length <= 1} aria-label={`Hapus tanggung jawab ${index + 1}`} className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-30"><Trash2 className="h-4 w-4" /></button>
                  </div>
                ))}
              </div>
              <button type="button" onClick={() => update("responsibilities", [...form.responsibilities, ""])} disabled={form.responsibilities.length >= 20} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 py-3 text-[11px] font-bold text-[#142540] transition hover:border-amber-300 hover:bg-amber-50 disabled:opacity-50"><Plus className="h-4 w-4" /> Tambah Butir Tanggung Jawab</button>
            </section>

            <section className="flex gap-3 rounded-2xl border border-amber-100 bg-amber-50/70 p-4"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700"><Lightbulb className="h-4 w-4" /></div><div><p className="text-[11px] font-bold text-amber-950">Tips menulis deskripsi yang jelas</p><p className="mt-1 text-[10px] leading-relaxed text-amber-900/75">Gunakan kalimat yang spesifik dan ringkas. Mulai setiap tanggung jawab dengan kata kerja agar kandidat memahami pekerjaan sehari-hari.</p></div></section>

            {stepFooter(
              <button type="button" onClick={() => goToStep(1)} className={backButtonClass}><ArrowLeft className="h-4 w-4" /> Kembali ke Tahap 1</button>,
              <button type="button" onClick={() => goToStep(3)} className={primaryButtonClass}>Lanjut ke Tahap 3 <ArrowRight className="h-4 w-4 text-[#fbbf24]" /></button>,
              "Langkah 2 dari 4 · Lowongan baru tersimpan ke server saat dipublikasikan.",
            )}
          </div>

          <aside className="space-y-4">
            <JobPreviewCard form={form} companyName={companyName} />
          </aside>
        </div>
      ) : null}

      {step === 3 ? (
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
          <div className="space-y-5">
            <section className={cardClass}>
              <div className="mb-5 flex items-start gap-3"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700"><BadgeCheck className="h-4 w-4" /></div><div><h2 className="text-[14px] font-bold text-[#142540]">A. Kualifikasi Kandidat</h2><p className="mt-1 text-[11px] text-slate-500">Tentukan standar edukasi, pengalaman, serta kapabilitas teknis yang relevan.</p></div><span className="ml-auto hidden rounded-full bg-rose-50 px-2.5 py-1 text-[9px] font-bold text-rose-600 sm:inline-flex">Wajib diisi</span></div>
              <div className="grid gap-4 sm:grid-cols-2">
                <SelectField id="education" label="Pendidikan Minimum" required small value={form.education} onChange={(value) => update("education", value)}>
                  <option value="" disabled>Pilih pendidikan minimum</option>
                  {EDUCATION_LEVELS.map((option) => <option key={option}>{option}</option>)}
                </SelectField>
                <div>
                  <label htmlFor="study-field" className={smallLabelClass}>Jurusan / Bidang Studi <span className="font-normal text-slate-400">(Opsional)</span></label>
                  <input id="study-field" value={form.studyField} onChange={(event) => update("studyField", event.target.value)} maxLength={200} placeholder="Contoh: Akuntansi, Desain Grafis, Manajemen" className={inputClass} />
                </div>
                <SelectField id="experience" label="Pengalaman Kerja" required small value={form.experience} onChange={(value) => update("experience", value)}>
                  <option value="" disabled>Pilih pengalaman kerja</option>
                  {EXPERIENCE_LEVELS.map((option) => <option key={option}>{option}</option>)}
                </SelectField>
                <fieldset>
                  <legend className={smallLabelClass}>Dokumen yang Dibutuhkan dari Pelamar <span className="text-rose-500">*</span></legend>
                  <div className="grid grid-cols-2 gap-2">
                    {REQUIRED_DOCUMENTS.map((document) => <CheckOption key={document} label={document} checked={form.requiredDocuments.includes(document)} onChange={(checked) => toggleInList("requiredDocuments", document, checked)} />)}
                  </div>
                </fieldset>
              </div>
              <div className="mt-5 flex gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-3.5"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" /><div><p className="text-[10px] font-bold text-blue-950">Kebijakan Perlindungan Dokumen Warga POLIRAN</p><p className="mt-1 text-[10px] leading-relaxed text-blue-900/75">Jangan meminta berkas sensitif di tahap awal seperti PIN atau buku tabungan, Kartu Keluarga asli, maupun foto KTP tanpa watermark. Dilarang meminta pungutan biaya tes atau administrasi.</p></div></div>
              <div className="mt-5">
                <p className={smallLabelClass}>Keahlian Teknis &amp; Soft Skills</p>
                <div className="flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
                  {form.skills.map((skill) => (
                    <span key={skill} className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1.5 text-[10px] font-semibold text-slate-700">
                      {skill}
                      <button type="button" onClick={() => update("skills", form.skills.filter((item) => item !== skill))} aria-label={`Hapus keahlian ${skill}`} className="rounded-full text-slate-400 hover:text-rose-600"><X className="h-3.5 w-3.5" /></button>
                    </span>
                  ))}
                  <div className="flex min-w-[220px] flex-1">
                    <input value={skillInput} onChange={(event) => setSkillInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addSkill(); } }} maxLength={50} placeholder="Tambah keahlian, lalu tekan Enter..." aria-label="Tambah keahlian" className="min-w-0 flex-1 bg-transparent px-2 py-1 text-[10px] outline-none placeholder:text-slate-400" />
                    <button type="button" onClick={addSkill} aria-label="Tambahkan keahlian" className="rounded-lg p-1.5 text-[#142540] hover:bg-white"><Plus className="h-4 w-4" /></button>
                  </div>
                </div>
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="mandatory-requirements" className={smallLabelClass}>Persyaratan Wajib <span className="text-rose-500">*</span></label>
                  <textarea id="mandatory-requirements" rows={3} value={form.requirements} onChange={(event) => update("requirements", event.target.value)} maxLength={2000} placeholder="Sebutkan kriteria fundamental yang wajib dimiliki kandidat..." className={textareaClass} />
                  <p className="mt-1 text-[10px] text-slate-400">Tulis satu persyaratan per baris.</p>
                </div>
                <div>
                  <label htmlFor="optional-requirements" className={smallLabelClass}>Persyaratan Tambahan / Nilai Plus <span className="font-normal text-slate-400">(Opsional)</span></label>
                  <textarea id="optional-requirements" rows={3} value={form.preferredQualifications} onChange={(event) => update("preferredQualifications", event.target.value)} maxLength={2000} placeholder="Contoh: Sertifikasi tertentu, pengalaman dengan tool spesifik..." className={textareaClass} />
                </div>
              </div>
            </section>

            <section className={cardClass}>
              <div className="mb-5 flex items-start gap-3"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"><Wallet className="h-4 w-4" /></div><div><h2 className="text-[14px] font-bold text-[#142540]">B. Gaji &amp; Kompensasi Finansial</h2><p className="mt-1 text-[11px] leading-relaxed text-slate-500">Pilih cara informasi gaji ditampilkan pada lowongan.</p></div></div>
              <fieldset>
                <legend className="sr-only">Pilih tampilan gaji</legend>
                <div className="grid gap-3 md:grid-cols-3">
                  {([
                    { value: "range", title: "Tampilkan Rentang Gaji", note: "Minimum dan maksimum" },
                    { value: "fixed", title: "Gaji Tetap", note: "Hanya 1 nominal gaji" },
                    { value: "negotiable", title: "Rahasiakan Gaji / Bisa Dibicarakan", note: "Gaji dapat dinegosiasikan" },
                  ] as const).map((option) => (
                    <label key={option.value} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition ${form.salaryMode === option.value ? "border-[#142540] bg-[#142540]/[0.035] ring-1 ring-[#142540]/10" : "border-slate-200 bg-white hover:border-slate-300"}`}>
                      <input type="radio" name="salary-mode" value={option.value} checked={form.salaryMode === option.value} onChange={() => update("salaryMode", option.value)} className="mt-0.5 h-4 w-4 accent-[#142540]" />
                      <span><span className="block text-[11px] font-bold text-[#142540]">{option.title}</span><span className="mt-1 block text-[10px] leading-relaxed text-slate-500">{option.note}</span></span>
                    </label>
                  ))}
                </div>
              </fieldset>

              {form.salaryMode === "range" ? (
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div><label htmlFor="salary-minimum" className={smallLabelClass}>Gaji Minimum <span className="text-rose-500">*</span></label><RupiahInput id="salary-minimum" value={form.minimumSalary} onChange={(value) => update("minimumSalary", value)} /></div>
                  <div><label htmlFor="salary-maximum" className={smallLabelClass}>Gaji Maksimum <span className="text-rose-500">*</span></label><RupiahInput id="salary-maximum" value={form.maximumSalary} onChange={(value) => update("maximumSalary", value)} /></div>
                  <div className="sm:col-span-2">
                    <SelectField id="salary-period" label="Periode Pembayaran" required small value={form.salaryPeriod} onChange={(value) => update("salaryPeriod", value)}>
                      {SALARY_PERIODS.map((option) => <option key={option}>{option}</option>)}
                    </SelectField>
                  </div>
                </div>
              ) : null}
              {form.salaryMode === "fixed" ? (
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div><label htmlFor="fixed-salary" className={smallLabelClass}>Nominal Gaji Tetap <span className="text-rose-500">*</span></label><RupiahInput id="fixed-salary" value={form.fixedSalary} onChange={(value) => update("fixedSalary", value)} /></div>
                  <SelectField id="fixed-salary-period" label="Periode Pembayaran" required small value={form.salaryPeriod} onChange={(value) => update("salaryPeriod", value)}>
                    {SALARY_PERIODS.map((option) => <option key={option}>{option}</option>)}
                  </SelectField>
                </div>
              ) : null}
              {form.salaryMode === "negotiable" ? (
                <div className="mt-5 flex gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-4"><CircleHelp className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" /><div><p className="text-[11px] font-bold text-blue-950">Gaji tidak ditampilkan secara publik</p><p className="mt-1 text-[10px] leading-relaxed text-blue-900/75">Kandidat akan melihat keterangan &ldquo;Gaji dapat dibicarakan&rdquo;. Anda dapat membicarakan kompensasi secara langsung dengan kandidat.</p></div></div>
              ) : null}
            </section>

            <section className={cardClass}>
              <div className="mb-5 flex items-start gap-3"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700"><Gift className="h-4 w-4" /></div><div><h2 className="text-[14px] font-bold text-[#142540]">C. Benefit &amp; Fasilitas Kerja</h2><p className="mt-1 text-[11px] text-slate-500">Tandai fasilitas yang diberikan kepada karyawan.</p></div></div>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Benefit dan fasilitas kerja">
                {JOB_BENEFITS.map((benefit) => {
                  const selected = form.benefits.includes(benefit);
                  return <BenefitChip key={benefit} label={benefit} selected={selected} onToggle={() => toggleInList("benefits", benefit, !selected)} />;
                })}
              </div>
              <div className="mt-4">
                <label htmlFor="extra-benefits" className={smallLabelClass}>Fasilitas Kerja Tambahan <span className="font-normal text-slate-400">(Opsional)</span></label>
                <input id="extra-benefits" value={form.extraBenefits} onChange={(event) => update("extraBenefits", event.target.value)} maxLength={300} placeholder="Contoh: Shuttle bus, ruang olahraga, opsi remote" className={inputClass} />
              </div>
            </section>

            {stepFooter(
              <button type="button" onClick={() => goToStep(2)} className={backButtonClass}><ArrowLeft className="h-4 w-4" /> Kembali ke Tahap 2</button>,
              <button type="button" onClick={() => goToStep(4)} className={primaryButtonClass}>Lanjut ke Tahap 4 <ArrowRight className="h-4 w-4 text-[#fbbf24]" /></button>,
              "Langkah 3 dari 4 · Lowongan baru tersimpan ke server saat dipublikasikan.",
            )}
          </div>

          <aside className="space-y-4 xl:sticky xl:top-24">
            <JobPreviewCard form={form} companyName={companyName} />
            <section className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-5"><div className="flex items-start gap-3"><div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700"><FileCheck2 className="h-4 w-4" /></div><div><h2 className="text-[12px] font-bold text-emerald-950">Standar POLIRAN</h2><p className="mt-1 text-[10px] leading-relaxed text-emerald-900/70">Informasi gaji dan persyaratan disampaikan dengan transparan. Jangan mencantumkan biaya rekrutmen kepada pelamar.</p></div></div></section>
          </aside>
        </div>
      ) : null}

      {step === 4 ? (
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-5">
            <section className={cardClass}>
              <div className="mb-5 flex items-start gap-3"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700"><CalendarDays className="h-4 w-4" /></div><div><h2 className="text-[14px] font-bold text-[#142540]">Waktu &amp; Alur Rekrutmen</h2><p className="mt-1 text-[11px] text-slate-500">Tentukan masa penerimaan dan tahapan seleksi kandidat.</p></div></div>
              <label htmlFor="application-deadline" className={smallLabelClass}>Batas Waktu Penerimaan Lamaran <span className="text-rose-500">*</span></label>
              <div className="relative max-w-sm"><input id="application-deadline" type="date" value={form.deadline} min={todayInJakarta()} onChange={(event) => update("deadline", event.target.value)} className={inputClass} /></div>
              <p className="mt-2 flex items-center gap-1.5 text-[10px] text-slate-500">
                <Clock3 className="h-3.5 w-3.5" />
                {remainingDays === null
                  ? "Lowongan ditutup otomatis setelah tanggal ini."
                  : remainingDays < 0
                    ? "Tanggal sudah lewat. Pilih hari ini atau setelahnya."
                    : `Lowongan aktif ${remainingDays === 0 ? "sampai akhir hari ini" : `selama ${remainingDays} hari lagi`}. Setelah tanggal tersebut, pendaftaran ditutup otomatis.`}
              </p>

              <div className="mt-6">
                <h3 className="text-[12px] font-bold text-[#142540]">Tahapan Seleksi Pelamar <span className="text-rose-500">*</span></h3>
                <p className="mt-1 text-[10px] text-slate-500">Urutkan tahapan seleksi. Perkiraan hari dihitung sejak lamaran masuk (H+).</p>
                <div className="mt-4 space-y-3">
                  {form.selectionStages.map((stage, index) => (
                    <div key={`stage-${index}`} className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3">
                      <span className={`mt-1.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${index === 0 ? "bg-[#142540] text-[#fbbf24]" : "bg-white text-slate-500 ring-1 ring-slate-200"}`}>{index + 1}</span>
                      <div className="grid min-w-0 flex-1 gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_90px]">
                        <input value={stage.title} onChange={(event) => updateStage(index, "title", event.target.value)} maxLength={100} placeholder="Nama tahapan" aria-label={`Nama tahapan ${index + 1}`} className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-[11px] font-semibold text-slate-800 outline-none focus:border-[#fbbf24]" />
                        <input value={stage.detail} onChange={(event) => updateStage(index, "detail", event.target.value)} maxLength={200} placeholder="Keterangan (opsional)" aria-label={`Keterangan tahapan ${index + 1}`} className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-[11px] text-slate-600 outline-none focus:border-[#fbbf24]" />
                        <div className="flex h-10 items-center rounded-lg border border-slate-200 bg-white focus-within:border-[#fbbf24]">
                          <span className="pl-2.5 text-[10px] font-bold text-slate-400">H+</span>
                          <input type="number" min="0" max="365" value={stage.days} onChange={(event) => updateStage(index, "days", event.target.value)} aria-label={`Perkiraan hari tahapan ${index + 1}`} className="h-full w-full min-w-0 bg-transparent px-1.5 text-[11px] outline-none" />
                        </div>
                      </div>
                      <button type="button" onClick={() => update("selectionStages", form.selectionStages.filter((_, stageIndex) => stageIndex !== index))} disabled={form.selectionStages.length <= 1} aria-label={`Hapus tahapan ${index + 1}`} className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-30"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  ))}
                </div>
                <button type="button" onClick={() => update("selectionStages", [...form.selectionStages, { title: "", detail: "", days: "" }])} disabled={form.selectionStages.length >= 10} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 py-3 text-[11px] font-bold text-[#142540] transition hover:border-amber-300 hover:bg-amber-50 disabled:opacity-50"><Plus className="h-4 w-4" /> Tambah Tahapan Seleksi</button>
              </div>
            </section>

            <section className={cardClass}>
              <div className="mb-4 flex items-start gap-3"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"><ShieldCheck className="h-4 w-4" /></div><div><h2 className="text-[14px] font-bold text-[#142540]">Data Perusahaan &amp; Pakta Kepatuhan</h2><p className="mt-1 text-[10px] text-slate-500">Data dari akun perusahaan yang sedang masuk.</p></div></div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-slate-50 p-3"><p className="text-[9px] font-semibold uppercase tracking-wide text-slate-400">Nama Perusahaan</p><p className="mt-1 text-[11px] font-bold text-slate-700">{companyName}</p></div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-[9px] font-semibold uppercase tracking-wide text-slate-400">Penanggung Jawab (PIC Rekrutmen)</p>
                  <p className="mt-1 text-[11px] font-bold text-slate-700">{company?.picName || "-"}</p>
                  {company?.picEmail ? <p className="mt-1.5 flex min-w-0 items-center gap-1.5 text-[10px] text-slate-500"><Mail className="h-3 w-3 shrink-0" /> <span className="truncate">{company.picEmail}</span></p> : null}
                  {company?.picPhone ? <p className="mt-1 flex items-center gap-1.5 text-[10px] text-slate-500"><Phone className="h-3 w-3 shrink-0" /> {formatPhone(company.picPhone)}</p> : null}
                </div>
              </div>
              <p className="mt-2 text-[10px] text-slate-400">Email dan nomor PIC tidak ditampilkan di lowongan publik.</p>
              <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50/60 p-4">
                <input id="integrity" type="checkbox" checked={form.integrityAccepted} onChange={(event) => update("integrityAccepted", event.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-emerald-700" />
                <span><span className="block text-[11px] font-bold text-emerald-950">Pakta Integritas Rekrutmen Bebas Pungutan &amp; Upah Layak</span><span className="mt-1 block text-[10px] leading-relaxed text-emerald-900/75">Perusahaan menyatakan informasi lowongan benar dan tidak memungut biaya formulir, seragam, pelatihan, atau penempatan dari pelamar.</span></span>
              </label>
            </section>

            {stepFooter(
              <button type="button" onClick={() => goToStep(3)} className={backButtonClass}><ArrowLeft className="h-4 w-4" /> Kembali ke Tahap 3</button>,
              <button type="button" onClick={openPublishConfirmation} className={primaryButtonClass}>{editId ? "Simpan Perubahan" : "Publikasikan Lowongan"} <Send className="h-4 w-4 text-[#fbbf24]" /></button>,
            )}
          </div>

          <aside className="space-y-4 xl:sticky xl:top-24">
            <JobPreviewCard form={form} companyName={companyName} />
            <section className="rounded-2xl border border-amber-100 bg-amber-50/70 p-4"><p className="text-[10px] font-bold text-amber-950">Sebelum dipublikasikan</p><p className="mt-1 text-[9px] leading-relaxed text-amber-900/70">Periksa kembali tanggal, tahapan seleksi, dan skema gaji yang akan dilihat kandidat.</p></section>
          </aside>
        </div>
      ) : null}

      {confirmOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b1728]/55 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !submitting) setConfirmOpen(false); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="publish-title" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700"><Send className="h-5 w-5" /></div>
              <button type="button" onClick={() => setConfirmOpen(false)} disabled={submitting} aria-label="Tutup dialog" className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"><X className="h-4 w-4" /></button>
            </div>
            <h2 id="publish-title" className="mt-4 text-[16px] font-extrabold text-[#142540]">{editId ? "Simpan Perubahan?" : "Publikasikan Lowongan?"}</h2>
            <p className="mt-2 text-[11px] leading-relaxed text-slate-500">Lowongan &ldquo;{form.title}&rdquo; di {companyName} akan langsung tampil di halaman Lowongan Pekerjaan.</p>
            <div className="mt-4 space-y-2 rounded-xl bg-slate-50 p-3 text-[10px] text-slate-600">
              <p className="flex justify-between gap-4"><span>Batas pendaftaran</span><strong className="text-slate-800">{form.deadline ? formatDate(form.deadline) : "Belum ditentukan"}</strong></p>
              <p className="flex justify-between gap-4"><span>Skema gaji</span><strong className="text-right text-slate-800">{salaryText(form)}</strong></p>
              <p className="flex justify-between gap-4"><span>Pakta integritas</span><strong className="text-emerald-700">Disetujui</strong></p>
            </div>
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button type="button" onClick={() => setConfirmOpen(false)} disabled={submitting} className="rounded-xl border border-slate-200 px-4 py-2.5 text-[10px] font-semibold text-slate-600 hover:bg-slate-50">Batal &amp; Cek Kembali</button>
              <button type="button" onClick={publish} disabled={submitting} className={primaryButtonClass}>{submitting ? "Menyimpan..." : editId ? "Ya, Simpan" : "Ya, Publikasikan"} <Send className="h-3.5 w-3.5 text-[#fbbf24]" /></button>
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}
