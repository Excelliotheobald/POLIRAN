"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import JobCreationStepper from "@/components/JobCreationStepper";
import { saveJobDraft, JOB_DRAFT_KEY } from "@/lib/job-draft";
import {
  DESCRIPTION_MAX,
  DESCRIPTION_MIN,
  EMPLOYMENT_TYPES,
  JOB_BENEFITS,
  JOB_CATEGORIES,
  JOB_CITIES,
  JOB_LEVELS,
  JOB_PROVINCES,
  JOB_SUBCATEGORIES,
  SALARY_PERIODS,
  WORK_SYSTEMS,
  todayInJakarta,
  validateJobPosting,
  type JobPostingInput,
} from "@/lib/job-options";
import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  FileText,
  MapPin,
  Minus,
  Plus,
  UsersRound,
} from "lucide-react";


const fieldClass =
  "h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-[13px] text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#fbbf24] focus:bg-white focus:ring-2 focus:ring-[#fbbf24]/25";
const labelClass = "mb-2 block text-[12px] font-semibold text-slate-700";

function SelectField({
  id,
  label,
  icon: Icon,
  children,
  required = false,
  value,
  onChange,
}: {
  id: string;
  label: string;
  icon?: typeof BriefcaseBusiness;
  children: ReactNode;
  required?: boolean;
  value?: string;
  onChange?: (value: string) => void;
}) {
  return (
    <div>
      <label className={labelClass} htmlFor={id}>
        {label} {required ? <span className="text-rose-500">*</span> : null}
      </label>
      <div className="relative">
        {Icon ? <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /> : null}
        <select id={id} className={`${fieldClass} appearance-none ${Icon ? "pl-10" : "pr-10"}`} value={value} onChange={(event) => onChange?.(event.target.value)} defaultValue={value === undefined ? "" : undefined}>
          {children}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      </div>
    </div>
  );
}

