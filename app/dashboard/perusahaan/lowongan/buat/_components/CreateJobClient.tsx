"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  X,
} from "lucide-react";

const STEPS = [
  { id: 1, title: "Informasi Pokok", subtitle: "Posisi & Lokasi", icon: FileText },
  { id: 2, title: "Deskripsi", subtitle: "Tugas & Tanggung Jawab", icon: FileText },
  { id: 3, title: "Kualifikasi", subtitle: "Keahlian & Benefit", icon: UsersRound },
  { id: 4, title: "Publikasi", subtitle: "Review & Ajukan", icon: CheckCircle2 },
];

const jobCategories = [
  "Teknologi Informasi & Digital",
  "Manufaktur & Produksi Pabrik",
  "Logistik, Pergudangan & Transportasi",
  "Administrasi & Operasional Kantor",
  "Keamanan & Keselamatan Kerja (K3)",
  "Perhotelan, Pariwisata & F&B",
];

const workSystems = [
  { id: "WFO", label: "WFO", desc: "Work From Office" },
  { id: "Hybrid", label: "Hybrid", desc: "Kombinasi WFO & WFH" },
  { id: "WFH", label: "Remote", desc: "Work From Home" },
];

const employmentTypes = [
  "Penuh Waktu (Full-time)",
  "Paruh Waktu (Part-time)",
  "Kontrak PKWT (Fixed Contract)",
  "Magang Bersertifikat (Internship)",
  "Harian Lepas (Freelance)",
];

const experienceLevels = [
  "Entry Level (0 - 1 Tahun)",
  "Junior (1 - 2 Tahun)",
  "Mid Level (2 - 5 Tahun)",
  "Senior (5 - 8 Tahun)",
  "Lead / Manager (> 8 Tahun)",
];

const provinces = [
  "Aceh", "Sumatera Utara", "Sumatera Barat", "Riau", "Jambi", "Sumatera Selatan",
  "Bengkulu", "Lampung", "Kepulauan Bangka Belitung", "Kepulauan Riau",
  "DKI Jakarta", "Jawa Barat", "Jawa Tengah", "D.I. Yogyakarta", "Jawa Timur",
  "Banten", "Bali", "Nusa Tenggara Barat", "Nusa Tenggara Timur",
  "Kalimantan Barat", "Kalimantan Tengah", "Kalimantan Selatan", "Kalimantan Timur",
  "Kalimantan Utara", "Sulawesi Utara", "Sulawesi Tengah", "Sulawesi Selatan",
  "Sulawesi Tenggara", "Gorontalo", "Sulawesi Barat", "Maluku", "Maluku Utara",
  "Papua Barat", "Papua", "Papua Tengah", "Papua Pegunungan", "Papua Selatan", "Papua Barat Daya",
];

const commonSkills = [
  "Komunikasi", "Kerja Tim", "Problem Solving", "Manajemen Waktu",
  "Kepemimpinan", "Adaptabilitas", "Pemikiran Kritis", "Bahasa Inggris",
  "Microsoft Office", "Google Workspace",
];

const benefitOptions = [
  { id: "bpjs", label: "BPJS Kesehatan & Ketenagakerjaan" },
  { id: "thr", label: "THR" },
  { id: "bonus", label: "Bonus Kinerja" },
  { id: "cuti", label: "Cuti Tahunan" },
  { id: "training", label: "Pelatihan & Pengembangan" },
  { id: "transport", label: "Transport / Uang Transport" },
  { id: "makan", label: "Makan Siang / Uang Makan" },
  { id: "flexible", label: "Jam Kerja Fleksibel" },
  { id: "wfh", label: "Work From Home" },
  { id: "insentif", label: "Insentif Penjualan" },
];

const salaryPeriods = [
  { value: "monthly", label: "Per Bulan" },
  { value: "yearly", label: "Per Tahun" },
  { value: "hourly", label: "Per Jam" },
  { value: "daily", label: "Per Hari" },
];

