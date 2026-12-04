"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Bell,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  CircleHelp,
  Clock3,
  ExternalLink,
  LayoutDashboard,
  MapPin,
  Search,
  Send,
  Settings,
  ShieldCheck,
  UsersRound,
  Wallet,
  X,
} from "lucide-react";

type SalaryMode = "range" | "fixed" | "negotiable";
type SalaryDetails = {
  salaryMode: SalaryMode;
  minimumSalary: string;
  maximumSalary: string;
  fixedSalary: string;
  salaryPeriod: string;
};

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Lowongan Pekerjaan", href: "/lowongan/buat", icon: BriefcaseBusiness, active: true },
  { label: "Pelamar", href: "/dashboard#pelamar", icon: UsersRound },
  { label: "Pengaturan", href: "/dashboard#pengaturan", icon: Settings },
];

const steps = ["Informasi Pekerjaan", "Deskripsi & Tanggung Jawab", "Kualifikasi & Benefit", "Publikasi & Review"];

function money(amount: string) {
  return `Rp ${Number(amount || 0).toLocaleString("id-ID")}`;
}

function PublicSalary({ details }: { details: SalaryDetails }) {
  if (details.salaryMode === "negotiable") {
    return <><p className="mt-1 text-[15px] font-extrabold text-[#142540]">Gaji Kompetitif / Dapat Dinegosiasikan</p><p className="mt-1 text-[10px] text-slate-500">Informasi gaji tidak ditampilkan secara publik.</p></>;
  }
  if (details.salaryMode === "fixed") {
    return <><p className="mt-1 text-[16px] font-extrabold text-[#142540]">{money(details.fixedSalary)}</p><p className="mt-1 text-[10px] text-slate-500">{details.salaryPeriod}</p></>;
  }
  return <><p className="mt-1 text-[16px] font-extrabold text-[#142540]">{money(details.minimumSalary)} – {money(details.maximumSalary)}</p><p className="mt-1 text-[10px] text-slate-500">{details.salaryPeriod}</p></>;
}

