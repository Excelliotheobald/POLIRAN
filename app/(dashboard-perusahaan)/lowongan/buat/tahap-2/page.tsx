"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  BriefcaseBusiness,
  Building2,
  Check,
  CheckCircle2,
  CircleHelp,
  FileText,
  LayoutDashboard,
  Lightbulb,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  UsersRound,
} from "lucide-react";

const initialResponsibilities = [
  "Mengembangkan antarmuka aplikasi web berbasis React.js dan Next.js dengan arsitektur kode bersih dan teruji.",
  "Menerjemahkan wireframe dan desain Figma ke dalam komponen UI Tailwind CSS yang responsif di desktop maupun mobile.",
  "Mengoptimalkan performa halaman, kecepatan rendering, dan kepatuhan standar aksesibilitas web (WCAG 2.1).",
  "Melakukan integrasi REST API dan GraphQL bersama tim backend developer.",
  "Berpartisipasi aktif dalam sesi code review, sprint planning, dan pengujian kualitas berkala.",
];

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Lowongan Pekerjaan", href: "/lowongan/buat", icon: BriefcaseBusiness, active: true },
  { label: "Pelamar", href: "/dashboard#pelamar", icon: UsersRound },
  { label: "Pengaturan", href: "/dashboard#pengaturan", icon: Settings },
];

