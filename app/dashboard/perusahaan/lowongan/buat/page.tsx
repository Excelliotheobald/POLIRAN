"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  BriefcaseBusiness,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  FileText,
  LayoutDashboard,
  MapPin,
  Minus,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  UsersRound,
} from "lucide-react";

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Lowongan Pekerjaan", href: "/lowongan/buat", icon: BriefcaseBusiness, active: true },
  { label: "Pelamar", href: "/dashboard#pelamar", icon: UsersRound },
  { label: "Pengaturan", href: "/dashboard#pengaturan", icon: Settings },
];

const fieldClass =
  "h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-[13px] text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#fbbf24] focus:bg-white focus:ring-2 focus:ring-[#fbbf24]/25";
const labelClass = "mb-2 block text-[12px] font-semibold text-slate-700";

function SelectField({
  id,
  label,
  icon: Icon,
  children,
  required = false,
}: {
  id: string;
  label: string;
  icon?: typeof BriefcaseBusiness;
  children: ReactNode;
  required?: boolean;
}) {
  return (
    <div>
      <label className={labelClass} htmlFor={id}>
        {label} {required ? <span className="text-rose-500">*</span> : null}
      </label>
      <div className="relative">
        {Icon ? <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /> : null}
        <select id={id} className={`${fieldClass} appearance-none ${Icon ? "pl-10" : "pr-10"}`} defaultValue="">
          {children}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      </div>
    </div>
  );
}