export default function CreateJobPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [notice, setNotice] = useState<string | null>(null);
  const [frontendNotice, setFrontendNotice] = useState<string | null>(null);

  const [jobTitle, setJobTitle] = useState("");
  const [category, setCategory] = useState("");
  const [quota, setQuota] = useState(1);
  const [workSystem, setWorkSystem] = useState("WFO");
  const [employmentType, setEmploymentType] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("");
  const [province, setProvince] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");
  const [responsibilities, setResponsibilities] = useState("");
  const [salaryMode, setSalaryMode] = useState<"range" | "fixed" | "negotiable">("negotiable");
  const [minimumSalary, setMinimumSalary] = useState("");
  const [maximumSalary, setMaximumSalary] = useState("");
  const [fixedSalary, setFixedSalary] = useState("");
  const [salaryPeriod, setSalaryPeriod] = useState("monthly");
  const [skills, setSkills] = useState<string[]>([]);
  const [customSkill, setCustomSkill] = useState("");
  const [selectedBenefits, setSelectedBenefits] = useState<string[]>([]);
  const [customBenefit, setCustomBenefit] = useState("");
  const [deadline, setDeadline] = useState("");
  const [integrityAccepted, setIntegrityAccepted] = useState(false);
  const [profileChecking, setProfileChecking] = useState(true);
  const [profileComplete, setProfileComplete] = useState(false);

  useEffect(() => {
    fetch("/api/company/profile", { cache: "no-store" })
      .then((response) => response.json())
      .then((data: { isComplete?: boolean }) => setProfileComplete(data.isComplete === true))
      .catch(() => setProfileComplete(false))
      .finally(() => setProfileChecking(false));
  }, []);

  const showNotice = (message: string) => {
    setNotice(message);
    setTimeout(() => setNotice(null), 3000);
  };

  const showFrontendNotice = (message: string) => {
    setFrontendNotice(message);
    setTimeout(() => setFrontendNotice(null), 3000);
  };

  const handleAddSkill = () => {
    if (customSkill.trim() && !skills.includes(customSkill.trim())) {
      setSkills([...skills, customSkill.trim()]);
      setCustomSkill("");
    }
  };

  const handleRemoveSkill = (skill: string) => {
    setSkills(skills.filter((s) => s !== skill));
  };

  const handleAddBenefit = () => {
    if (customBenefit.trim() && !selectedBenefits.includes(customBenefit.trim())) {
      setSelectedBenefits([...selectedBenefits, customBenefit.trim()]);
      setCustomBenefit("");
    }
  };

  const handleRemoveBenefit = (benefit: string) => {
    setSelectedBenefits(selectedBenefits.filter((b) => b !== benefit));
  };

  const handleToggleBenefit = (benefitId: string) => {
    setSelectedBenefits((prev) =>
      prev.includes(benefitId) ? prev.filter((b) => b !== benefitId) : [...prev, benefitId]
    );
  };

  const buildPayload = (status: "DRAFT" | "PUBLISHED") => ({
    title: jobTitle, category, quota, workSystem, employmentType, experienceLevel, province, city, address,
    description, responsibilities: responsibilities.split("\n").map((value) => value.trim()).filter(Boolean),
    salaryMode, minimumSalary, maximumSalary, fixedSalary, salaryPeriod, skills, benefits: selectedBenefits,
    deadline, status,
  });

  const handleSaveDraft = async () => {
    const response = await fetch("/api/jobs", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(buildPayload("DRAFT")) });
    const data = await response.json();
    if (!response.ok) { showFrontendNotice(data.error || "Draf gagal disimpan."); return; }
    showNotice("Draf lowongan tersimpan.");
  };

  const handleSubmit = async () => {
    if (!integrityAccepted) {
      showFrontendNotice("Centang pernyataan integritas sebelum melanjutkan.");
      return;
    }
    const response = await fetch("/api/jobs", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(buildPayload("PUBLISHED")) });
    const data = await response.json();
    if (!response.ok) { showFrontendNotice(data.error || "Lowongan gagal dipublikasikan."); return; }
    showFrontendNotice("Lowongan berhasil dipublikasikan.");
    setTimeout(() => router.replace("/dashboard/perusahaan/lowongan"), 800);
  };

  const canProceed = () => {
    switch (step) {
      case 1:
        return jobTitle && category && employmentType && workSystem && province && city && address;
      case 2:
        return description.trim().length >= 50 && responsibilities.trim().length >= 20;
      case 3:
        return true;
      case 4:
        return deadline && integrityAccepted;
      default:
        return false;
    }
  };

  const StepIndicator = () => (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="relative">
        <div className="absolute top-3 left-0 right-0 h-0.5 bg-slate-200" />
        <div className="relative flex items-center justify-center">
          {STEPS.map((s, i) => {
            const isActive = step === s.id;
            const isCompleted = step > s.id;
            return (
              <div key={s.id} className="flex flex-col items-center">
                <div
                  className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
                    isCompleted
                      ? "bg-[#142540] border-2 border-[#142540]"
                      : isActive
                      ? "bg-white border-3 border-[#142540] shadow-lg shadow-[#142540]/20"
                      : "bg-white border-2 border-slate-200"
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="h-5 w-5 text-white" />
                  ) : (
                    <span className={`text-sm font-bold ${
                      isActive ? "text-[#142540]" : "text-slate-400"
                    }`}>
                      {s.id}
                    </span>
                  )}
                </div>
                <div className="mt-2 text-center">
                  <p className={`text-xs font-semibold ${isActive ? "text-[#142540]" : "text-slate-500"}`}>
                    {s.title}
                  </p>
                  <p className={`text-[10px] ${isActive ? "text-[#142540]/80" : "text-slate-400"}`}>
                    {s.subtitle}
                  </p>
                </div>
                {i < STEPS.length - 1 && (
                  <div className="absolute top-3 left-1/2 w-full h-0.5 -translate-x-1/2 z-0" />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  const FormField = ({
    label,
    required = false,
    children,
    hint,
    error,
  }: {
    label: string;
    required?: boolean;
    children: React.ReactNode;
    hint?: string;
    error?: string;
  }) => (
    <div>
      <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
        {label}
        {required && <span className="text-rose-500">*</span>}
      </label>
      {children}
      {error && <p className="mt-1.5 text-sm text-rose-500">{error}</p>}
      {hint && !error && <p className="mt-1.5 text-[11px] text-slate-400">{hint}</p>}
    </div>
  );

  const Input = ({
    error,
    ...props
  }: React.InputHTMLAttributes<HTMLInputElement> & { error?: string | boolean }) => (
    <input
      {...props}
      className={`w-full rounded-xl border px-3.5 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 ${
        error
          ? "border-rose-300 bg-rose-50 focus:border-rose-500 focus:ring-rose-500/20"
          : "border-slate-200 bg-slate-50 focus:border-[#fbbf24] focus:bg-white focus:ring-2 focus:ring-[#fbbf24]/25"
      }`}
    />
  );

  const Textarea = ({
    error,
    ...props
  }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { error?: string | boolean }) => (
    <textarea
      {...props}
      className={`w-full resize-y rounded-xl border px-3.5 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 ${
        error
          ? "border-rose-300 bg-rose-50 focus:border-rose-500 focus:ring-rose-500/20"
          : "border-slate-200 bg-slate-50 focus:border-[#fbbf24] focus:bg-white focus:ring-2 focus:ring-[#fbbf24]/25"
      }`}
    />
  );

  const Select = ({
    error,
    ...props
  }: React.SelectHTMLAttributes<HTMLSelectElement> & { error?: string | boolean }) => (
    <select
      {...props}
      className={`w-full rounded-xl border px-3.5 py-3 text-sm text-slate-800 outline-none transition appearance-none ${
        error
          ? "border-rose-300 bg-rose-50 focus:border-rose-500 focus:ring-rose-500/20"
          : "border-slate-200 bg-slate-50 focus:border-[#fbbf24] focus:bg-white focus:ring-2 focus:ring-[#fbbf24]/25"
      }`}
    />
  );

  const WorkSystemCard = ({ system, active, onClick }: { system: typeof workSystems[0]; active: boolean; onClick: () => void }) => (
    <button
      type="button"
      onClick={onClick}
      className={`relative rounded-2xl border p-4 transition-all duration-200 text-left ${
        active
          ? "border-[#142540] bg-[#142540]/5 shadow-[#142540]/10 shadow-lg"
          : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm"
      }`}
    >
      <div className="flex items-start gap-3">
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${
          active ? "bg-[#142540] text-white" : "bg-slate-100 text-slate-600"
        }`}>
          {active ? <CheckCircle2 className="h-5 w-5" /> : <BriefcaseBusiness className="h-5 w-5" />}
        </div>
        <div className="flex-1">
          <p className={`font-semibold ${active ? "text-[#142540]" : "text-slate-800"}`}>{system.label}</p>
          <p className="text-xs text-slate-500 mt-0.5">{system.desc}</p>
        </div>
        {active && (
          <div className="absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#142540] text-white">
            <Check className="h-3 w-3" />
          </div>
        )}
      </div>
    </button>
  );

  if (profileChecking) return <div className="flex min-h-[60vh] items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-4 border-amber-500 border-t-transparent" /></div>;
  if (!profileComplete) return <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center"><h1 className="text-xl font-bold text-[#142540]">Profil perusahaan belum lengkap</h1><p className="mt-2 text-sm leading-6 text-slate-600">Lengkapi identitas, lokasi, alamat, dan deskripsi perusahaan minimal 80 karakter sebelum membuat lowongan.</p><Link href="/dashboard/perusahaan/profil" className="mt-5 inline-flex items-center rounded-lg bg-[#142540] px-4 py-2.5 text-sm font-semibold text-white">Lengkapi Profil Perusahaan</Link></div>;

  return (
    <div className="min-h-screen bg-slate-50">
      <StepIndicator />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_380px]">
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="px-6 py-5 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#142540]/10 text-[#142540]">
                    {React.createElement(STEPS[step - 1].icon, { className: "h-5 w-5" })}
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-[#142540]">{STEPS[step - 1].title}</h2>
                    <p className="text-sm text-slate-500">{STEPS[step - 1].subtitle}</p>
                  </div>
                </div>
              </div>

              <div className="p-6 space-y-6">
                <div className="mb-4">
                  <Link
                    href="/dashboard/perusahaan/lowongan"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-[#142540] transition"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Kembali ke Kelola Lowongan
                  </Link>
                </div>
                {step === 1 && (
                  <>
                    <FormField
                      label="Nama Posisi Pekerjaan"
                      required
                      hint="Gunakan nama posisi yang jelas dan mudah dipahami pencari kerja."
                      error={!jobTitle && step > 1 ? "Nama posisi wajib diisi" : undefined}
                    >
                      <Input
                        id="job-title"
                        value={jobTitle}
                        onChange={(e) => setJobTitle(e.target.value)}
                        placeholder="Contoh: Staff Administrasi & Operasional"
                      />
                    </FormField>

                    <div className="grid gap-5 md:grid-cols-2">
                      <FormField label="Kategori Pekerjaan" required>
                        <Select
                          id="job-category"
                          value={category}
                          onChange={(e) => setCategory(e.target.value)}
                          error={!category && step > 1 ? "Kategori wajib dipilih" : undefined}
                        >
                          <option value="" disabled>Pilih kategori pekerjaan</option>
                          {jobCategories.map((cat) => (
                            <option key={cat} value={cat}>{cat}</option>
                          ))}
                        </Select>
                      </FormField>

                      <FormField label="Jumlah Tenaga Kerja Dibutuhkan" required>
                        <div className="flex h-11 items-center rounded-xl border border-slate-200 bg-slate-50">
                          <button
                            type="button"
                            onClick={() => setQuota(Math.max(1, quota - 1))}
                            className="flex h-full w-11 items-center justify-center text-slate-500 transition hover:text-[#142540]"
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <span className="flex-1 text-center text-sm font-bold text-slate-800">{quota} orang</span>
                          <button
                            type="button"
                            onClick={() => setQuota(quota + 1)}
                            className="flex h-full w-11 items-center justify-center text-slate-500 transition hover:text-[#142540]"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>
                      </FormField>
                    </div>

                    <div className="grid gap-5 md:grid-cols-2">
                      <FormField label="Jenis Kontrak" required error={!employmentType && step > 1 ? "Jenis kontrak wajib dipilih" : undefined}>
                        <Select
                          id="employment-type"
                          value={employmentType}
                          onChange={(e) => setEmploymentType(e.target.value)}
                        >
                          <option value="" disabled>Pilih jenis kontrak</option>
                          {employmentTypes.map((type) => (
                            <option key={type} value={type}>{type}</option>
                          ))}
                        </Select>
                      </FormField>

                      <FormField label="Level Posisi">
                        <Select
                          id="experience-level"
                          value={experienceLevel}
                          onChange={(e) => setExperienceLevel(e.target.value)}
                        >
                          <option value="">Pilih level posisi</option>
                          {experienceLevels.map((level) => (
                            <option key={level} value={level}>{level}</option>
                          ))}
                        </Select>
                      </FormField>
                    </div>

                    <FormField label="Sistem Kerja" required>
                      <div className="grid grid-cols-3 gap-3">
                        {workSystems.map((system) => (
                          <WorkSystemCard
                            key={system.id}
                            system={system}
                            active={workSystem === system.id}
                            onClick={() => setWorkSystem(system.id)}
                          />
                        ))}
                      </div>
                    </FormField>

                    <div className="pt-4 border-t border-slate-100">
                      <div className="mb-4 flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-blue-600" />
                        <div>
                          <h3 className="text-sm font-semibold text-slate-800">Penempatan Lokasi Kerja</h3>
                          <p className="text-xs text-slate-500">Tentukan lokasi utama untuk posisi ini.</p>
                        </div>
                      </div>

                      <div className="grid gap-5 md:grid-cols-2">
                        <FormField label="Provinsi" required error={!province && step > 1 ? "Provinsi wajib dipilih" : undefined}>
                          <Select
                            id="job-province"
                            value={province}
                            onChange={(e) => setProvince(e.target.value)}
                          >
                            <option value="" disabled>Pilih provinsi</option>
                            {provinces.map((prov) => (
                              <option key={prov} value={prov}>{prov}</option>
                            ))}
                          </Select>
                        </FormField>

                        <FormField label="Kabupaten / Kota" required error={!city && step > 1 ? "Kabupaten/Kota wajib dipilih" : undefined}>
                          <Select
                            id="job-city"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                          >
                            <option value="" disabled>Pilih kabupaten / kota</option>
                            <option value="Kota Semarang">Kota Semarang</option>
                            <option value="Kab. Semarang">Kab. Semarang</option>
                            <option value="Kota Surakarta">Kota Surakarta</option>
                            <option value="Kab. Kendal">Kab. Kendal</option>
                            <option value="Kab. Demak">Kab. Demak</option>
                          </Select>
                        </FormField>

                        <div className="md:col-span-2">
                          <FormField label="Alamat Lengkap" required hint="Wajib diisi untuk sistem kerja WFO." error={!address && step > 1 ? "Alamat wajib diisi" : undefined}>
                            <Textarea
                              id="job-address"
                              rows={3}
                              value={address}
                              onChange={(e) => setAddress(e.target.value)}
                              placeholder="Masukkan alamat kantor atau lokasi kerja"
                            />
                          </FormField>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {step === 2 && (
                  <>
                    <FormField label="Deskripsi Pekerjaan" required hint="Minimal 100 karakter. Jelaskan tugas utama, lingkungan kerja, dan budaya tim." error={description.trim().length < 50 && step > 2 ? "Minimal 50 karakter" : undefined}>
                      <Textarea
                        id="job-description"
                        rows={6}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Jelaskan secara detail tentang pekerjaan ini..."
                      />
                    </FormField>

                    <FormField label="Tanggung Jawab Utama" required hint="Contoh: Mengelola administrasi kantor, Menyiapkan surat menyurat, Koordinasi dengan vendor." error={responsibilities.trim().length < 20 && step > 2 ? "Minimal 20 karakter" : undefined}>
                      <Textarea
                        id="job-responsibilities"
                        rows={6}
                        value={responsibilities}
                        onChange={(e) => setResponsibilities(e.target.value)}
                        placeholder="Daftar tanggung jawab utama (satu per baris atau dipisahkan koma)..."
                      />
                    </FormField>
                  </>
                )}

                {step === 3 && (
                  <>
                    <FormField label="Keterampilan yang Dibutuhkan">
                      <div className="flex gap-2 mb-3">
                        <Input
                          type="text"
                          value={customSkill}
                          onChange={(e) => setCustomSkill(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAddSkill())}
                          placeholder="Tambah keterampilan..."
                          className="w-48"
                        />
                        <button
                          type="button"
                          onClick={handleAddSkill}
                          className="px-4 py-3 rounded-xl bg-[#142540] text-white text-sm font-semibold hover:bg-[#203858] transition"
                        >
                          Tambah
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {commonSkills.map((skill) => (
                          <button
                            key={skill}
                            type="button"
                            onClick={() => {
                              if (skills.includes(skill)) handleRemoveSkill(skill);
                              else setSkills([...skills, skill]);
                            }}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition ${
                              skills.includes(skill)
                                ? "bg-[#142540] text-white"
                                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                            }`}
                          >
                            {skill}
                            {skills.includes(skill) && <Check className="h-3 w-3" />}
                          </button>
                        ))}
                        {skills.filter((s) => !commonSkills.includes(s)).map((skill) => (
                          <span key={skill} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#142540] text-white text-sm font-medium">
                            {skill}
                            <button
                              type="button"
                              onClick={() => handleRemoveSkill(skill)}
                              className="ml-1 p-0.5 rounded-full hover:bg-[#203858]"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    </FormField>

                    <FormField label="Benefit & Tunjangan">
                      <div className="flex gap-2 mb-3">
                        <Input
                          type="text"
                          value={customBenefit}
                          onChange={(e) => setCustomBenefit(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAddBenefit())}
                          placeholder="Tambah benefit lain..."
                          className="w-48"
                        />
                        <button
                          type="button"
                          onClick={handleAddBenefit}
                          className="px-4 py-3 rounded-xl bg-[#142540] text-white text-sm font-semibold hover:bg-[#203858] transition"
                        >
                          Tambah
                        </button>
                      </div>
                      <div className="space-y-2">
                        {benefitOptions.map((benefit) => (
                          <label
                            key={benefit.id}
                            className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 p-3 transition hover:bg-slate-50"
                          >
                            <input
                              type="checkbox"
                              checked={selectedBenefits.includes(benefit.id)}
                              onChange={() => handleToggleBenefit(benefit.id)}
                              className="h-4 w-4 accent-[#142540]"
                            />
                            <span className="text-sm text-slate-700">{benefit.label}</span>
                          </label>
                        ))}
                        {selectedBenefits.filter((b) => !benefitOptions.some((o) => o.id === b)).map((benefit) => (
                          <span key={benefit} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#142540] text-white text-sm font-medium">
                            {benefit}
                            <button
                              type="button"
                              onClick={() => handleRemoveBenefit(benefit)}
                              className="ml-1 p-0.5 rounded-full hover:bg-[#203858]"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    </FormField>

                    <FormField label="Informasi Gaji (Opsional)">
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-semibold text-slate-700 mb-2">Tipe Gaji</label>
                          <div className="flex flex-wrap gap-3">
                            {(["range", "fixed", "negotiable"] as const).map((mode) => (
                              <label
                                key={mode}
                                className={`flex items-center gap-2 rounded-xl border p-4 cursor-pointer transition min-w-[150px] ${
                                  salaryMode === mode
                                    ? "border-[#142540] bg-[#142540]/5 text-[#142540]"
                                    : "border-slate-200 hover:border-slate-300"
                                }`}
                              >
                                <input
                                  type="radio"
                                  name="salary-mode"
                                  value={mode}
                                  checked={salaryMode === mode}
                                  onChange={() => setSalaryMode(mode)}
                                  className="h-4 w-4 accent-[#142540]"
                                />
                                <span className="font-medium capitalize">{mode === "range" ? "Range" : mode === "fixed" ? "Tetap" : "Negosiasi"}</span>
                              </label>
                            ))}
                          </div>
                        </div>

                        {(salaryMode === "range" || salaryMode === "fixed") && (
                          <div className="grid gap-4 md:grid-cols-2">
                            <FormField
                              label={salaryMode === "range" ? "Minimum" : "Gaji Tetap"}
                              required
                            >
                              <Input
                                id={salaryMode === "range" ? "min-salary" : "fixed-salary"}
                                type="number"
                                value={salaryMode === "range" ? minimumSalary : fixedSalary}
                                onChange={(e) => (salaryMode === "range" ? setMinimumSalary(e.target.value) : setFixedSalary(e.target.value))}
                                placeholder="Contoh: 5000000"
                              />
                            </FormField>
                            {salaryMode === "range" && (
                              <FormField label="Maksimum" required>
                                <Input
                                  id="max-salary"
                                  type="number"
                                  value={maximumSalary}
                                  onChange={(e) => setMaximumSalary(e.target.value)}
                                  placeholder="Contoh: 8000000"
                                />
                              </FormField>
                            )}
                          </div>
                        )}

                        <FormField label="Periode Gaji">
                          <Select
                            id="salary-period"
                            value={salaryPeriod}
                            onChange={(e) => setSalaryPeriod(e.target.value)}
                          >
                            {salaryPeriods.map((period) => (
                              <option key={period.value} value={period.value}>{period.label}</option>
                            ))}
                          </Select>
                        </FormField>
                      </div>
                    </FormField>
                  </>
                )}

                {step === 4 && (
                  <>
                    <FormField label="Batas Waktu Penerimaan" required error={!deadline && step > 4 ? "Batas waktu wajib diisi" : undefined}>
                      <Input
                        id="job-deadline"
                        type="date"
                        value={deadline}
                        onChange={(e) => setDeadline(e.target.value)}
                      />
                    </FormField>

                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                      <p className="text-xs font-bold text-[#142540] uppercase tracking-wide mb-3">Ringkasan Lowongan</p>
                      <p className="text-lg font-bold text-slate-800">{jobTitle || "Nama posisi pekerjaan"}</p>
                      <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-slate-500">
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" />
                          {[city, province].filter(Boolean).join(", ") || "Lokasi kerja belum diisi"}
                        </span>
                        <span className="flex items-center gap-1">
                          <BriefcaseBusiness className="h-3.5 w-3.5" />
                          {employmentType || "Jenis kontrak belum dipilih"}
                        </span>
                        <span className="flex items-center gap-1">
                          <BriefcaseBusiness className="h-3.5 w-3.5" />
                          {workSystem}
                        </span>
                      </div>
                      <p className="mt-4 text-sm leading-relaxed text-slate-600">{description || "Deskripsi pekerjaan akan tampil setelah diisi pada tahap sebelumnya."}</p>
                    </div>

                    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4 transition hover:bg-slate-50">
                      <input
                        type="checkbox"
                        checked={integrityAccepted}
                        onChange={(e) => setIntegrityAccepted(e.target.checked)}
                        className="mt-0.5 h-4 w-4 accent-[#142540]"
                      />
                      <span className="text-sm leading-relaxed text-slate-600">Saya menyatakan informasi dan persyaratan lowongan benar serta tidak mengandung biaya rekrutmen untuk pelamar.</span>
                    </label>
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={handleSaveDraft}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-[#142540]"
              >
                Simpan Draf
              </button>
              <div className="flex items-center gap-3 ml-auto">
                {step > 1 && (
                  <button
                    type="button"
                    onClick={() => setStep(step - 1)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-[#142540]"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Kembali
                  </button>
                )}
                {step < 4 ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (!canProceed()) {
                        showFrontendNotice("Lengkapi field yang wajib diisi sebelum melanjutkan.");
                        return;
                      }
                      setStep(step + 1);
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#142540] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#203858]"
                  >
                    Lanjut
                    <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#142540] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#203858]"
                  >
                    Ajukan Verifikasi
                    <ArrowRight className="h-4 w-4 text-[#fbbf24]" />
                  </button>
                )}
              </div>
            </div>
          </div>

          <aside className="space-y-4 xl:sticky xl:top-24">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-[#142540]">
                  <BriefcaseBusiness className="h-4 w-4" />
                </div>
                <h2 className="text-sm font-bold text-[#142540]">Pratinjau Lowongan</h2>
              </div>
              <div className="mt-4 rounded-xl border border-slate-200 p-4">
                <p className="text-base font-bold text-slate-800">{jobTitle || "Nama Posisi Pekerjaan"}</p>
                <p className="mt-1 text-sm text-slate-500">PT Nusantara Digital Teknologi</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-xs font-semibold text-slate-600">
                    {workSystem === "WFH" ? "Remote" : workSystem}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-xs font-semibold text-slate-600">
                    {quota} orang
                  </span>
                  {employmentType && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 text-xs font-semibold text-amber-800">
                      {employmentType}
                    </span>
                  )}
                </div>
                <div className="mt-4 flex items-center gap-1.5 text-sm text-slate-500">
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  <span>{[city, province].filter(Boolean).join(", ") || "Lokasi kerja akan ditampilkan di sini"}</span>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-400">Pratinjau ini membantu Anda melihat ringkasan informasi posisi.</p>
            </section>

            <section className="rounded-2xl border border-amber-100 bg-amber-50/70 p-5">
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
                  <CircleHelp className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-amber-950">Tips membuat lowongan</h2>
                  <p className="mt-1 text-xs leading-relaxed text-amber-900/70">Gunakan nama posisi dan lokasi yang spesifik agar pencari kerja lebih mudah menemukan lowongan Anda.</p>
                  <Link href="/dashboard#bantuan" className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-amber-900 hover:underline">
                    Lihat panduan <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-5">
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-emerald-950">Progres Anda</h2>
                  <div className="mt-2 space-y-1.5 text-xs text-emerald-900/80">
                    {STEPS.map((s) => (
                      <div key={s.id} className={`flex items-center gap-2 ${step >= s.id ? "text-emerald-800" : "text-emerald-600/60"}`}>
                        <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
                          step > s.id ? "bg-emerald-500 text-white" : step === s.id ? "bg-emerald-500 text-white" : "bg-emerald-100 text-emerald-600"
                        }`}>
                          {step > s.id ? <Check className="h-3 w-3" /> : s.id}
                        </span>
                        <span className={step >= s.id ? "font-medium" : ""}>{s.title}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          </aside>
        </div>
      </main>

      {notice ? (
        <div role="status" aria-live="polite" className="fixed bottom-4 right-4 z-50 max-w-sm rounded-xl bg-[#142540] px-4 py-3 text-sm font-medium text-white shadow-lg animate-slide-up">
          {notice}
        </div>
      ) : null}
      {frontendNotice ? (
        <div role="status" aria-live="polite" className="fixed bottom-4 right-4 z-50 max-w-sm rounded-xl bg-amber-600 px-4 py-3 text-sm font-medium text-white shadow-lg animate-slide-up">
          {frontendNotice}
        </div>
      ) : null}

      <style jsx>{`
        @keyframes slide-up {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-slide-up { animation: slide-up 0.3s ease-out; }
      `}</style>
    </div>
  );
}