export default function CreateJobDetailsPage() {
  const [description, setDescription] = useState(
    "PT Nusantara Digital Teknologi membuka kesempatan berkarir bagi Frontend Developer yang antusias dalam membangun antarmuka web modern, responsif, dan mudah diakses. Anda akan berkolaborasi erat dengan tim UI/UX designer, backend engineer, dan product manager untuk mewujudkan solusi digital terpercaya di ekosistem perkotaan dan pemerintahan digital Jawa Tengah.",
  );
  const [responsibilities, setResponsibilities] = useState(initialResponsibilities);
  const [notice, setNotice] = useState("");

  const showFrontendNotice = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 3500);
  };

  const updateResponsibility = (index: number, value: string) => {
    setResponsibilities((items) => items.map((item, itemIndex) => (itemIndex === index ? value : item)));
  };

  const removeResponsibility = (index: number) => {
    setResponsibilities((items) => (items.length > 1 ? items.filter((_, itemIndex) => itemIndex !== index) : items));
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
          <div className="flex min-w-0 items-center gap-3"><Link href="/lowongan/buat" aria-label="Kembali ke tahap pertama" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 lg:hidden"><ArrowLeft className="h-4 w-4" /></Link><div className="hidden items-center gap-2 text-[11px] text-slate-400 sm:flex"><span>Ruang Kerja</span><span>/</span><span className="text-slate-600">Lowongan Pekerjaan</span></div><p className="truncate text-[13px] font-bold text-[#142540] sm:hidden">Deskripsi &amp; Tugas</p></div>
          <div className="flex items-center gap-2 sm:gap-3"><div className="relative hidden md:block"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input aria-label="Cari" placeholder="Cari di dashboard..." className="h-9 w-56 rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-[11px] outline-none focus:border-[#fbbf24]" /></div><button type="button" aria-label="Notifikasi" className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600"><Bell className="h-4 w-4" /><span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-rose-500" /></button><div className="hidden items-center gap-2 border-l border-slate-200 pl-3 sm:flex"><div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#142540] text-white"><Building2 className="h-4 w-4" /></div><div><p className="text-[11px] font-semibold">Budi Hartono</p><p className="text-[10px] text-slate-500">HR Director</p></div></div></div>
        </header>

        <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
          <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div><div className="mb-2 hidden items-center gap-2 text-[11px] text-slate-400 sm:flex"><Link href="/dashboard" className="hover:text-[#142540]">Dashboard</Link><span>/</span><Link href="/lowongan/buat" className="hover:text-[#142540]">Manajemen Lowongan</Link><span>/</span><span className="font-semibold text-[#142540]">Buat Lowongan</span></div><h1 className="text-[24px] font-extrabold tracking-tight text-[#142540] sm:text-[28px]">Buat Lowongan Baru</h1><p className="mt-1 text-[12px] text-slate-500">Lengkapi informasi lowongan pekerjaan untuk menjangkau talenta terverifikasi POLIRAN.</p></div>
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-[10px] font-semibold text-emerald-700"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Draf baru</div>
          </div>

          <section className="mb-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-4 shadow-card-float sm:p-5" aria-label="Tahapan pembuatan lowongan">
            <div className="grid min-w-[620px] grid-cols-4 gap-3">
              {["Informasi Pekerjaan", "Deskripsi & Tugas", "Kualifikasi & Benefit", "Publikasi & Review"].map((step, index) => (
                <div key={step} className="min-w-0">
                  <div className="flex items-center gap-2"><span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${index === 0 ? "bg-emerald-600 text-white" : index === 1 ? "bg-[#142540] text-[#fbbf24] ring-4 ring-amber-100" : "bg-slate-100 text-slate-400"}`}>{index === 0 ? <Check className="h-4 w-4" /> : index + 1}</span><span className={`truncate text-[10px] font-semibold sm:text-[11px] ${index === 1 ? "text-[#142540]" : index === 0 ? "text-emerald-700" : "text-slate-400"}`}>{step}</span></div>
                  <div className={`ml-10 mt-2 h-1 rounded-full ${index === 1 ? "bg-[#142540]" : index === 0 ? "bg-emerald-500" : "bg-slate-100"}`} />
                </div>
              ))}
            </div>
          </section>

          <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
            <div className="space-y-5">
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card-float sm:p-7">
                <div className="mb-5 flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700"><FileText className="h-4 w-4" /></div><div><h2 className="text-[14px] font-bold text-[#142540]">Deskripsi Posisi &amp; Gambaran Pekerjaan <span className="text-rose-500">*</span></h2><p className="text-[11px] text-slate-500">Jelaskan peran dan tujuan posisi yang ditawarkan.</p></div></div>
                <p className="mb-3 text-[11px] leading-relaxed text-slate-500">Jelaskan gambaran umum posisi ini, tujuan pekerjaan, lingkungan kerja, atau informasi lain yang membantu kandidat memahami peran yang ditawarkan.</p>
                <textarea id="job-description-input" value={description} onChange={(event) => setDescription(event.target.value)} maxLength={2000} rows={7} placeholder="Tuliskan deskripsi lengkap posisi kerja..." aria-describedby="description-count" className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-[12px] leading-6 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#fbbf24] focus:bg-white focus:ring-2 focus:ring-[#fbbf24]/25" />
                <div className="mt-2 flex flex-col justify-between gap-1 px-1 text-[10px] sm:flex-row sm:items-center"><span className={description.trim().length >= 100 ? "font-semibold text-emerald-700" : "text-slate-400"}>{description.trim().length >= 100 ? "Deskripsi memenuhi panjang minimal." : `Tambahkan ${100 - description.trim().length} karakter agar mencapai minimal 100 karakter.`}</span><span id="description-count" className="text-slate-500"><strong className="text-[#142540]">{description.length}</strong> / 2000 karakter</span></div>
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card-float sm:p-7">
                <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="text-[14px] font-bold text-[#142540]">Tanggung Jawab Utama <span className="text-rose-500">*</span></h2><p className="mt-1 text-[11px] leading-relaxed text-slate-500">Masukkan butir-butir tanggung jawab utama secara terstruktur. Kandidat lebih mudah memahami poin-poin yang ringkas dan terfokus.</p></div><span className="w-fit rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-500">{responsibilities.length} butir</span></div>
                <div className="space-y-2.5" aria-label="Daftar tanggung jawab">
                  {responsibilities.map((responsibility, index) => (
                    <div key={`responsibility-${index}`} className="flex items-start gap-2 rounded-xl border border-slate-100 bg-slate-50 p-2.5 transition focus-within:border-amber-200 focus-within:bg-white">
                      <span className="mt-2 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#142540] text-[10px] font-bold text-white">{index + 1}</span>
                      <input value={responsibility} onChange={(event) => updateResponsibility(index, event.target.value)} aria-label={`Tanggung jawab ${index + 1}`} placeholder="Tuliskan tanggung jawab pekerjaan..." className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-[11px] leading-relaxed text-slate-700 outline-none focus:border-[#fbbf24] focus:ring-2 focus:ring-[#fbbf24]/20" />
                      <button type="button" onClick={() => removeResponsibility(index)} disabled={responsibilities.length <= 1} aria-label={`Hapus tanggung jawab ${index + 1}`} className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-30"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  ))}
                </div>
                <button type="button" onClick={() => setResponsibilities((items) => [...items, ""])} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 py-3 text-[11px] font-bold text-[#142540] transition hover:border-amber-300 hover:bg-amber-50"><Plus className="h-4 w-4" /> Tambah Butir Tanggung Jawab</button>
              </section>

              <section className="flex gap-3 rounded-2xl border border-amber-100 bg-amber-50/70 p-4"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700"><Lightbulb className="h-4 w-4" /></div><div><p className="text-[11px] font-bold text-amber-950">Tips menulis deskripsi yang jelas</p><p className="mt-1 text-[10px] leading-relaxed text-amber-900/75">Gunakan kalimat yang spesifik dan ringkas. Mulai setiap tanggung jawab dengan kata kerja agar kandidat memahami pekerjaan sehari-hari.</p></div></section>

              <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-card-float sm:flex-row sm:items-center sm:justify-between sm:p-5">
                <Link href="/lowongan/buat" className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-[#142540]"><ArrowLeft className="h-4 w-4" /> Kembali ke Tahap 1</Link>
                <div className="flex flex-col gap-2 sm:flex-row"><button type="button" onClick={() => showFrontendNotice("Tampilan draf siap. Penyimpanan akan tersedia setelah backend terhubung.")} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50">Simpan Draf</button><button type="button" onClick={() => showFrontendNotice("Tahap 3 belum tersedia. Isi tahap ini belum dikirim atau disimpan ke server.")} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#142540] px-4 py-2.5 text-[11px] font-bold text-white transition hover:bg-[#203858]">Lanjut ke Tahap 3 <ArrowRight className="h-4 w-4 text-[#fbbf24]" /></button></div>
              </div>
              <p className="text-center text-[10px] text-slate-400 sm:text-right">Langkah 2 dari 4 · Perubahan belum disimpan ke server.</p>
            </div>

            <aside className="space-y-4">
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card-float"><div className="flex items-center gap-2"><div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-[#142540]"><BriefcaseBusiness className="h-4 w-4" /></div><h2 className="text-[12px] font-bold text-[#142540]">Ringkasan Lowongan</h2></div><div className="mt-4 rounded-xl border border-slate-200 p-4"><p className="text-[12px] font-bold text-slate-800">Frontend Developer</p><p className="mt-1 text-[10px] text-slate-500">PT Nusantara Digital Teknologi</p><div className="mt-3 flex items-center gap-1.5 text-[10px] text-slate-500"><Building2 className="h-3.5 w-3.5" /> Sistem kerja dan lokasi dari Tahap 1</div><div className="mt-3 border-t border-slate-100 pt-3"><p className="text-[10px] font-semibold text-slate-600">{responsibilities.filter((item) => item.trim()).length} tanggung jawab terisi</p></div></div><p className="mt-3 text-[10px] leading-relaxed text-slate-400">Pastikan uraian pekerjaan mudah dipahami dan sesuai dengan posisi.</p></section>
              <section className="rounded-2xl border border-amber-100 bg-amber-50/70 p-5"><div className="flex items-start gap-3"><div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700"><CircleHelp className="h-4 w-4" /></div><div><h2 className="text-[12px] font-bold text-amber-950">Perlu panduan?</h2><p className="mt-1 text-[10px] leading-relaxed text-amber-900/70">Tulis tanggung jawab yang menggambarkan pekerjaan sehari-hari dan hasil yang diharapkan.</p><Link href="/dashboard#bantuan" className="mt-3 inline-flex items-center gap-1 text-[10px] font-bold text-amber-900">Pusat bantuan <ArrowRight className="h-3 w-3" /></Link></div></div></section>
            </aside>
          </div>
        </main>
      </div>
      {notice ? <div role="status" aria-live="polite" className="fixed bottom-4 right-4 z-50 max-w-sm rounded-xl bg-[#142540] px-4 py-3 text-[11px] font-medium text-white shadow-lg">{notice}</div> : null}
    </div>
  );
}