export default function CreateJobReviewPage() {
  const [salary, setSalary] = useState<SalaryDetails>({
    salaryMode: "range",
    minimumSalary: "5500000",
    maximumSalary: "7200000",
    fixedSalary: "6500000",
    salaryPeriod: "Per Bulan",
  });
  const [deadline, setDeadline] = useState("2026-12-15");
  const [integrityAccepted, setIntegrityAccepted] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const savedSalary = sessionStorage.getItem("poliran-job-stage-3");
    if (!savedSalary) return;

    try {
      const parsed = JSON.parse(savedSalary) as Partial<SalaryDetails>;
      if (["range", "fixed", "negotiable"].includes(parsed.salaryMode ?? "")) {
        window.setTimeout(() => {
          setSalary((current) => ({ ...current, ...parsed, salaryMode: parsed.salaryMode as SalaryMode }));
        }, 0);
      }
    } catch {
      window.setTimeout(() => {
        setNotice("Pilihan gaji tidak dapat dibaca. Silakan periksa kembali Tahap 3.");
        window.setTimeout(() => setNotice(""), 3500);
      }, 0);
    }
  }, []);

  const salarySummary = salary.salaryMode === "range"
    ? `${money(salary.minimumSalary)} – ${money(salary.maximumSalary)} / ${salary.salaryPeriod.toLowerCase().replace("per ", "")}`
    : salary.salaryMode === "fixed"
      ? `${money(salary.fixedSalary)} / ${salary.salaryPeriod.toLowerCase().replace("per ", "")}`
      : "Gaji Kompetitif / Dapat Dinegosiasikan";

  const openPublishConfirmation = () => {
    if (!integrityAccepted) {
      setNotice("Centang Pakta Integritas sebelum melanjutkan.");
      window.setTimeout(() => setNotice(""), 3500);
      return;
    }
    setConfirmOpen(true);
  };

  const closeDialog = () => {
    setConfirmOpen(false);
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#f5f7fa] text-slate-800">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex h-[76px] items-center gap-3 border-b border-slate-100 px-5"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#142540] text-[#fbbf24]"><ShieldCheck className="h-5 w-5" /></div><div><p className="text-sm font-extrabold tracking-[0.16em] text-[#142540]">POLIRAN</p><p className="text-[10px] text-slate-500">Dashboard Perusahaan</p></div></div>
        <nav className="flex-1 space-y-1 px-3 py-5" aria-label="Navigasi perusahaan"><p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">Menu utama</p>{navItems.map(({ label, href, icon: Icon, active }) => <Link key={label} href={href} aria-current={active ? "page" : undefined} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[12px] font-semibold transition ${active ? "bg-[#142540] text-white shadow-sm" : "text-slate-600 hover:bg-slate-50 hover:text-[#142540]"}`}><Icon className={`h-4 w-4 ${active ? "text-[#fbbf24]" : ""}`} />{label}</Link>)}</nav>
        <div className="m-4 rounded-2xl border border-slate-200 bg-slate-50 p-3"><div className="flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#142540]"><Building2 className="h-4 w-4" /></div><div className="min-w-0"><p className="truncate text-[11px] font-bold">PT Nusantara Digital</p><p className="text-[10px] text-slate-500">Mitra perusahaan</p></div><CheckCircle2 className="ml-auto h-4 w-4 shrink-0 text-emerald-600" /></div><Link href="/dashboard#bantuan" className="mt-3 flex items-center gap-2 border-t border-slate-200 pt-3 text-[11px] text-slate-500 hover:text-[#142540]"><CircleHelp className="h-3.5 w-3.5" /> Pusat bantuan</Link></div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-7"><div className="flex min-w-0 items-center gap-3"><Link href="/lowongan/buat/tahap-3" aria-label="Kembali ke tahap ketiga" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 lg:hidden"><ArrowLeft className="h-4 w-4" /></Link><div className="hidden items-center gap-2 text-[11px] text-slate-400 sm:flex"><span>Ruang Kerja</span><span>/</span><span className="text-slate-600">Lowongan Pekerjaan</span></div><p className="truncate text-[13px] font-bold text-[#142540] sm:hidden">Publikasi &amp; Review</p></div><div className="flex items-center gap-2 sm:gap-3"><div className="relative hidden md:block"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input aria-label="Cari" placeholder="Cari di dashboard..." className="h-9 w-56 rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-[11px] outline-none focus:border-[#fbbf24]" /></div><button type="button" aria-label="Notifikasi" className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600"><Bell className="h-4 w-4" /><span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-rose-500" /></button><div className="hidden items-center gap-2 border-l border-slate-200 pl-3 sm:flex"><div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#142540] text-white"><Building2 className="h-4 w-4" /></div><div><p className="text-[11px] font-semibold">Budi Hartono</p><p className="text-[10px] text-slate-500">HR Director</p></div></div></div></header>

        <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
          <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><div className="mb-2 hidden items-center gap-2 text-[11px] text-slate-400 sm:flex"><Link href="/dashboard" className="hover:text-[#142540]">Dashboard</Link><span>/</span><Link href="/lowongan/buat" className="hover:text-[#142540]">Manajemen Lowongan</Link><span>/</span><span className="font-semibold text-[#142540]">Buat Lowongan</span></div><h1 className="text-[24px] font-extrabold tracking-tight text-[#142540] sm:text-[28px]">Buat Lowongan Baru</h1><p className="mt-1 text-[12px] text-slate-500">Tinjau alur rekrutmen dan pratinjau lowongan sebelum dikirim untuk verifikasi.</p></div><div className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-[10px] font-semibold text-emerald-700"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Tahap akhir</div></div>

          <section className="mb-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-4 shadow-card-float sm:p-5" aria-label="Tahapan pembuatan lowongan"><div className="grid min-w-[620px] grid-cols-4 gap-3">{steps.map((step, index) => <div key={step} className="min-w-0"><div className="flex items-center gap-2"><span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${index < 3 ? "bg-emerald-600 text-white" : "bg-[#142540] text-[#fbbf24] ring-4 ring-amber-100"}`}>{index < 3 ? <Check className="h-4 w-4" /> : index + 1}</span><span className={`truncate text-[10px] font-semibold sm:text-[11px] ${index === 3 ? "text-[#142540]" : "text-emerald-700"}`}>{step}</span></div><div className={`ml-10 mt-2 h-1 rounded-full ${index < 3 ? "bg-emerald-500" : "bg-[#142540]"}`} /></div>)}</div></section>

          {submitted ? (
            <section className="mx-auto max-w-2xl rounded-2xl border border-emerald-100 bg-white p-7 text-center shadow-card-float sm:p-10"><div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600"><CheckCircle2 className="h-8 w-8" /></div><p className="mt-4 text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-700">Simulasi tampilan</p><h2 className="mt-2 text-xl font-extrabold text-[#142540]">Lowongan Siap Diajukan</h2><p className="mx-auto mt-2 max-w-md text-[12px] leading-relaxed text-slate-500">Ini hanya simulasi antarmuka. Data belum dikirim atau disimpan ke server karena integrasi backend belum tersedia.</p><Link href="/dashboard" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#142540] px-5 py-3 text-[11px] font-bold text-white">Kembali ke Manajemen Lowongan <ArrowRight className="h-4 w-4 text-[#fbbf24]" /></Link></section>
          ) : (
            <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
              <div className="space-y-5">
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card-float sm:p-7"><div className="mb-5 flex items-start gap-3"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700"><CalendarDays className="h-4 w-4" /></div><div><h2 className="text-[14px] font-bold text-[#142540]">Waktu &amp; Alur Rekrutmen</h2><p className="mt-1 text-[11px] text-slate-500">Tentukan masa penerimaan dan tahapan seleksi kandidat.</p></div></div><label htmlFor="application-deadline" className="mb-2 block text-[11px] font-semibold text-slate-700">Batas Waktu Penerimaan Lamaran <span className="text-rose-500">*</span></label><div className="relative max-w-sm"><input id="application-deadline" type="date" value={deadline} onChange={(event) => setDeadline(event.target.value)} className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-[12px] outline-none focus:border-[#fbbf24] focus:bg-white focus:ring-2 focus:ring-[#fbbf24]/25" /></div><p className="mt-2 flex items-center gap-1.5 text-[10px] text-slate-500"><Clock3 className="h-3.5 w-3.5" /> Lowongan aktif selama 30 hari ke depan. Setelah tanggal tersebut, pendaftaran ditutup otomatis.</p>
                  <div className="mt-6"><h3 className="text-[12px] font-bold text-[#142540]">Tahapan Seleksi Pelamar</h3><p className="mt-1 text-[10px] text-slate-500">Pelamar dapat memantau linimasa seleksi pada aplikasi pencari kerja.</p><div className="mt-4 space-y-3">{[{ title: "Seleksi Administrasi & Portofolio", detail: "Pemeriksaan SKCK online dan bukti sertifikasi", day: "H+3" }, { title: "Uji Koding / Technical Test Online", detail: "Frontend assessment dan pemecahan logika", day: "H+7" }, { title: "Interview HRD & Tech Lead", detail: "Tatap muka via Google Meet atau kantor cabang", day: "H+12" }, { title: "Penawaran Kerja & Onboarding", detail: "Penandatanganan PKWT dan pengenalan tim", day: "H+15" }].map((stage, index) => <div key={stage.title} className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3"><span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${index === 0 ? "bg-[#142540] text-[#fbbf24]" : "bg-white text-slate-500 ring-1 ring-slate-200"}`}>{index + 1}</span><div className="min-w-0 flex-1"><p className="text-[11px] font-semibold text-slate-800">{stage.title}</p><p className="mt-1 text-[10px] leading-relaxed text-slate-500">{stage.detail}</p></div><span className="rounded-full bg-white px-2 py-1 text-[9px] font-bold text-slate-500">{stage.day}</span></div>)}</div></div>
                  <div className="mt-6 border-t border-slate-100 pt-5"><h3 className="text-[12px] font-bold text-[#142540]">Penanggung Jawab (PIC Rekrutmen)</h3><div className="mt-3 flex items-center gap-3 rounded-xl border border-slate-100 p-3"><div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#142540] text-[11px] font-bold text-white">RP</div><div className="min-w-0 flex-1"><p className="truncate text-[11px] font-bold text-slate-800">Rizky Pratama Adinegoro</p><p className="text-[10px] text-slate-500">HR Talent Acquisition Lead</p></div><span className="rounded-full bg-slate-100 px-2 py-1 text-[9px] font-semibold text-slate-500">Hanya verifikator</span></div></div>
                </section>

                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card-float sm:p-7"><div className="mb-4 flex items-start gap-3"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"><ShieldCheck className="h-4 w-4" /></div><div><h2 className="text-[14px] font-bold text-[#142540]">Verifikasi Mitra &amp; Pakta Kepatuhan</h2><p className="mt-1 text-[10px] text-slate-500">Data verifikasi perusahaan yang akan disertakan saat peninjauan.</p></div></div><div className="grid gap-3 sm:grid-cols-2"><div className="rounded-xl bg-slate-50 p-3"><p className="text-[9px] font-semibold uppercase tracking-wide text-slate-400">Nomor Induk Berusaha</p><p className="mt-1 text-[11px] font-bold text-slate-700">1289000348211</p></div><div className="rounded-xl bg-slate-50 p-3"><p className="text-[9px] font-semibold uppercase tracking-wide text-slate-400">Status Mitra</p><p className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700"><BadgeCheck className="h-3.5 w-3.5" /> Terverifikasi</p></div></div><label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50/60 p-4"><input id="integrity" type="checkbox" checked={integrityAccepted} onChange={(event) => setIntegrityAccepted(event.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-emerald-700" /><span><span className="block text-[11px] font-bold text-emerald-950">Pakta Integritas Rekrutmen Bebas Pungutan &amp; Upah Layak</span><span className="mt-1 block text-[10px] leading-relaxed text-emerald-900/75">Perusahaan menyatakan tidak memungut biaya formulir, seragam, pelatihan, atau penempatan dari pelamar.</span></span></label></section>

                <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-card-float sm:flex-row sm:items-center sm:justify-between sm:p-5"><Link href="/lowongan/buat/tahap-3" className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-[#142540]"><ArrowLeft className="h-4 w-4" /> Kembali ke Tahap 3</Link><div className="flex flex-col gap-2 sm:flex-row"><button type="button" onClick={() => setNotice("Tampilan draf siap. Penyimpanan akan tersedia setelah backend terhubung.")} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50">Simpan Draf</button><button type="button" onClick={openPublishConfirmation} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#142540] px-4 py-2.5 text-[11px] font-bold text-white transition hover:bg-[#203858]">Publikasikan Lowongan <Send className="h-4 w-4 text-[#fbbf24]" /></button></div></div>
              </div>

              <aside className="space-y-4 xl:sticky xl:top-24"><section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card-float"><div className="flex items-center justify-between bg-[#142540] px-4 py-3 text-white"><span className="text-[10px] font-bold tracking-[0.12em]">PRATINJAU LOWONGAN</span><span className="rounded-full bg-white/10 px-2 py-1 text-[8px] font-semibold text-emerald-200">PORTAL POLIRAN</span></div><div className="p-4"><div className="flex items-start justify-between gap-2"><div><p className="text-[14px] font-extrabold text-[#142540]">Frontend Developer</p><p className="mt-1 text-[10px] text-slate-500">PT Nusantara Digital Teknologi</p></div><span className="rounded-lg bg-amber-50 px-2 py-1 text-[9px] font-bold text-amber-700">PLR-2026-0924</span></div><div className="mt-4 flex flex-wrap gap-2 text-[9px] text-slate-600"><span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1"><BriefcaseBusiness className="h-3 w-3" /> Penuh waktu · WFO</span><span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1"><MapPin className="h-3 w-3" /> Semarang</span></div><div className="mt-4 rounded-xl bg-slate-50 p-3"><div className="flex items-center gap-1.5 text-[9px] font-semibold text-slate-500"><Wallet className="h-3 w-3" /> Estimasi Gaji Pokok &amp; Tunjangan</div><PublicSalary details={salary} /></div><div className="mt-4"><p className="text-[10px] font-bold text-slate-700">Ringkasan Deskripsi</p><p className="mt-1 line-clamp-4 text-[9px] leading-relaxed text-slate-500">Bertanggung jawab membangun dan memelihara aplikasi web portal digital interaktif menggunakan ekosistem modern React dan Tailwind CSS. Berkolaborasi dengan tim Backend dan UI/UX Designer.</p></div><div className="mt-4"><p className="text-[10px] font-bold text-slate-700">Keahlian &amp; Skill Utama</p><div className="mt-2 flex flex-wrap gap-1.5">{["React.js", "Next.js", "Tailwind CSS", "TypeScript", "RESTful API"].map((skill) => <span key={skill} className="rounded-md border border-slate-200 px-2 py-1 text-[8px] font-medium text-slate-600">{skill}</span>)}</div></div><div className="mt-4 border-t border-slate-100 pt-3"><p className="text-[10px] font-bold text-slate-700">Benefit &amp; Fasilitas</p><ul className="mt-2 space-y-1.5 text-[9px] text-slate-600"><li className="flex gap-1.5"><Check className="h-3 w-3 text-emerald-600" /> BPJS Kesehatan &amp; Ketenagakerjaan</li><li className="flex gap-1.5"><Check className="h-3 w-3 text-emerald-600" /> Laptop kerja dan tunjangan makan</li><li className="flex gap-1.5"><Check className="h-3 w-3 text-emerald-600" /> Bonus kinerja &amp; THR</li></ul></div><button type="button" onClick={() => setNotice("Pratinjau ini hanya tampilan. Tombol lamaran belum terhubung ke sistem.")} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#142540] py-2.5 text-[10px] font-bold text-white">Lamar Sekarang (Pratinjau) <ExternalLink className="h-3 w-3" /></button><p className="mt-2 text-center text-[8px] leading-relaxed text-slate-400">Tombol ini hanya contoh tampilan untuk pencari kerja.</p></div></section><section className="rounded-2xl border border-amber-100 bg-amber-50/70 p-4"><p className="text-[10px] font-bold text-amber-950">Sebelum dipublikasikan</p><p className="mt-1 text-[9px] leading-relaxed text-amber-900/70">Periksa kembali tanggal, tahapan seleksi, dan skema gaji yang akan dilihat kandidat.</p></section></aside>
            </div>
          )}
        </main>
      </div>

      {confirmOpen ? <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b1728]/55 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setConfirmOpen(false); }}><section role="dialog" aria-modal="true" aria-labelledby="publish-title" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"><div className="flex items-start justify-between gap-4"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700"><Send className="h-5 w-5" /></div><button type="button" onClick={() => setConfirmOpen(false)} aria-label="Tutup dialog" className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"><X className="h-4 w-4" /></button></div><h2 id="publish-title" className="mt-4 text-[16px] font-extrabold text-[#142540]">Konfirmasi Pengajuan Publikasi</h2><p className="mt-2 text-[11px] leading-relaxed text-slate-500">Lowongan “Frontend Developer” di PT Nusantara Digital Teknologi akan diajukan untuk verifikasi POLIRAN.</p><div className="mt-4 space-y-2 rounded-xl bg-slate-50 p-3 text-[10px] text-slate-600"><p className="flex justify-between gap-4"><span>Batas pendaftaran</span><strong className="text-slate-800">{deadline ? new Date(`${deadline}T00:00:00`).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : "Belum ditentukan"}</strong></p><p className="flex justify-between gap-4"><span>Skema gaji</span><strong className="text-right text-slate-800">{salarySummary}</strong></p><p className="flex justify-between gap-4"><span>Pakta integritas</span><strong className="text-emerald-700">Disetujui</strong></p></div><div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><button type="button" onClick={() => setConfirmOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-[10px] font-semibold text-slate-600 hover:bg-slate-50">Batal &amp; Cek Kembali</button><button type="button" onClick={closeDialog} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#142540] px-4 py-2.5 text-[10px] font-bold text-white hover:bg-[#203858]">Simulasikan Pengajuan <Send className="h-3.5 w-3.5 text-[#fbbf24]" /></button></div><p className="mt-3 text-center text-[9px] text-slate-400">Simulasi frontend saja; tidak mengirim data.</p></section></div> : null}
      {notice ? <div role="status" aria-live="polite" className="fixed bottom-4 right-4 z-50 max-w-sm rounded-xl bg-[#142540] px-4 py-3 text-[11px] font-medium text-white shadow-lg">{notice}</div> : null}
    </div>
  );
}
