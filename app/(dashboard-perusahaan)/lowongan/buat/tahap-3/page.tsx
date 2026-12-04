"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type Dispatch, type FormEvent, type ReactNode, type SetStateAction } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Bell,
  BriefcaseBusiness,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  FileCheck2,
  Gift,
  LayoutDashboard,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  UsersRound,
  Wallet,
} from "lucide-react";

type SalaryMode = "range" | "fixed" | "negotiable";

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Lowongan Pekerjaan", href: "/lowongan/buat", icon: BriefcaseBusiness, active: true },
  { label: "Pelamar", href: "/dashboard#pelamar", icon: UsersRound },
  { label: "Pengaturan", href: "/dashboard#pengaturan", icon: Settings },
];

const documents = ["CV / Resume", "Portofolio Karya", "Sertifikat BNSP", "Cover Letter"];
const benefits = [
  "BPJS Kesehatan",
  "BPJS Ketenagakerjaan",
  "Tunjangan Makan & Transportasi",
  "Bonus Kinerja Tahunan",
  "Cuti Tahunan 12 Hari",
  "Pelatihan & Sertifikasi",
  "Lembur Berbayar",
  "Asuransi Swasta Tambahan",
];
const startingSkills = ["React.js", "Next.js", "Tailwind CSS", "TypeScript", "REST API", "Git & GitHub", "Komunikasi Tim"];

const selectClass = "h-11 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-3.5 pr-9 text-[12px] text-slate-700 outline-none transition focus:border-[#fbbf24] focus:bg-white focus:ring-2 focus:ring-[#fbbf24]/25";
const inputClass = "h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-[12px] text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#fbbf24] focus:bg-white focus:ring-2 focus:ring-[#fbbf24]/25";
const labelClass = "mb-2 block text-[11px] font-semibold text-slate-700";

function SelectField({
  id,
  label,
  required = false,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>{label} {required ? <span className="text-rose-500">*</span> : null}</label>
      <div className="relative"><select id={id} className={selectClass} defaultValue="">{children}</select><ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /></div>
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
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="h-4 w-4 rounded border-slate-300 accent-[#142540] focus:ring-[#fbbf24]" />
      <span>{label}</span>
    </label>
  );
}