export default function CreateJobPage() {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const router = useRouter();
  const [quota, setQuota] = useState(1);
  const [workSystem, setWorkSystem] = useState("WFO");
  const [jobTitle, setJobTitle] = useState("");
  const [category, setCategory] = useState("");
  const [subcategory, setSubcategory] = useState("");
  const [level, setLevel] = useState("");
  const [employmentType, setEmploymentType] = useState("");
  const [province, setProvince] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");
  const [responsibilities, setResponsibilities] = useState<string[]>([""]);
  const [salaryMode, setSalaryMode] = useState<"range" | "fixed" | "negotiable">("range");
  const [minimumSalary, setMinimumSalary] = useState("");
  const [maximumSalary, setMaximumSalary] = useState("");
  const [fixedSalary, setFixedSalary] = useState("");
  const [salaryPeriod, setSalaryPeriod] = useState("Per Bulan");
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState("");
  const [selectedBenefits, setSelectedBenefits] = useState<string[]>([]);
  const [deadline, setDeadline] = useState("");
  const [integrityAccepted, setIntegrityAccepted] = useState(false);
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const formInput = (): JobPostingInput => ({
    title: jobTitle,
    category,
    subcategory,
    quota,
    employmentType,
    level,
    workSystem,
    province,
    city,
    address,
    description,
    responsibilities,
    skills,
    benefits: selectedBenefits,
    salaryMode,
    minimumSalary,
    maximumSalary,
    fixedSalary,
    salaryPeriod,
    deadline,
    integrityAccepted,
  });

  // Validates only the steps before `nextStep`; later steps are not filled in yet.
  const goToStep = (nextStep: 1 | 2 | 3 | 4) => {
    if (nextStep > step) {
      const result = validateJobPosting(formInput());
      if (!result.ok && result.step < nextStep) {
        setStep(result.step);
        toast.error(result.error);
        return;
      }
    }
    setStep(nextStep);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const addSkill = () => {
    const value = skillInput.trim();
    if (!value) return;
    if (!skills.includes(value)) setSkills((items) => [...items, value]);
    setSkillInput("");
  };

  const submitJob = async () => {
    const result = validateJobPosting(formInput());
    if (!result.ok) {
      setStep(result.step);
      toast.error(result.error);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/lowongan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formInput()),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        if (data?.step) setStep(data.step);
        toast.error(data?.error ?? "Lowongan belum bisa disimpan.");
        if (res.status === 401) router.push("/login/perusahaan");
        return;
      }
      try {
        window.sessionStorage.removeItem(JOB_DRAFT_KEY);
      } catch {}
      toast.success("Lowongan dipublikasikan dan sudah tampil di halaman Lowongan Pekerjaan.");
      router.push("/dashboard/perusahaan");
    } catch {
      toast.error("Terjadi kesalahan jaringan. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  const showFrontendNotice = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 3500);
  };

  return (
    <div className="min-h-screen bg-[#f5f7fa] text-slate-800">
        <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
          <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="mb-2 hidden items-center gap-2 text-[11px] text-slate-400 sm:flex"><Link href="/dashboard" className="hover:text-[#142540]">Dashboard</Link><span>/</span><span>Manajemen Lowongan</span><span>/</span><span className="font-semibold text-[#142540]">Buat Lowongan</span></div>
              <h1 className="text-[24px] font-extrabold tracking-tight text-[#142540] sm:text-[28px]">Buat Lowongan Pekerjaan</h1>
              <p className="mt-1 text-[12px] text-slate-500">Lengkapi informasi dasar untuk mulai mencari kandidat yang tepat.</p>
            </div>
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-[10px] font-semibold text-emerald-700"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Draf baru</div>
          </div>

          <JobCreationStepper activeStep={step} />

          <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
            {step === 1 ? (
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card-float">
              <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-7">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700"><FileText className="h-4 w-4" /></div>
                <div><h2 className="text-[14px] font-bold text-[#142540]">Informasi Pokok &amp; Penempatan Kerja</h2><p className="text-[11px] text-slate-500">Bagian 1 dari 3 · Informasi posisi dan lokasi kerja</p></div>
              </div>
              <div className="space-y-7 px-5 py-6 sm:px-7">
                <div className="grid gap-5 md:grid-cols-2">
                  <div className="md:col-span-2"><label className={labelClass} htmlFor="position-title">Nama Posisi Pekerjaan <span className="text-rose-500">*</span></label><input id="position-title" value={jobTitle} onChange={(event) => setJobTitle(event.target.value)} placeholder="Contoh: Staff Administrasi & Operasional" className={fieldClass} /><p className="mt-1.5 text-[10px] text-slate-400">Gunakan nama posisi yang jelas dan mudah dipahami pencari kerja.</p></div>
                  <SelectField id="job-category" label="Kategori Pekerjaan" icon={BriefcaseBusiness} required value={category} onChange={setCategory}><option value="" disabled>Pilih kategori pekerjaan</option>{JOB_CATEGORIES.map((option) => <option key={option}>{option}</option>)}</SelectField>
                  <SelectField id="job-subcategory" label="Subkategori Pekerjaan" icon={BriefcaseBusiness} value={subcategory} onChange={setSubcategory}><option value="">Pilih subkategori</option>{JOB_SUBCATEGORIES.map((option) => <option key={option}>{option}</option>)}</SelectField>
                  <div><label className={labelClass} htmlFor="job-quota">Jumlah Tenaga Kerja Dibutuhkan <span className="text-rose-500">*</span></label><div className="flex h-12 items-center rounded-xl border border-slate-200 bg-slate-50"><button type="button" aria-label="Kurangi jumlah" onClick={() => setQuota((value) => Math.max(1, value - 1))} className="flex h-full w-12 items-center justify-center text-slate-500 hover:text-[#142540]"><Minus className="h-4 w-4" /></button><span id="job-quota" className="flex-1 text-center text-[13px] font-bold">{quota} orang</span><button type="button" aria-label="Tambah jumlah" onClick={() => setQuota((value) => Math.min(1000, value + 1))} className="flex h-full w-12 items-center justify-center text-slate-500 hover:text-[#142540]"><Plus className="h-4 w-4" /></button></div></div>
                  <SelectField id="employment-type" label="Jenis Kontrak Pekerjaan" icon={FileText} required value={employmentType} onChange={setEmploymentType}><option value="" disabled>Pilih jenis kontrak</option>{EMPLOYMENT_TYPES.map((option) => <option key={option}>{option}</option>)}</SelectField>
                  <SelectField id="experience-level" label="Level Posisi" icon={UsersRound} required value={level} onChange={setLevel}><option value="" disabled>Pilih level posisi</option>{JOB_LEVELS.map((option) => <option key={option}>{option}</option>)}</SelectField>
                  <fieldset><legend className={labelClass}>Sistem Kerja <span className="text-rose-500">*</span></legend><div className="grid h-12 grid-cols-3 gap-2">{WORK_SYSTEMS.map((system) => <button key={system.id} type="button" aria-pressed={workSystem === system.id} onClick={() => setWorkSystem(system.id)} className={`rounded-xl border px-2 text-[11px] font-semibold transition ${workSystem === system.id ? "border-[#142540] bg-[#142540] text-white" : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300"}`}>{workSystem === system.id ? <CheckCircle2 className="mr-1 inline h-3.5 w-3.5 text-[#fbbf24]" /> : null}{system.label}</button>)}</div></fieldset>
                </div>

                <div className="border-t border-slate-100 pt-6">
                  <div className="mb-4 flex items-center gap-2"><MapPin className="h-4 w-4 text-amber-600" /><div><h3 className="text-[13px] font-bold text-[#142540]">Penempatan Lokasi Kerja</h3><p className="text-[10px] text-slate-500">Tentukan lokasi utama untuk posisi ini.</p></div></div>
                  <div className="grid gap-5 md:grid-cols-2">
                    <SelectField id="job-province" label="Provinsi Penempatan" required value={province} onChange={setProvince}><option value="" disabled>Pilih provinsi</option>{JOB_PROVINCES.map((option) => <option key={option}>{option}</option>)}</SelectField>
                    <SelectField id="job-city" label="Kabupaten / Kota" required value={city} onChange={setCity}><option value="" disabled>Pilih kabupaten / kota</option>{JOB_CITIES.map((option) => <option key={option}>{option}</option>)}</SelectField>
                    <div className="md:col-span-2"><label className={labelClass} htmlFor="job-address">Alamat Lengkap Kantor / Lokasi Kerja <span className="text-rose-500">*</span></label><textarea id="job-address" rows={3} value={address} onChange={(event) => setAddress(event.target.value)} placeholder="Masukkan alamat kantor atau lokasi kerja" className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-[13px] text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#fbbf24] focus:bg-white focus:ring-2 focus:ring-[#fbbf24]/25" /><p className="mt-1.5 text-[10px] text-slate-400">Wajib diisi untuk sistem kerja WFO.</p></div>
                  </div>
                </div>
              </div>
              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
                <Link href="/dashboard" className="inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-[11px] font-semibold text-slate-500 hover:bg-white hover:text-[#142540]"><ArrowLeft className="h-4 w-4" /> Kembali ke manajemen lowongan</Link>
                <div className="flex flex-col gap-2 sm:flex-row"><button type="button" onClick={() => { saveJobDraft({ title: jobTitle, category, subcategory, level, quota, workSystem: workSystem as "WFO" | "Hybrid" | "WFH", employmentType, province, city, address }); showFrontendNotice("Draf tersimpan pada perangkat ini."); }} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50">Simpan Draf</button><button type="button" onClick={() => { saveJobDraft({ title: jobTitle, category, subcategory, level, quota, workSystem: workSystem as "WFO" | "Hybrid" | "WFH", employmentType, province, city, address }); goToStep(2); }} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#142540] px-4 py-2.5 text-[11px] font-bold text-white transition hover:bg-[#203858]">Lanjut ke Tahap 2 <ArrowRight className="h-4 w-4 text-[#fbbf24]" /></button></div>
              </div>
            </section>
            ) : step === 2 ? (
              <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
                <div className="mb-5 flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700"><FileText className="h-4 w-4" /></div><div><h2 className="text-[14px] font-bold text-[#142540]">Deskripsi Posisi &amp; Gambaran Pekerjaan <span className="text-rose-500">*</span></h2><p className="text-[11px] text-slate-500">Jelaskan peran dan tujuan posisi yang ditawarkan.</p></div></div>
                <textarea value={description} onChange={(event) => setDescription(event.target.value)} maxLength={DESCRIPTION_MAX} rows={7} placeholder="Tuliskan deskripsi lengkap posisi kerja..." className="w-full resize-y rounded-xl border border-slate-200 bg-[#eef3ff] px-4 py-3.5 text-[12px] leading-6 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#fbbf24] focus:bg-white focus:ring-2 focus:ring-[#fbbf24]/25" />
                <div className="mt-2 flex flex-col justify-between gap-1 px-1 text-[10px] sm:flex-row sm:items-center"><span className="text-slate-400">Minimal {DESCRIPTION_MIN} karakter agar kandidat memahami peran.</span><span className="text-slate-500"><strong className="text-[#142540]">{description.length}</strong> / {DESCRIPTION_MAX} karakter</span></div>

                <div className="border-t border-slate-100 pt-6">
                  <div className="mb-3 flex items-center justify-between"><div><h3 className="text-[14px] font-bold text-[#142540]">Tanggung Jawab Utama <span className="text-rose-500">*</span></h3><p className="mt-1 text-[11px] text-slate-500">Butir-butir tanggung jawab yang ringkas.</p></div><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-500">{responsibilities.length} butir</span></div>
                  <div className="space-y-2.5">
                    {responsibilities.map((responsibility, index) => (
                      <div key={`responsibility-${index}`} className="flex items-start gap-2 rounded-xl border border-[#e0e8f5] bg-[#eef3ff] p-2.5">
                        <span className="mt-2 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#142540] text-[10px] font-bold text-white">{index + 1}</span>
                        <input value={responsibility} onChange={(event) => setResponsibilities((items) => items.map((item, itemIndex) => (itemIndex === index ? event.target.value : item)))} placeholder="Tuliskan tanggung jawab pekerjaan..." className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-[11px] leading-relaxed text-slate-700 outline-none focus:border-[#fbbf24] focus:ring-2 focus:ring-[#fbbf24]/20" />
                        <button type="button" onClick={() => setResponsibilities((items) => (items.length > 1 ? items.filter((_, itemIndex) => itemIndex !== index) : items))} disabled={responsibilities.length <= 1} className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30">×</button>
                      </div>
                    ))}
                  </div>
                  <button type="button" onClick={() => setResponsibilities((items) => [...items, ""])} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 py-3 text-[11px] font-bold text-[#142540] transition hover:border-amber-300 hover:bg-amber-50"><Plus className="h-4 w-4" /> Tambah Butir Tanggung Jawab</button>
                </div>

                <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <button type="button" onClick={() => setStep(1)} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-[#142540]"><ArrowLeft className="h-4 w-4" /> Kembali</button>
                  <button type="button" onClick={() => { saveJobDraft({ title: jobTitle, description, responsibilities }); goToStep(3); }} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#142540] px-4 py-2.5 text-[11px] font-bold text-white transition hover:bg-[#203858]">Lanjut ke Tahap 3 <ArrowRight className="h-4 w-4 text-[#fbbf24]" /></button>
                </div>
              </section>
            ) : step === 3 ? (
              <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
                <div className="mb-5 flex items-start gap-3"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700"><CheckCircle2 className="h-4 w-4" /></div><div><h2 className="text-[14px] font-bold text-[#142540]">Kualifikasi &amp; Benefit</h2><p className="mt-1 text-[11px] text-slate-500">Tentukan kompensasi dan fasilitas kerja.</p></div></div>

                <fieldset><legend className="mb-3 block text-[11px] font-semibold text-slate-700">Pilih tampilan gaji</legend><div className="grid gap-3 md:grid-cols-3">
                  {([{ value: "range", title: "Rentang Gaji" }, { value: "fixed", title: "Gaji Tetap" }, { value: "negotiable", title: "Bisa Dibicarakan" }] as const).map((option) => <label key={option.value} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition ${salaryMode === option.value ? "border-[#142540] bg-[#142540]/[0.035] ring-1 ring-[#142540]/10" : "border-slate-200 bg-white hover:border-slate-300"}`}><input type="radio" name="salary-mode" value={option.value} checked={salaryMode === option.value} onChange={() => setSalaryMode(option.value)} className="h-4 w-4 accent-[#142540]" /><span className="text-[11px] font-bold text-[#142540]">{option.title}</span></label>)}
                </div></fieldset>

                {salaryMode === "range" ? <div className="grid gap-4 sm:grid-cols-2"><div><label className={labelClass}>Gaji Minimum</label><input type="number" min="0" value={minimumSalary} onChange={(event) => setMinimumSalary(event.target.value)} className={fieldClass} /></div><div><label className={labelClass}>Gaji Maksimum</label><input type="number" min="0" value={maximumSalary} onChange={(event) => setMaximumSalary(event.target.value)} className={fieldClass} /></div></div> : null}
                {salaryMode === "fixed" ? <div><label className={labelClass}>Nominal Gaji Tetap</label><input type="number" min="0" value={fixedSalary} onChange={(event) => setFixedSalary(event.target.value)} className={fieldClass} /></div> : null}
                {salaryMode !== "negotiable" ? <div><label className={labelClass}>Periode Pembayaran</label><select value={salaryPeriod} onChange={(event) => setSalaryPeriod(event.target.value)} className={fieldClass}>{SALARY_PERIODS.map((option) => <option key={option}>{option}</option>)}</select></div> : null}

                <div className="border-t border-slate-100 pt-6">
                  <label className={labelClass}>Keahlian Teknis &amp; Soft Skills</label>
                  <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3">{skills.map((skill) => <span key={skill} className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1.5 text-[10px] font-semibold text-slate-700">{skill}<button type="button" aria-label={`Hapus keahlian ${skill}`} onClick={() => setSkills((items) => items.filter((item) => item !== skill))} className="text-slate-400 hover:text-rose-600">×</button></span>)}<input value={skillInput} onChange={(event) => setSkillInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === ",") { event.preventDefault(); addSkill(); } }} onBlur={addSkill} maxLength={50} placeholder={skills.length ? "Tambah keahlian lain" : "Ketik keahlian lalu tekan Enter"} aria-label="Tambah keahlian" className="min-w-[160px] flex-1 bg-transparent px-1 py-1.5 text-[11px] text-slate-700 outline-none placeholder:text-slate-400" /></div>
                </div>

                <div className="border-t border-slate-100 pt-6">
                  <h3 className={labelClass}>Benefit &amp; Fasilitas Kerja</h3>
                  <div className="grid gap-2 sm:grid-cols-2">{JOB_BENEFITS.map((benefit) => <label key={benefit} className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2.5 text-[11px] transition ${selectedBenefits.includes(benefit) ? "border-[#142540] bg-[#142540] text-white" : "border-[#e0e8f5] bg-[#eef3ff] text-slate-600 hover:border-[#b9c9e2]"}`}><input type="checkbox" checked={selectedBenefits.includes(benefit)} onChange={(event) => setSelectedBenefits((items) => event.target.checked ? [...items, benefit] : items.filter((value) => value !== benefit))} className="h-4 w-4 rounded border-slate-300 accent-[#142540]" /><span>{benefit}</span></label>)}</div>
                </div>

                <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <button type="button" onClick={() => setStep(2)} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-[#142540]"><ArrowLeft className="h-4 w-4" /> Kembali</button>
                  <button type="button" onClick={() => { saveJobDraft({ salaryMode, minimumSalary, maximumSalary, fixedSalary, salaryPeriod, skills, benefits: selectedBenefits }); goToStep(4); }} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#142540] px-4 py-2.5 text-[11px] font-bold text-white transition hover:bg-[#203858]">Lanjut ke Tahap 4 <ArrowRight className="h-4 w-4 text-[#fbbf24]" /></button>
                </div>
              </section>
            ) : (
              <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-card-float sm:p-7">
                <div className="flex items-start gap-3"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700"><Check className="h-4 w-4" /></div><div><h2 className="text-[14px] font-bold text-[#142540]">Publikasi &amp; Review</h2><p className="mt-1 text-[11px] text-slate-500">Tinjau alur rekrutmen dan pratinjau lowongan sebelum dikirim.</p></div></div>

                <div><label className={labelClass}>Batas Waktu Penerimaan Lamaran <span className="text-rose-500">*</span></label><input type="date" value={deadline} min={todayInJakarta()} onChange={(event) => setDeadline(event.target.value)} className={fieldClass} /></div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-[11px] font-bold text-[#142540]">Ringkasan lowongan</p>
                  <p className="mt-2 text-[13px] font-bold text-slate-800">{jobTitle || "Nama posisi pekerjaan"}</p>
                  <p className="mt-1 text-[10px] text-slate-500">{[city, province].filter(Boolean).join(", ") || "Lokasi kerja belum diisi"}</p>
                  <p className="mt-1 text-[10px] text-slate-500">{employmentType || "Jenis kontrak belum dipilih"} · {workSystem}</p>
                  <p className="mt-3 line-clamp-4 text-[11px] leading-relaxed text-slate-500">{description || "Deskripsi pekerjaan akan tampil setelah diisi pada tahap sebelumnya."}</p>
                </div>

                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3.5 transition hover:bg-slate-50"><input type="checkbox" checked={integrityAccepted} onChange={(event) => setIntegrityAccepted(event.target.checked)} className="mt-0.5 h-4 w-4 accent-[#142540]" /><span className="text-[11px] leading-relaxed text-slate-600">Saya menyatakan informasi dan persyaratan lowongan benar serta tidak mengandung biaya rekrutmen untuk pelamar.</span></label>

                <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <button type="button" onClick={() => setStep(3)} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-[#142540]"><ArrowLeft className="h-4 w-4" /> Kembali</button>
                  <button type="button" onClick={submitJob} disabled={submitting} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#142540] px-4 py-2.5 text-[11px] font-bold text-white transition hover:bg-[#203858] disabled:cursor-not-allowed disabled:opacity-60">{submitting ? "Menyimpan..." : "Publikasikan Lowongan"} <ArrowRight className="h-4 w-4 text-[#fbbf24]" /></button>
                </div>
              </section>
            )}

            <aside className="space-y-4">
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card-float"><div className="flex items-center gap-2"><div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-[#142540]"><BriefcaseBusiness className="h-4 w-4" /></div><h2 className="text-[12px] font-bold text-[#142540]">Pratinjau Lowongan</h2></div><div className="mt-4 rounded-xl border border-slate-200 p-4"><p className="text-[13px] font-bold text-slate-800">{jobTitle || "Nama Posisi Pekerjaan"}</p><p className="mt-1 text-[10px] text-slate-500">{category || "Kategori pekerjaan"}</p><div className="mt-3 flex flex-wrap gap-2"><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[9px] font-semibold text-slate-600">{workSystem === "WFH" ? "Remote" : workSystem}</span><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[9px] font-semibold text-slate-600">{quota} orang</span></div><div className="mt-4 flex items-center gap-1.5 text-[10px] text-slate-500"><MapPin className="h-3.5 w-3.5" /> {[city, province].filter(Boolean).join(", ") || "Lokasi kerja akan ditampilkan di sini"}</div></div><p className="mt-3 text-[10px] leading-relaxed text-slate-400">Pratinjau ini membantu Anda melihat ringkasan informasi posisi.</p></section>
              <section className="rounded-2xl border border-amber-100 bg-amber-50/70 p-5"><div className="flex items-start gap-3"><div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700"><CircleHelp className="h-4 w-4" /></div><div><h2 className="text-[12px] font-bold text-amber-950">Tips membuat lowongan</h2><p className="mt-1 text-[10px] leading-relaxed text-amber-900/70">Gunakan nama posisi dan lokasi yang spesifik agar pencari kerja lebih mudah menemukan lowongan Anda.</p><Link href="/dashboard#bantuan" className="mt-3 inline-flex items-center gap-1 text-[10px] font-bold text-amber-900">Lihat panduan <ArrowRight className="h-3 w-3" /></Link></div></div></section>
            </aside>
          </div>
        </main>
      {notice ? <div role="status" aria-live="polite" className="fixed bottom-4 right-4 z-50 max-w-sm rounded-xl bg-[#142540] px-4 py-3 text-[11px] font-medium text-white shadow-lg">{notice}</div> : null}
    </div>
  );
}