export default function CreateJobPage() {
  const [quota, setQuota] = useState(2);
  const [workSystem, setWorkSystem] = useState("WFO");
  const [jobTitle, setJobTitle] = useState("");
  const [notice, setNotice] = useState("");

  const showFrontendNotice = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 3500);
  };

  return (
    <div className="min-h-screen bg-[#f5f7fa] text-slate-800">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex h-[76px] items-center gap-3 border-b border-slate-100 px-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#142540] text-[#fbbf24]"><ShieldCheck className="h-5 w-5" /></div>
          <div><p className="text-sm font-extrabold tracking-[0.16em] text-[#142540]">POLIRAN</p><p className="text-[10px] text-slate-500">Dashboard Perusahaan</p></div>
        </div>
        <nav className="flex-1 space-y-1 px-3 py-5" aria-label="Navigasi perusahaan">
          <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">Menu utama</p>
          {navItems.map(({ label, href, icon: Icon, active }) => (
            <Link key={label} href={href} aria-current={active ? "page" : undefined} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[12px] font-semibold transition ${active ? "bg-[#142540] text-white shadow-sm" : "text-slate-600 hover:bg-slate-50 hover:text-[#142540]"}`}>
              <Icon className={`h-4 w-4 ${active ? "text-[#fbbf24]" : ""}`} />{label}
            </Link>
          ))}
        </nav>
        <div className="m-4 rounded-2xl border border-slate-200 bg-slate-50 p-3">
          <div className="flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#142540]"><Building2 className="h-4 w-4" /></div><div className="min-w-0"><p className="truncate text-[11px] font-bold">PT Nusantara Digital</p><p className="text-[10px] text-slate-500">Mitra perusahaan</p></div><CheckCircle2 className="ml-auto h-4 w-4 shrink-0 text-emerald-600" /></div>
          <Link href="/dashboard#bantuan" className="mt-3 flex items-center gap-2 border-t border-slate-200 pt-3 text-[11px] text-slate-500 hover:text-[#142540]"><CircleHelp className="h-3.5 w-3.5" /> Pusat bantuan</Link>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <Link href="/dashboard" aria-label="Kembali ke dashboard" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 lg:hidden"><ArrowLeft className="h-4 w-4" /></Link>
            <div className="hidden items-center gap-2 text-[11px] text-slate-400 sm:flex"><span>Ruang Kerja</span><span>/</span><span className="text-slate-600">Lowongan Pekerjaan</span></div>
            <p className="truncate text-[13px] font-bold text-[#142540] sm:hidden">Buat Lowongan</p>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="relative hidden md:block"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input aria-label="Cari" placeholder="Cari di dashboard..." className="h-9 w-56 rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-[11px] outline-none focus:border-[#fbbf24]" /></div>
            <button type="button" aria-label="Notifikasi" className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600"><Bell className="h-4 w-4" /><span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-rose-500" /></button>
            <div className="hidden items-center gap-2 border-l border-slate-200 pl-3 sm:flex"><div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#142540] text-white"><Building2 className="h-4 w-4" /></div><div><p className="text-[11px] font-semibold">Budi Hartono</p><p className="text-[10px] text-slate-500">HR Director</p></div></div>
          </div>
        </header>

        <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
          <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="mb-2 hidden items-center gap-2 text-[11px] text-slate-400 sm:flex"><Link href="/dashboard" className="hover:text-[#142540]">Dashboard</Link><span>/</span><span>Manajemen Lowongan</span><span>/</span><span className="font-semibold text-[#142540]">Buat Lowongan</span></div>
              <h1 className="text-[24px] font-extrabold tracking-tight text-[#142540] sm:text-[28px]">Buat Lowongan Pekerjaan</h1>
              <p className="mt-1 text-[12px] text-slate-500">Lengkapi informasi dasar untuk mulai mencari kandidat yang tepat.</p>
            </div>
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-[10px] font-semibold text-emerald-700"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Draf baru</div>
          </div>

          <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-card-float sm:p-5" aria-label="Tahapan pembuatan lowongan">
            <div className="grid grid-cols-3 gap-2 sm:gap-4">
              {["Informasi Pokok", "Deskripsi & Tanggung Jawab", "Persyaratan & Publikasi"].map((step, index) => (
                <div key={step} className="flex items-center gap-2 sm:gap-3">
                  <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${index === 0 ? "bg-[#142540] text-[#fbbf24]" : "bg-slate-100 text-slate-400"}`}>{index === 0 ? <Check className="h-3.5 w-3.5" /> : index + 1}</span>
                  <span className={`text-[10px] font-semibold sm:text-[12px] ${index === 0 ? "text-[#142540]" : "text-slate-400"}`}>{step}</span>
                  {index < 2 ? <span className="ml-auto hidden h-px flex-1 bg-slate-200 sm:block" /> : null}
                </div>
              ))}
            </div>
          </section>

          <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card-float">
              <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-7">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700"><FileText className="h-4 w-4" /></div>
                <div><h2 className="text-[14px] font-bold text-[#142540]">Informasi Pokok &amp; Penempatan Kerja</h2><p className="text-[11px] text-slate-500">Bagian 1 dari 3 · Informasi posisi dan lokasi kerja</p></div>
              </div>
              <div className="space-y-7 px-5 py-6 sm:px-7">
                <div className="grid gap-5 md:grid-cols-2">
                  <div className="md:col-span-2"><label className={labelClass} htmlFor="position-title">Nama Posisi Pekerjaan <span className="text-rose-500">*</span></label><input id="position-title" value={jobTitle} onChange={(event) => setJobTitle(event.target.value)} placeholder="Contoh: Staff Administrasi & Operasional" className={fieldClass} /><p className="mt-1.5 text-[10px] text-slate-400">Gunakan nama posisi yang jelas dan mudah dipahami pencari kerja.</p></div>
                  <SelectField id="job-category" label="Kategori Pekerjaan" icon={BriefcaseBusiness} required><option value="" disabled>Pilih kategori pekerjaan</option><option>Teknologi Informasi &amp; Digital</option><option>Manufaktur &amp; Produksi Pabrik</option><option>Logistik, Pergudangan &amp; Transportasi</option><option>Administrasi &amp; Operasional Kantor</option><option>Keamanan &amp; Keselamatan Kerja (K3)</option><option>Perhotelan, Pariwisata &amp; F&amp;B</option></SelectField>
                  <SelectField id="job-subcategory" label="Subkategori Pekerjaan" icon={BriefcaseBusiness}><option value="">Pilih subkategori</option><option>Web Development &amp; Frontend</option><option>Mobile App Development (Android/iOS)</option><option>Quality Assurance &amp; Software Tester</option><option>UI/UX Design &amp; Product Research</option><option>Technical Support &amp; IT Networking</option></SelectField>
                  <div><label className={labelClass} htmlFor="job-quota">Jumlah Tenaga Kerja Dibutuhkan <span className="text-rose-500">*</span></label><div className="flex h-12 items-center rounded-xl border border-slate-200 bg-slate-50"><button type="button" aria-label="Kurangi jumlah" onClick={() => setQuota((value) => Math.max(1, value - 1))} className="flex h-full w-12 items-center justify-center text-slate-500 hover:text-[#142540]"><Minus className="h-4 w-4" /></button><span id="job-quota" className="flex-1 text-center text-[13px] font-bold">{quota} orang</span><button type="button" aria-label="Tambah jumlah" onClick={() => setQuota((value) => value + 1)} className="flex h-full w-12 items-center justify-center text-slate-500 hover:text-[#142540]"><Plus className="h-4 w-4" /></button></div></div>
                  <SelectField id="employment-type" label="Jenis Kontrak Pekerjaan" icon={FileText} required><option value="" disabled>Pilih jenis kontrak</option><option>Penuh Waktu (Full-time)</option><option>Paruh Waktu (Part-time)</option><option>Kontrak PKWT (Fixed Contract)</option><option>Magang Bersertifikat (Internship)</option><option>Harian Lepas (Freelance)</option></SelectField>
                  <SelectField id="experience-level" label="Level Posisi" icon={UsersRound}><option value="">Pilih level posisi</option><option>Entry Level (0 - 1 Tahun)</option><option>Junior Associate</option><option>Mid-Level (1 - 3 Tahun)</option><option>Senior Specialist (3 - 5 Tahun)</option><option>Lead / Supervisor (&gt; 5 Tahun)</option></SelectField>
                  <fieldset><legend className={labelClass}>Sistem Kerja <span className="text-rose-500">*</span></legend><div className="grid h-12 grid-cols-3 gap-2">{[{ id: "WFO", label: "WFO" }, { id: "Hybrid", label: "Hybrid" }, { id: "WFH", label: "Remote" }].map((system) => <button key={system.id} type="button" aria-pressed={workSystem === system.id} onClick={() => setWorkSystem(system.id)} className={`rounded-xl border px-2 text-[11px] font-semibold transition ${workSystem === system.id ? "border-[#142540] bg-[#142540] text-white" : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300"}`}>{workSystem === system.id ? <CheckCircle2 className="mr-1 inline h-3.5 w-3.5 text-[#fbbf24]" /> : null}{system.label}</button>)}</div></fieldset>
                </div>

                <div className="border-t border-slate-100 pt-6">
                  <div className="mb-4 flex items-center gap-2"><MapPin className="h-4 w-4 text-amber-600" /><div><h3 className="text-[13px] font-bold text-[#142540]">Penempatan Lokasi Kerja</h3><p className="text-[10px] text-slate-500">Tentukan lokasi utama untuk posisi ini.</p></div></div>
                  <div className="grid gap-5 md:grid-cols-2">
                    <SelectField id="job-province" label="Provinsi Penempatan" required><option value="" disabled>Pilih provinsi</option><option>Jawa Tengah</option><option>DKI Jakarta</option><option>Jawa Barat</option><option>Jawa Timur</option><option>D.I. Yogyakarta</option></SelectField>
                    <SelectField id="job-city" label="Kabupaten / Kota" required><option value="" disabled>Pilih kabupaten / kota</option><option>Kota Semarang</option><option>Kab. Semarang (Ungaran)</option><option>Kota Surakarta (Solo)</option><option>Kab. Kendal</option><option>Kab. Demak</option></SelectField>
                    <div className="md:col-span-2"><label className={labelClass} htmlFor="job-address">Alamat Lengkap Kantor / Lokasi Kerja <span className="text-rose-500">*</span></label><textarea id="job-address" rows={3} placeholder="Masukkan alamat kantor atau lokasi kerja" className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-[13px] text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#fbbf24] focus:bg-white focus:ring-2 focus:ring-[#fbbf24]/25" /><p className="mt-1.5 text-[10px] text-slate-400">Wajib diisi untuk sistem kerja WFO.</p></div>
                  </div>
                </div>
              </div>
              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
                <Link href="/dashboard" className="inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-[11px] font-semibold text-slate-500 hover:bg-white hover:text-[#142540]"><ArrowLeft className="h-4 w-4" /> Kembali ke manajemen lowongan</Link>
                <div className="flex flex-col gap-2 sm:flex-row"><button type="button" onClick={() => showFrontendNotice("Tampilan draf siap. Penyimpanan akan tersedia setelah backend terhubung.")} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50">Simpan Draf</button><Link href="/lowongan/buat/tahap-2" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#142540] px-4 py-2.5 text-[11px] font-bold text-white transition hover:bg-[#203858]">Lanjut ke Tahap 2 <ArrowRight className="h-4 w-4 text-[#fbbf24]" /></Link></div>
              </div>
            </section>

            <aside className="space-y-4">
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card-float"><div className="flex items-center gap-2"><div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-[#142540]"><BriefcaseBusiness className="h-4 w-4" /></div><h2 className="text-[12px] font-bold text-[#142540]">Pratinjau Lowongan</h2></div><div className="mt-4 rounded-xl border border-slate-200 p-4"><p className="text-[13px] font-bold text-slate-800">{jobTitle || "Nama Posisi Pekerjaan"}</p><p className="mt-1 text-[10px] text-slate-500">PT Nusantara Digital Teknologi</p><div className="mt-3 flex flex-wrap gap-2"><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[9px] font-semibold text-slate-600">{workSystem === "WFH" ? "Remote" : workSystem}</span><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[9px] font-semibold text-slate-600">{quota} orang</span></div><div className="mt-4 flex items-center gap-1.5 text-[10px] text-slate-500"><MapPin className="h-3.5 w-3.5" /> Lokasi kerja akan ditampilkan di sini</div></div><p className="mt-3 text-[10px] leading-relaxed text-slate-400">Pratinjau ini membantu Anda melihat ringkasan informasi posisi.</p></section>
              <section className="rounded-2xl border border-amber-100 bg-amber-50/70 p-5"><div className="flex items-start gap-3"><div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700"><CircleHelp className="h-4 w-4" /></div><div><h2 className="text-[12px] font-bold text-amber-950">Tips membuat lowongan</h2><p className="mt-1 text-[10px] leading-relaxed text-amber-900/70">Gunakan nama posisi dan lokasi yang spesifik agar pencari kerja lebih mudah menemukan lowongan Anda.</p><Link href="/dashboard#bantuan" className="mt-3 inline-flex items-center gap-1 text-[10px] font-bold text-amber-900">Lihat panduan <ArrowRight className="h-3 w-3" /></Link></div></div></section>
            </aside>
          </div>
        </main>
      </div>
      {notice ? <div role="status" aria-live="polite" className="fixed bottom-4 right-4 z-50 max-w-sm rounded-xl bg-[#142540] px-4 py-3 text-[11px] font-medium text-white shadow-lg">{notice}</div> : null}
    </div>
  );
}