export default function CreateJobRequirementsPage() {
  const router = useRouter();
  const [salaryMode, setSalaryMode] = useState<SalaryMode>("range");
  const [minimumSalary, setMinimumSalary] = useState("5500000");
  const [maximumSalary, setMaximumSalary] = useState("7200000");
  const [fixedSalary, setFixedSalary] = useState("6500000");
  const [salaryPeriod, setSalaryPeriod] = useState("Per Bulan");
  const [skills, setSkills] = useState(startingSkills);
  const [skillInput, setSkillInput] = useState("");
  const [selectedDocuments, setSelectedDocuments] = useState(documents.slice(0, 2));
  const [selectedBenefits, setSelectedBenefits] = useState(benefits.slice(0, 6));
  const [notice, setNotice] = useState("");

  const toggleItem = (items: string[], setItems: Dispatch<SetStateAction<string[]>>, item: string, checked: boolean) => {
    setItems(checked ? [...items, item] : items.filter((value) => value !== item));
  };

  const addSkill = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const skill = skillInput.trim();
    if (skill && !skills.some((item) => item.toLowerCase() === skill.toLowerCase())) {
      setSkills((items) => [...items, skill]);
    }
    setSkillInput("");
  };

  const submitDraft = () => {
    setNotice("Tampilan draf siap. Penyimpanan akan tersedia setelah backend terhubung.");
    window.setTimeout(() => setNotice(""), 3500);
  };

  const continueToReview = () => {
    sessionStorage.setItem("poliran-job-stage-3", JSON.stringify({
      salaryMode,
      minimumSalary,
      maximumSalary,
      fixedSalary,
      salaryPeriod,
    }));
    router.push("/lowongan/buat/tahap-4");
  };

  const salaryDescription = salaryMode === "range"
    ? `Rp ${Number(minimumSalary || 0).toLocaleString("id-ID")} – Rp ${Number(maximumSalary || 0).toLocaleString("id-ID")}`
    : salaryMode === "fixed"
      ? `Rp ${Number(fixedSalary || 0).toLocaleString("id-ID")}`
      : "Gaji kompetitif / dapat dinegosiasikan";

  return (
    <div className="min-h-screen bg-[#f5f7fa] text-slate-800">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex h-[76px] items-center gap-3 border-b border-slate-100 px-5"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#142540] text-[#fbbf24]"><ShieldCheck className="h-5 w-5" /></div><div><p className="text-sm font-extrabold tracking-[0.16em] text-[#142540]">POLIRAN</p><p className="text-[10px] text-slate-500">Dashboard Perusahaan</p></div></div>
        <nav className="flex-1 space-y-1 px-3 py-5" aria-label="Navigasi perusahaan"><p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">Menu utama</p>{navItems.map(({ label, href, icon: Icon, active }) => <Link key={label} href={href} aria-current={active ? "page" : undefined} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[12px] font-semibold transition ${active ? "bg-[#142540] text-white shadow-sm" : "text-slate-600 hover:bg-slate-50 hover:text-[#142540]"}`}><Icon className={`h-4 w-4 ${active ? "text-[#fbbf24]" : ""}`} />{label}</Link>)}</nav>
        <div className="m-4 rounded-2xl border border-slate-200 bg-slate-50 p-3"><div className="flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#142540]"><Building2 className="h-4 w-4" /></div><div className="min-w-0"><p className="truncate text-[11px] font-bold">PT Nusantara Digital</p><p className="text-[10px] text-slate-500">Mitra perusahaan</p></div><CheckCircle2 className="ml-auto h-4 w-4 shrink-0 text-emerald-600" /></div><Link href="/dashboard#bantuan" className="mt-3 flex items-center gap-2 border-t border-slate-200 pt-3 text-[11px] text-slate-500 hover:text-[#142540]"><CircleHelp className="h-3.5 w-3.5" /> Pusat bantuan</Link></div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-7"><div className="flex min-w-0 items-center gap-3"><Link href="/lowongan/buat/tahap-2" aria-label="Kembali ke tahap kedua" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 lg:hidden"><ArrowLeft className="h-4 w-4" /></Link><div className="hidden items-center gap-2 text-[11px] text-slate-400 sm:flex"><span>Ruang Kerja</span><span>/</span><span className="text-slate-600">Lowongan Pekerjaan</span></div><p className="truncate text-[13px] font-bold text-[#142540] sm:hidden">Kualifikasi &amp; Benefit</p></div><div className="flex items-center gap-2 sm:gap-3"><div className="relative hidden md:block"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input aria-label="Cari" placeholder="Cari di dashboard..." className="h-9 w-56 rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-[11px] outline-none focus:border-[#fbbf24]" /></div><button type="button" aria-label="Notifikasi" className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600"><Bell className="h-4 w-4" /><span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-rose-500" /></button><div className="hidden items-center gap-2 border-l border-slate-200 pl-3 sm:flex"><div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#142540] text-white"><Building2 className="h-4 w-4" /></div><div><p className="text-[11px] font-semibold">Budi Hartono</p><p className="text-[10px] text-slate-500">HR Director</p></div></div></div></header>

        <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
          <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><div className="mb-2 hidden items-center gap-2 text-[11px] text-slate-400 sm:flex"><Link href="/dashboard" className="hover:text-[#142540]">Dashboard</Link><span>/</span><Link href="/lowongan/buat" className="hover:text-[#142540]">Manajemen Lowongan</Link><span>/</span><span className="font-semibold text-[#142540]">Buat Lowongan</span></div><h1 className="text-[24px] font-extrabold tracking-tight text-[#142540] sm:text-[28px]">Buat Lowongan Baru</h1><p className="mt-1 text-[12px] text-slate-500">Lengkapi kualifikasi dan kompensasi untuk menjangkau kandidat yang sesuai.</p></div><div className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-[10px] font-semibold text-emerald-700"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Draf baru</div></div>

          <section className="mb-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-4 shadow-card-float sm:p-5" aria-label="Tahapan pembuatan lowongan"><div className="grid min-w-[620px] grid-cols-4 gap-3">{["Informasi Pekerjaan", "Deskripsi & Tanggung Jawab", "Kualifikasi & Benefit", "Publikasi & Review"].map((step, index) => <div key={step} className="min-w-0"><div className="flex items-center gap-2"><span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${index < 2 ? "bg-emerald-600 text-white" : index === 2 ? "bg-[#142540] text-[#fbbf24] ring-4 ring-amber-100" : "bg-slate-100 text-slate-400"}`}>{index < 2 ? <Check className="h-4 w-4" /> : index + 1}</span><span className={`truncate text-[10px] font-semibold sm:text-[11px] ${index === 2 ? "text-[#142540]" : index < 2 ? "text-emerald-700" : "text-slate-400"}`}>{step}</span></div><div className={`ml-10 mt-2 h-1 rounded-full ${index < 2 ? "bg-emerald-500" : index === 2 ? "bg-[#142540]" : "bg-slate-100"}`} /></div>)}</div></section>

          <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
            <div className="space-y-5">
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card-float sm:p-7">
                <div className="mb-5 flex items-start gap-3"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700"><BadgeCheck className="h-4 w-4" /></div><div><h2 className="text-[14px] font-bold text-[#142540]">A. Kualifikasi Kandidat</h2><p className="mt-1 text-[11px] text-slate-500">Tentukan standar edukasi, pengalaman, serta kapabilitas teknis yang relevan.</p></div><span className="ml-auto hidden rounded-full bg-rose-50 px-2.5 py-1 text-[9px] font-bold text-rose-600 sm:inline-flex">Wajib diisi</span></div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <SelectField id="education" label="Pendidikan Minimum" required><option value="" disabled>Pilih pendidikan minimum</option><option>Diploma / D3 atau S1 (Terbuka untuk SMK jika berpengalaman)</option><option>SMA / SMK Sederajat</option><option>Sarjana (S1 / Terapan)</option><option>Magister (S2)</option></SelectField>
                  <div><label htmlFor="study-field" className={labelClass}>Jurusan / Bidang Studi <span className="font-normal text-slate-400">(Opsional)</span></label><input id="study-field" defaultValue="Teknik Informatika, Ilmu Komputer, Sistem Informasi, atau bidang terkait" className={inputClass} /></div>
                  <SelectField id="experience" label="Pengalaman Kerja" required><option value="" disabled>Pilih pengalaman kerja</option><option>Fresh Graduate / Tanpa Pengalaman</option><option>1 - 2 Tahun Pengalaman (Terbuka untuk Fresh Graduate berbakat)</option><option>3 - 5 Tahun Pengalaman</option><option>Lebih dari 5 Tahun (Senior)</option></SelectField>
                  <fieldset><legend className={labelClass}>Dokumen yang Dibutuhkan dari Pelamar <span className="text-rose-500">*</span></legend><div className="grid grid-cols-2 gap-2">{documents.map((document) => <CheckOption key={document} label={document} checked={selectedDocuments.includes(document)} onChange={(checked) => toggleItem(selectedDocuments, setSelectedDocuments, document, checked)} />)}</div></fieldset>
                </div>
                <div className="mt-5 flex gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-3.5"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" /><div><p className="text-[10px] font-bold text-blue-950">Kebijakan Perlindungan Dokumen Warga POLIRAN</p><p className="mt-1 text-[10px] leading-relaxed text-blue-900/75">Jangan meminta berkas sensitif di tahap awal seperti PIN atau buku tabungan, Kartu Keluarga asli, maupun foto KTP tanpa watermark. Dilarang meminta pungutan biaya tes atau administrasi.</p></div></div>
                <div className="mt-5"><p className={labelClass}>Keahlian Teknis &amp; Soft Skills</p><div className="flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3">{skills.map((skill) => <span key={skill} className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1.5 text-[10px] font-semibold text-slate-700">{skill}<button type="button" onClick={() => setSkills((items) => items.filter((item) => item !== skill))} aria-label={`Hapus keahlian ${skill}`} className="text-slate-400 hover:text-rose-600"><Trash2 className="h-3 w-3" /></button></span>)}<form onSubmit={addSkill} className="flex min-w-[220px] flex-1"><input value={skillInput} onChange={(event) => setSkillInput(event.target.value)} placeholder="Tambah keahlian, lalu tekan Enter..." aria-label="Tambah keahlian" className="min-w-0 flex-1 bg-transparent px-2 py-1 text-[10px] outline-none placeholder:text-slate-400" /><button type="submit" aria-label="Tambahkan keahlian" className="rounded-lg p-1.5 text-[#142540] hover:bg-white"><Plus className="h-4 w-4" /></button></form></div></div>
                <div className="mt-5 grid gap-4 sm:grid-cols-2"><div><label htmlFor="mandatory-requirements" className={labelClass}>Persyaratan Wajib <span className="text-rose-500">*</span></label><textarea id="mandatory-requirements" rows={3} placeholder="Sebutkan kriteria fundamental yang wajib dimiliki kandidat..." className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-[11px] leading-relaxed outline-none focus:border-[#fbbf24] focus:bg-white focus:ring-2 focus:ring-[#fbbf24]/25" /></div><div><label htmlFor="optional-requirements" className={labelClass}>Persyaratan Tambahan / Nilai Plus <span className="font-normal text-slate-400">(Opsional)</span></label><textarea id="optional-requirements" rows={3} placeholder="Contoh: Sertifikasi tertentu, pengalaman dengan tool spesifik..." className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-[11px] leading-relaxed outline-none focus:border-[#fbbf24] focus:bg-white focus:ring-2 focus:ring-[#fbbf24]/25" /></div></div>
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card-float sm:p-7">
                <div className="mb-5 flex items-start gap-3"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"><Wallet className="h-4 w-4" /></div><div><h2 className="text-[14px] font-bold text-[#142540]">B. Gaji &amp; Kompensasi Finansial</h2><p className="mt-1 text-[11px] leading-relaxed text-slate-500">Pilih cara informasi gaji ditampilkan pada lowongan.</p></div></div>
                <fieldset><legend className="sr-only">Pilih tampilan gaji</legend><div className="grid gap-3 md:grid-cols-3">
                  {([
                    { value: "range", title: "Tampilkan Rentang Gaji", note: "Minimum dan maksimum" },
                    { value: "fixed", title: "Gaji Tetap", note: "Hanya 1 nominal gaji" },
                    { value: "negotiable", title: "Rahasiakan Gaji / Bisa Dibicarakan", note: "Gaji dapat dinegosiasikan" },
                  ] as const).map((option) => <label key={option.value} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition ${salaryMode === option.value ? "border-[#142540] bg-[#142540]/[0.035] ring-1 ring-[#142540]/10" : "border-slate-200 bg-white hover:border-slate-300"}`}><input type="radio" name="salary-mode" value={option.value} checked={salaryMode === option.value} onChange={() => setSalaryMode(option.value)} className="mt-0.5 h-4 w-4 accent-[#142540]" /><span><span className="block text-[11px] font-bold text-[#142540]">{option.title}</span><span className="mt-1 block text-[10px] leading-relaxed text-slate-500">{option.note}</span></span></label>)}
                </div></fieldset>

                {salaryMode === "range" ? <div className="mt-5 grid gap-4 sm:grid-cols-2"><div><label htmlFor="salary-minimum" className={labelClass}>Gaji Minimum <span className="text-rose-500">*</span></label><div className="flex h-11 items-center rounded-xl border border-slate-200 bg-slate-50 focus-within:border-[#fbbf24] focus-within:ring-2 focus-within:ring-[#fbbf24]/25"><span className="pl-3.5 text-[11px] font-bold text-slate-500">Rp</span><input id="salary-minimum" type="number" min="0" value={minimumSalary} onChange={(event) => setMinimumSalary(event.target.value)} className="h-full min-w-0 flex-1 rounded-r-xl bg-transparent px-3 text-[12px] font-semibold outline-none" /></div></div><div><label htmlFor="salary-maximum" className={labelClass}>Gaji Maksimum <span className="text-rose-500">*</span></label><div className="flex h-11 items-center rounded-xl border border-slate-200 bg-slate-50 focus-within:border-[#fbbf24] focus-within:ring-2 focus-within:ring-[#fbbf24]/25"><span className="pl-3.5 text-[11px] font-bold text-slate-500">Rp</span><input id="salary-maximum" type="number" min="0" value={maximumSalary} onChange={(event) => setMaximumSalary(event.target.value)} className="h-full min-w-0 flex-1 rounded-r-xl bg-transparent px-3 text-[12px] font-semibold outline-none" /></div></div><div className="sm:col-span-2"><label htmlFor="salary-period" className={labelClass}>Periode Pembayaran <span className="text-rose-500">*</span></label><select id="salary-period" value={salaryPeriod} onChange={(event) => setSalaryPeriod(event.target.value)} className={selectClass}><option>Per Bulan</option><option>Per Minggu</option><option>Per Proyek / Kontrak</option></select></div></div> : null}
                {salaryMode === "fixed" ? <div className="mt-5 grid gap-4 sm:grid-cols-2"><div><label htmlFor="fixed-salary" className={labelClass}>Nominal Gaji Tetap <span className="text-rose-500">*</span></label><div className="flex h-11 items-center rounded-xl border border-slate-200 bg-slate-50 focus-within:border-[#fbbf24] focus-within:ring-2 focus-within:ring-[#fbbf24]/25"><span className="pl-3.5 text-[11px] font-bold text-slate-500">Rp</span><input id="fixed-salary" type="number" min="0" value={fixedSalary} onChange={(event) => setFixedSalary(event.target.value)} className="h-full min-w-0 flex-1 rounded-r-xl bg-transparent px-3 text-[12px] font-semibold outline-none" /></div></div><div><label htmlFor="fixed-salary-period" className={labelClass}>Periode Pembayaran <span className="text-rose-500">*</span></label><select id="fixed-salary-period" value={salaryPeriod} onChange={(event) => setSalaryPeriod(event.target.value)} className={selectClass}><option>Per Bulan</option><option>Per Minggu</option><option>Per Proyek / Kontrak</option></select></div></div> : null}
                {salaryMode === "negotiable" ? <div className="mt-5 flex gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-4"><CircleHelp className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" /><div><p className="text-[11px] font-bold text-blue-950">Gaji tidak ditampilkan secara publik</p><p className="mt-1 text-[10px] leading-relaxed text-blue-900/75">Kandidat akan melihat keterangan “Gaji Kompetitif / Dapat Dinegosiasikan”. Anda dapat membicarakan kompensasi secara langsung dengan kandidat.</p></div></div> : null}
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card-float sm:p-7"><div className="mb-5 flex items-start gap-3"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700"><Gift className="h-4 w-4" /></div><div><h2 className="text-[14px] font-bold text-[#142540]">C. Benefit &amp; Fasilitas Kerja</h2><p className="mt-1 text-[11px] text-slate-500">Tandai fasilitas yang diberikan kepada karyawan.</p></div></div><div className="grid gap-2 sm:grid-cols-2">{benefits.map((benefit) => <CheckOption key={benefit} label={benefit} checked={selectedBenefits.includes(benefit)} onChange={(checked) => toggleItem(selectedBenefits, setSelectedBenefits, benefit, checked)} />)}</div><div className="mt-4"><label htmlFor="extra-benefits" className={labelClass}>Fasilitas Kerja Tambahan <span className="font-normal text-slate-400">(Opsional)</span></label><input id="extra-benefits" defaultValue="Laptop dinas Core i7, subsidi koneksi internet, pantry dengan kopi/snack gratis, area parkir kendaraan aman." placeholder="Contoh: Shuttle bus, ruang olahraga, opsi remote" className={inputClass} /></div></section>

              <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-card-float sm:flex-row sm:items-center sm:justify-between sm:p-5"><Link href="/lowongan/buat/tahap-2" className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-[#142540]"><ArrowLeft className="h-4 w-4" /> Kembali ke Tahap 2</Link><div className="flex flex-col gap-2 sm:flex-row"><button type="button" onClick={submitDraft} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50">Simpan Draf</button><button type="button" onClick={continueToReview} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#142540] px-4 py-2.5 text-[11px] font-bold text-white transition hover:bg-[#203858]">Lanjut ke Tahap 4 <ArrowRight className="h-4 w-4 text-[#fbbf24]" /></button></div></div>
              <p className="text-center text-[10px] text-slate-400 sm:text-right">Langkah 3 dari 4 · Perubahan belum disimpan ke server.</p>
            </div>

            <aside className="space-y-4 xl:sticky xl:top-24"><section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card-float"><div className="flex items-center gap-2"><div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-[#142540]"><BriefcaseBusiness className="h-4 w-4" /></div><h2 className="text-[12px] font-bold text-[#142540]">Pratinjau Kompensasi</h2></div><div className="mt-4 rounded-xl border border-slate-200 p-4"><p className="text-[10px] text-slate-500">Frontend Developer</p><p className="mt-1 text-[16px] font-extrabold text-[#142540]">{salaryDescription}</p><p className="mt-1 text-[10px] text-slate-500">{salaryMode === "negotiable" ? "Skema gaji dirahasiakan" : "Per Bulan"}</p><div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3 text-[10px] text-slate-500"><Building2 className="h-3.5 w-3.5" /> PT Nusantara Digital Teknologi</div></div><p className="mt-3 text-[10px] leading-relaxed text-slate-400">Tampilan ini memberi gambaran informasi gaji yang akan terlihat oleh kandidat.</p></section><section className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-5"><div className="flex items-start gap-3"><div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700"><FileCheck2 className="h-4 w-4" /></div><div><h2 className="text-[12px] font-bold text-emerald-950">Standar POLIRAN</h2><p className="mt-1 text-[10px] leading-relaxed text-emerald-900/70">Informasi gaji dan persyaratan disampaikan dengan transparan. Jangan mencantumkan biaya rekrutmen kepada pelamar.</p></div></div></section></aside>
          </div>
        </main>
      </div>
      {notice ? <div role="status" aria-live="polite" className="fixed bottom-4 right-4 z-50 max-w-sm rounded-xl bg-[#142540] px-4 py-3 text-[11px] font-medium text-white shadow-lg">{notice}</div> : null}
    </div>
  );
}
