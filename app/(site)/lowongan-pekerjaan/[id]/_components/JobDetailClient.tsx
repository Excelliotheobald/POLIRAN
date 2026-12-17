"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Bookmark, BriefcaseBusiness, Building2, CalendarDays, Check, CheckCircle2, CircleDot, Clock3, FileText, GraduationCap, MapPin, Send, Share2, Wallet, X } from "lucide-react";
import { toast } from "sonner";
import { useJobBookmarks, useViewerAccess, type Job } from "@/lib/jobs";
import { formatSalary, shortEmploymentLabel, workSystemLabel } from "@/lib/job-options";

type Company = { displayName: string; logoImage: string | null; sector: string; city: string; province: string; fullAddress: string; companyDescription: string | null };
type JobDetail = {
  id: string; title: string; company: Company; category: string; subcategory: string | null; quota: number;
  employmentType: string; experienceLevel: string | null; experience: string | null; workSystem: string;
  province: string; city: string; address: string; description: string; responsibilities: string[];
  education: string | null; studyField: string | null; documents: string[]; skills: string[];
  cvRequirement: "REQUIRED" | "OPTIONAL"; portfolioRequirement: "REQUIRED" | "OPTIONAL";
  mandatoryRequirements: string | null; optionalRequirements: string | null; salaryMode: string;
  minimumSalary: number | null; maximumSalary: number | null; fixedSalary: number | null; salaryPeriod: string | null;
  benefits: string[]; extraBenefits: string | null; selectionStages: unknown; deadline: string | null;
};
type SelectionStage = { title?: string; detail?: string; days?: string | number };
type SimilarJob = { id: string; title: string; company: string; employmentType: string; workSystem: string; city: string; province: string };

function asStages(value: unknown): SelectionStage[] { return Array.isArray(value) ? value.filter((item): item is SelectionStage => !!item && typeof item === "object") : []; }
function initials(name: string) {
  const words = name.split(/\s+/).filter(Boolean).filter((word) => !/^(pt|cv|tbk|ud)$/i.test(word));
  return words.length > 1 ? `${words[0][0]}${words[1][0]}`.toUpperCase() : (words[0] ?? "P").slice(0, 3).toUpperCase();
}
function formatDate(value: string | null) { return value ? new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" }).format(new Date(value)) : "Belum ditentukan"; }
function daysRemaining(value: string | null) {
  if (!value) return null;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const deadline = new Date(value); deadline.setHours(0, 0, 0, 0);
  return Math.ceil((deadline.getTime() - today.getTime()) / 86_400_000);
}
function SectionHeading({ children }: { children: React.ReactNode }) { return <div className="flex items-center gap-3"><span className="h-6 w-1.5 rounded-full bg-[#132238]" aria-hidden="true" /><h2 className="text-xl font-semibold tracking-tight text-[#0b1c30] sm:text-2xl">{children}</h2></div>; }
function readUpload(file: File) {
  return new Promise<{ name: string; dataUrl: string }>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === "string" ? resolve({ name: file.name, dataUrl: reader.result }) : reject(new Error("invalid-file"));
    reader.onerror = () => reject(new Error("read-failed"));
    reader.readAsDataURL(file);
  });
}

export default function JobDetailClient({ id }: { id: string }) {
  const router = useRouter();
  const access = useViewerAccess();
  const { bookmarkedIds, toggleBookmark } = useJobBookmarks(access.role === "JOB_SEEKER");
  const [job, setJob] = useState<JobDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [applyOpen, setApplyOpen] = useState(false);
  const [coverNote, setCoverNote] = useState("");
  const [cvFile, setCvFile] = useState<{ name: string; dataUrl: string } | null>(null);
  const [portfolioFile, setPortfolioFile] = useState<{ name: string; dataUrl: string } | null>(null);
  const [applying, setApplying] = useState(false);
  const [appliedStatus, setAppliedStatus] = useState<string | null>(null);
  const [similarJobs, setSimilarJobs] = useState<SimilarJob[] | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/jobs/${id}`, { cache: "no-store", signal: controller.signal })
      .then(async (res) => { if (!res.ok) throw new Error(String(res.status)); return res.json() as Promise<{ job: JobDetail }>; })
      .then((data) => setJob(data.job))
      .catch(() => { if (!controller.signal.aborted) setNotFound(true); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [id]);

  useEffect(() => {
    if (!job || access.state === "loading" || access.state === "company" || access.state === "other") return;
    const key = `poliran-viewed-${job.id}`;
    try { if (window.sessionStorage.getItem(key)) return; window.sessionStorage.setItem(key, "1"); } catch { return; }
    fetch(`/api/jobs/${job.id}/view`, { method: "POST" }).catch(() => {});
  }, [job, access.state]);

  useEffect(() => {
    if (!job || access.state !== "job-seeker-complete") return;
    const controller = new AbortController();
    fetch(`/api/applications?jobId=${job.id}`, { cache: "no-store", signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { application?: { status?: string } | null } | null) => setAppliedStatus(data?.application?.status ?? null))
      .catch(() => {});
    return () => controller.abort();
  }, [job, access.state]);

  useEffect(() => {
    if (!applyOpen) return;
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") setApplyOpen(false); };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [applyOpen]);

  useEffect(() => {
    if (!job) return;
    const controller = new AbortController();
    fetch(`/api/jobs/${job.id}/similar`, { cache: "no-store", signal: controller.signal })
      .then((res) => (res.ok ? res.json() : { jobs: [] }))
      .then((data: { jobs?: SimilarJob[] }) => setSimilarJobs(Array.isArray(data.jobs) ? data.jobs : []))
      .catch(() => { if (!controller.signal.aborted) setSimilarJobs([]); });
    return () => controller.abort();
  }, [job]);

  const handleToggleBookmark = () => {
    if (!job || access.state === "loading" || access.previewOnly) return;
    if (access.state === "guest") { toast.error("Masuk sebagai pelamar untuk menyimpan lowongan."); router.push("/login/pelamar"); return; }
    if (access.state === "job-seeker-incomplete") { toast.error("Lengkapi profil terlebih dahulu untuk menyimpan lowongan."); router.push("/lengkapi-profil"); return; }
    toggleBookmark({ id: job.id, title: job.title, company: job.company.displayName, companyLogo: job.company.logoImage, location: job.city, employment: shortEmploymentLabel(job.employmentType), experience: job.experience ?? job.experienceLevel ?? "", category: job.category, workSystem: workSystemLabel(job.workSystem), salary: "", deadline: job.deadline?.slice(0, 10) ?? "" } satisfies Job);
  };

  const handleShare = async () => {
    if (!job) return;
    try {
      if (navigator.share) await navigator.share({ title: job.title, text: `${job.title} di ${job.company.displayName}`, url: window.location.href });
      else { await navigator.clipboard.writeText(window.location.href); toast.success("Tautan lowongan disalin."); }
    } catch (error) { if (!(error instanceof DOMException && error.name === "AbortError")) toast.error("Tautan belum dapat dibagikan."); }
  };

  const submitApplication = async () => {
    if (!job || applying) return;
    setApplying(true);
    try {
      const res = await fetch("/api/applications", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ jobId: job.id, coverNote, cvFile, portfolioFile }) });
      const data = await res.json().catch(() => null);
      if (!res.ok) { toast.error(data?.error ?? "Lamaran belum bisa dikirim."); return; }
      setAppliedStatus(data.application?.status ?? "SUBMITTED"); setApplyOpen(false); setCoverNote(""); setCvFile(null); setPortfolioFile(null); toast.success("Lamaran berhasil dikirim.");
    } catch { toast.error("Koneksi bermasalah. Lamaran belum terkirim."); } finally { setApplying(false); }
  };

  if (loading) return <main className="min-h-screen bg-[#f8f9ff] pt-20" aria-busy="true" aria-label="Memuat detail lowongan"><div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"><div className="animate-pulse space-y-6"><div className="h-5 w-64 rounded bg-[#dce9ff]" /><div className="h-52 rounded-xl bg-white" /><div className="grid grid-cols-2 gap-4 sm:grid-cols-4"><div className="h-28 rounded-xl bg-white" /><div className="h-28 rounded-xl bg-white" /><div className="h-28 rounded-xl bg-white" /><div className="h-28 rounded-xl bg-white" /></div></div></div></main>;

  if (notFound || !job) return <main className="min-h-screen bg-[#f8f9ff] pt-20"><section className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6 lg:px-8"><h1 className="text-2xl font-bold text-[#0b1c30]">Lowongan tidak ditemukan</h1><p className="mt-2 text-sm leading-6 text-[#44474d]">Lowongan ini mungkin sudah ditutup atau belum dipublikasikan.</p><Link href="/lowongan-pekerjaan" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#132238] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#000b1f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbf24] focus-visible:ring-offset-2"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Kembali ke lowongan</Link></section></main>;

  const salaryMode = (job.salaryMode === "FIXED" || job.salaryMode === "NEGOTIABLE" ? job.salaryMode : "RANGE") as "RANGE" | "FIXED" | "NEGOTIABLE";
  const salary = formatSalary(salaryMode, salaryMode === "FIXED" ? job.fixedSalary ?? job.minimumSalary : job.minimumSalary, job.maximumSalary, job.salaryPeriod);
  const stages = asStages(job.selectionStages);
  const isBookmarked = bookmarkedIds.has(job.id);
  const deadlineRemaining = daysRemaining(job.deadline);
  const deadlinePassed = deadlineRemaining !== null && deadlineRemaining < 0;
  const isPreviewOnly = access.previewOnly;
  const callbackUrl = `/lowongan-pekerjaan/${job.id}`;
  const benefitItems = [...job.benefits, ...(job.extraBenefits ? [job.extraBenefits] : [])];

  const applyAction = access.state === "loading" ? <div className="h-12 animate-pulse rounded-lg bg-[#dce9ff]" aria-hidden="true" />
    : access.state === "guest" ? <Link href={`/login/pelamar?callbackUrl=${encodeURIComponent(callbackUrl)}`} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#132238] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#000b1f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbf24] focus-visible:ring-offset-2"><Send className="h-4 w-4" aria-hidden="true" /> Masuk untuk melamar</Link>
    : access.state === "job-seeker-incomplete" ? <Link href="/lengkapi-profil" className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#132238] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#000b1f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbf24] focus-visible:ring-offset-2"><Send className="h-4 w-4" aria-hidden="true" /> Lengkapi profil untuk melamar</Link>
    : access.state === "job-seeker-complete" ? appliedStatus ? <button type="button" disabled className="inline-flex min-h-12 w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg bg-emerald-700 px-5 py-3 text-sm font-semibold text-white"><Check className="h-4 w-4" aria-hidden="true" /> Sudah melamar</button>
    : deadlinePassed ? <button type="button" disabled className="inline-flex min-h-12 w-full cursor-not-allowed items-center justify-center rounded-lg bg-slate-300 px-5 py-3 text-sm font-semibold text-slate-600">Pendaftaran ditutup</button>
    : <button type="button" onClick={() => setApplyOpen(true)} className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#132238] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#000b1f] active:translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbf24] focus-visible:ring-offset-2"><Send className="h-4 w-4" aria-hidden="true" /> Lamar sekarang</button>
    : access.state === "company" ? <Link href="/dashboard/perusahaan" className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#132238] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#000b1f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbf24] focus-visible:ring-offset-2">Ke dashboard perusahaan <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
    : <p className="rounded-lg bg-[#eff4ff] p-3 text-center text-sm font-semibold text-[#39475f]">Akun ini tidak dapat melamar pekerjaan.</p>;

  return <main className="min-h-screen bg-[#f8f9ff] pt-20 text-[#0b1c30]">
    <div className="bg-[#eff4ff]"><div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8"><nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 overflow-x-auto whitespace-nowrap text-xs font-medium text-[#44474d]"><Link href="/" className="transition hover:text-[#132238] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbf24]">Beranda</Link><span aria-hidden="true">›</span><Link href="/lowongan-pekerjaan" className="transition hover:text-[#132238] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbf24]">Cari lowongan</Link><span aria-hidden="true">›</span><span>{job.category}</span><span aria-hidden="true">›</span><span className="truncate font-semibold text-[#0b1c30]">{job.title}</span></nav><Link href="/lowongan-pekerjaan" className="inline-flex min-h-11 shrink-0 items-center gap-2 text-xs font-semibold text-[#132238] transition hover:text-[#785a00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbf24]"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Kembali ke daftar lowongan</Link></div></div>
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {access.state === "company" ? <div className="mb-6 flex flex-col gap-3 rounded-xl border border-[#c5c6cd] bg-white p-4 text-sm text-[#44474d] sm:flex-row sm:items-center sm:justify-between" role="status"><p><strong className="text-[#0b1c30]">Pratinjau publik untuk perusahaan.</strong> Tampilan ini sama seperti yang dilihat pencari kerja.</p><Link href="/dashboard/perusahaan" className="inline-flex min-h-10 items-center justify-center rounded-lg bg-[#132238] px-4 text-xs font-semibold text-white transition hover:bg-[#000b1f]">Ke dashboard perusahaan</Link></div> : null}
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        <div className="min-w-0 space-y-10 lg:col-span-8">
          <section className="rounded-xl bg-white p-6 shadow-sm sm:p-8"><div className="flex flex-col gap-5 sm:flex-row sm:items-start"><div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-[#132238] text-xl font-semibold tracking-wider text-[#fdc425] shadow-sm sm:h-20 sm:w-20">{initials(job.company.displayName)}</div><div className="min-w-0 flex-1"><p className="mb-1 text-sm font-semibold text-[#0b1c30]">{job.company.displayName}</p><p className="mb-2 flex items-center gap-2 text-sm text-[#44474d]"><MapPin className="h-[18px] w-[18px] shrink-0 text-[#75777e]" aria-hidden="true" />{job.city}, {job.province}{job.address ? ` · ${job.address}` : ""}</p><h1 className="text-3xl font-bold tracking-tight text-[#0b1c30] sm:text-[32px]">{job.title}</h1><div className="mt-3 flex flex-wrap items-center gap-2"><span className="inline-flex items-center gap-1.5 rounded-full bg-[#e5eeff] px-3 py-1 text-[11px] font-semibold text-[#0b1c30]"><span className="h-2 w-2 rounded-full bg-emerald-700" aria-hidden="true" />{shortEmploymentLabel(job.employmentType)}</span><span className="inline-flex items-center gap-1.5 rounded-full bg-[#eff4ff] px-3 py-1 text-[11px] font-semibold text-[#44474d]"><Clock3 className="h-3.5 w-3.5" aria-hidden="true" />{workSystemLabel(job.workSystem)}</span>{isPreviewOnly ? <span className="inline-flex rounded-full bg-[#fff3d1] px-3 py-1 text-[11px] font-semibold text-[#6d5200]">Pratinjau publik</span> : null}</div></div></div></section>
          <section className="grid grid-cols-2 gap-4 sm:grid-cols-4"><div className="rounded-xl bg-white p-4 shadow-sm"><div className="flex items-center gap-2 text-[#44474d]"><Wallet className="h-5 w-5 text-[#132238]" aria-hidden="true" /><span className="text-[11px] font-semibold">Estimasi gaji</span></div><p className="pt-2 text-base font-semibold text-[#0b1c30]">{salary}</p><span className="mt-1 block text-[11px] text-[#44474d]">{job.salaryPeriod ?? "Sesuai kesepakatan"}</span></div><div className="rounded-xl bg-white p-4 shadow-sm"><div className="flex items-center gap-2 text-[#44474d]"><GraduationCap className="h-5 w-5 text-[#132238]" aria-hidden="true" /><span className="text-[11px] font-semibold">Pendidikan min.</span></div><p className="pt-2 text-base font-semibold text-[#0b1c30]">{job.education ?? "Tidak ditentukan"}</p><span className="mt-1 block text-[11px] text-[#44474d]">{job.studyField ?? "Bidang terbuka"}</span></div><div className="rounded-xl bg-white p-4 shadow-sm"><div className="flex items-center gap-2 text-[#44474d]"><BriefcaseBusiness className="h-5 w-5 text-[#132238]" aria-hidden="true" /><span className="text-[11px] font-semibold">Pengalaman</span></div><p className="pt-2 text-base font-semibold text-[#0b1c30]">{job.experience ?? job.experienceLevel ?? "Fleksibel"}</p><span className="mt-1 block text-[11px] text-[#44474d]">{job.quota} orang dibutuhkan</span></div><div className="rounded-xl bg-white p-4 shadow-sm"><div className="flex items-center gap-2 text-[#44474d]"><CalendarDays className="h-5 w-5 text-[#132238]" aria-hidden="true" /><span className="text-[11px] font-semibold">Batas lamaran</span></div><p className="pt-2 text-base font-semibold text-[#0b1c30]">{formatDate(job.deadline)}</p><span className={`mt-1 block text-[11px] font-medium ${deadlineRemaining !== null && deadlineRemaining <= 7 ? "text-[#ba1a1a]" : "text-[#44474d]"}`}>{deadlineRemaining === null ? "Belum ditentukan" : deadlineRemaining < 0 ? "Sudah ditutup" : deadlineRemaining === 0 ? "Berakhir hari ini" : `${deadlineRemaining} hari tersisa`}</span></div></section>
          {job.description ? <section className="space-y-4"><SectionHeading>Deskripsi Pekerjaan</SectionHeading><p className="whitespace-pre-line text-justify text-base leading-7 text-[#44474d] sm:text-left">{job.description}</p></section> : null}
          {job.responsibilities.length > 0 ? <section className="space-y-4"><SectionHeading>Tanggung Jawab Utama</SectionHeading><ul className="space-y-3.5 text-base text-[#44474d]">{job.responsibilities.map((item) => <li key={item} className="flex items-start gap-3"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" /><span className="leading-7">{item}</span></li>)}</ul></section> : null}
          {(job.education || job.studyField || job.mandatoryRequirements || job.optionalRequirements || job.skills.length > 0) ? <section className="space-y-6"><SectionHeading>Kualifikasi &amp; Persyaratan</SectionHeading><div className="space-y-3"><p className="text-xs font-bold uppercase tracking-wide text-[#132238]">Persyaratan wajib</p><ul className="space-y-3 text-base text-[#44474d]">{job.education ? <li className="flex items-start gap-3"><CircleDot className="mt-0.5 h-5 w-5 shrink-0 text-[#132238]" aria-hidden="true" /><span className="leading-7">Pendidikan minimal {job.education}{job.studyField ? `, bidang ${job.studyField}` : ""}.</span></li> : null}{job.experience ? <li className="flex items-start gap-3"><CircleDot className="mt-0.5 h-5 w-5 shrink-0 text-[#132238]" aria-hidden="true" /><span className="leading-7">{job.experience}</span></li> : null}{job.mandatoryRequirements ? <li className="flex items-start gap-3"><CircleDot className="mt-0.5 h-5 w-5 shrink-0 text-[#132238]" aria-hidden="true" /><span className="whitespace-pre-line leading-7">{job.mandatoryRequirements}</span></li> : null}</ul></div>{job.optionalRequirements ? <div className="space-y-3"><p className="text-xs font-bold uppercase tracking-wide text-[#785a00]">Nilai tambah</p><p className="whitespace-pre-line text-base leading-7 text-[#44474d]">{job.optionalRequirements}</p></div> : null}{job.skills.length > 0 ? <div><p className="text-xs font-bold uppercase tracking-wide text-[#132238]">Keahlian yang dicari</p><div className="mt-3 flex flex-wrap gap-2">{job.skills.map((skill) => <span key={skill} className="rounded-md border border-[#c5c6cd] px-3 py-1.5 text-xs font-semibold text-[#44474d]">{skill}</span>)}</div></div> : null}</section> : null}
          {benefitItems.length > 0 ? <section className="space-y-4"><SectionHeading>Benefit &amp; Fasilitas Kerja</SectionHeading><div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">{benefitItems.map((benefit) => <div key={benefit} className="flex items-start gap-3 rounded-xl bg-white p-4 shadow-sm"><Wallet className="mt-0.5 h-6 w-6 shrink-0 text-[#132238]" aria-hidden="true" /><p className="text-sm font-semibold leading-6 text-[#0b1c30]">{benefit}</p></div>)}</div></section> : null}
          {stages.length > 0 ? <section className="space-y-4"><SectionHeading>Tahapan Seleksi Pelamar</SectionHeading><ol className="space-y-3 border-l-2 border-[#d3e4fe] pl-5">{stages.map((stage, index) => <li key={`${stage.title ?? "tahap"}-${index}`} className="relative"><span className="absolute -left-[31px] top-0 flex h-6 w-6 items-center justify-center rounded-full bg-[#132238] text-[11px] font-bold text-white">{index + 1}</span><h3 className="text-sm font-semibold text-[#0b1c30]">{stage.title ?? `Tahap ${index + 1}`}</h3>{stage.detail ? <p className="mt-1 text-sm leading-6 text-[#44474d]">{stage.detail}</p> : null}{stage.days !== undefined && stage.days !== null && String(stage.days) !== "" ? <p className="mt-1 text-xs font-medium text-[#785a00]">Perkiraan {stage.days} hari</p> : null}</li>)}</ol></section> : null}
          <section className="space-y-4 border-t border-[#dce9ff] pt-10"><div className="flex items-center justify-between gap-4"><SectionHeading>Lowongan serupa terverifikasi</SectionHeading><CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700" aria-label="Pemberi kerja dengan profil lengkap" /></div>{similarJobs === null ? <div className="h-28 animate-pulse rounded-xl bg-white" aria-label="Memuat lowongan serupa" /> : similarJobs.length === 0 ? <div className="rounded-xl border border-dashed border-[#c5c6cd] bg-white px-5 py-8 text-center text-sm leading-6 text-[#44474d]">Belum ada lowongan serupa yang sudah terverifikasi</div> : <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{similarJobs.map((similarJob) => <Link key={similarJob.id} href={`/lowongan-pekerjaan/${similarJob.id}`} className="group flex min-h-44 flex-col rounded-xl border border-[#dce9ff] bg-white p-4 transition hover:-translate-y-0.5 hover:border-[#9fc4ff] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238] focus-visible:ring-offset-2"><div className="flex items-start justify-between gap-3"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#eff4ff] text-xs font-bold text-[#132238]">{initials(similarJob.company)}</div><CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" aria-label="Terverifikasi" /></div><p className="mt-4 line-clamp-2 text-sm font-bold leading-5 text-[#0b1c30]">{similarJob.title}</p><p className="mt-1 truncate text-xs font-medium text-[#44474d]">{similarJob.company}</p><div className="mt-auto space-y-1.5 pt-4 text-[11px] text-[#44474d]"><p className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 shrink-0 text-[#75777e]" aria-hidden="true" />{similarJob.city}, {similarJob.province}</p><p className="flex items-center gap-1.5"><BriefcaseBusiness className="h-3.5 w-3.5 shrink-0 text-[#75777e]" aria-hidden="true" />{shortEmploymentLabel(similarJob.employmentType)} · {workSystemLabel(similarJob.workSystem)}</p></div></Link>)}</div>}</section>
        </div>
        <aside className="w-full lg:col-span-4"><div className="space-y-6 lg:sticky lg:top-24"><section className="rounded-xl bg-white p-6 shadow-md"><div className="flex items-center justify-between gap-3"><span className="inline-flex items-center gap-1.5 rounded-full bg-[#e5eeff] px-3 py-1 text-[11px] font-semibold text-[#0b1c30]"><span className="h-2 w-2 rounded-full bg-emerald-700" aria-hidden="true" />Lowongan aktif</span><span className="text-xs text-[#44474d]">Hingga {formatDate(job.deadline)}</span></div><div className="mt-6"><p className="text-xs font-semibold uppercase tracking-wide text-[#44474d]">Estimasi gaji</p><p className="mt-2 text-xl font-bold tracking-tight text-[#0b1c30]">{salary}</p><p className="mt-1 text-xs text-[#44474d]">{job.salaryPeriod ?? "Detail gaji dapat dibicarakan"}</p></div><div className="mt-6 space-y-3">{applyAction}{!isPreviewOnly ? <button type="button" onClick={handleToggleBookmark} disabled={access.state === "loading"} aria-pressed={isBookmarked} className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#eff4ff] px-5 py-3 text-sm font-semibold text-[#0b1c30] transition hover:bg-[#dce9ff] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238] focus-visible:ring-offset-2"><Bookmark className={`h-5 w-5 ${isBookmarked ? "fill-[#132238]" : ""}`} aria-hidden="true" />{isBookmarked ? "Tersimpan" : "Simpan lowongan"}</button> : null}</div>{!isPreviewOnly ? <div className="mt-5 flex items-center justify-center border-t border-[#e5eeff] pt-4"><button type="button" onClick={handleShare} className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 px-2 text-xs font-semibold text-[#44474d] transition hover:text-[#0b1c30] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbf24]"><Share2 className="h-4 w-4" aria-hidden="true" /> Bagikan</button></div> : null}{job.documents.length > 0 ? <div className="mt-5 rounded-lg bg-[#eff4ff] p-4"><p className="text-xs font-bold uppercase tracking-wide text-[#0b1c30]">Berkas yang perlu disiapkan</p><ul className="mt-3 space-y-2 text-sm text-[#44474d]">{job.documents.map((doc) => <li key={doc} className="flex items-center gap-2"><FileText className="h-4 w-4 shrink-0 text-[#132238]" aria-hidden="true" />{doc}</li>)}</ul></div> : null}</section><section className="overflow-hidden rounded-xl border border-[#dce9ff] bg-white shadow-sm"><div className="bg-[#eff4ff] px-6 py-4"><p className="text-xs font-bold uppercase tracking-[0.12em] text-[#132238]">Profil pemberi kerja</p></div><div className="p-6"><div className="flex items-start gap-3"><div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#132238] text-sm font-bold tracking-wider text-[#fdc425]">{initials(job.company.displayName)}</div><div className="min-w-0"><h2 className="text-base font-bold text-[#0b1c30]">{job.company.displayName}</h2><p className="mt-1 text-xs font-medium text-[#44474d]">{job.company.sector || "Bidang belum diisi"}</p></div></div>{job.company.companyDescription ? <p className="mt-5 border-t border-[#e5eeff] pt-4 text-sm leading-6 text-[#44474d]">{job.company.companyDescription}</p> : null}<div className="mt-5 space-y-3 border-t border-[#e5eeff] pt-4"><div className="flex items-start gap-2.5"><Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[#75777e]" aria-hidden="true" /><div><p className="text-[11px] font-bold uppercase tracking-wide text-[#75777e]">Industri / bidang</p><p className="mt-0.5 text-sm leading-5 text-[#0b1c30]">{job.company.sector || "Belum diisi"}</p></div></div><div className="flex items-start gap-2.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#75777e]" aria-hidden="true" /><div><p className="text-[11px] font-bold uppercase tracking-wide text-[#75777e]">Kantor operasional</p><p className="mt-0.5 text-sm leading-5 text-[#0b1c30]">{job.company.fullAddress || `${job.company.city}, ${job.company.province}`}</p></div></div></div></div></section></div></aside>
      </div>
    </div>
    {applyOpen ? <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-4 sm:items-center" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) setApplyOpen(false); }}><section role="dialog" aria-modal="true" aria-labelledby="apply-dialog-title" className="w-full max-w-lg rounded-xl bg-white p-5 shadow-xl sm:p-6"><div className="flex items-start justify-between gap-3"><h2 id="apply-dialog-title" className="text-lg font-semibold text-[#0b1c30]">Lamar: {job.title}</h2><button type="button" aria-label="Tutup formulir lamaran" onClick={() => setApplyOpen(false)} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#44474d] transition hover:bg-[#eff4ff] hover:text-[#0b1c30] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238]"><X className="h-5 w-5" aria-hidden="true" /></button></div><p className="mt-2 text-sm leading-6 text-[#44474d]">Lamaran beserta profil lengkap Anda akan dibagikan kepada {job.company.displayName}.</p><div className="mt-5 grid gap-3 sm:grid-cols-2"><label className="block text-sm font-semibold text-[#0b1c30]">CV / Resume {job.cvRequirement === "REQUIRED" ? <span className="text-rose-600">*</span> : <span className="font-normal text-slate-500">(opsional)</span>}<input type="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={async (event) => { const file = event.target.files?.[0]; if (!file) return; if (file.size > 5 * 1024 * 1024) { toast.error("Ukuran berkas maksimal 5 MB."); return; } try { setCvFile(await readUpload(file)); } catch { toast.error("Berkas belum bisa dibaca."); } }} className="mt-2 block w-full text-xs text-slate-500" />{cvFile ? <span className="mt-1 block truncate text-[11px] font-normal text-emerald-700">{cvFile.name}</span> : null}</label><label className="block text-sm font-semibold text-[#0b1c30]">Portofolio {job.portfolioRequirement === "REQUIRED" ? <span className="text-rose-600">*</span> : <span className="font-normal text-slate-500">(opsional)</span>}<input type="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={async (event) => { const file = event.target.files?.[0]; if (!file) return; if (file.size > 5 * 1024 * 1024) { toast.error("Ukuran berkas maksimal 5 MB."); return; } try { setPortfolioFile(await readUpload(file)); } catch { toast.error("Berkas belum bisa dibaca."); } }} className="mt-2 block w-full text-xs text-slate-500" />{portfolioFile ? <span className="mt-1 block truncate text-[11px] font-normal text-emerald-700">{portfolioFile.name}</span> : null}</label></div><label className="mt-5 block text-sm font-semibold text-[#0b1c30]" htmlFor="apply-cover-note">Catatan untuk perusahaan (opsional)</label><textarea id="apply-cover-note" value={coverNote} onChange={(event) => setCoverNote(event.target.value)} maxLength={500} rows={4} autoFocus placeholder="Tulis catatan singkat untuk perusahaan." className="mt-2 w-full resize-y rounded-lg border border-[#c5c6cd] px-3.5 py-2.5 text-sm text-[#0b1c30] outline-none transition placeholder:text-[#75777e] focus:border-[#132238] focus:ring-2 focus:ring-[#132238]/20" /><p className="mt-1 text-right text-xs tabular-nums text-[#75777e]">{coverNote.length}/500</p><div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-end"><button type="button" onClick={() => setApplyOpen(false)} disabled={applying} className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[#c5c6cd] px-5 text-sm font-semibold text-[#44474d] transition hover:bg-[#eff4ff] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238]">Batal</button><button type="button" onClick={submitApplication} disabled={applying} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#132238] px-6 text-sm font-semibold text-white transition hover:bg-[#000b1f] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238] focus-visible:ring-offset-2">{applying ? "Mengirim..." : "Kirim lamaran"}</button></div></section></div> : null}
  </main>;
}
