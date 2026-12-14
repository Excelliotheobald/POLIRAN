"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BriefcaseBusiness,
  Building2,
  CalendarClock,
  Check,
  Layers,
  MapPin,
  Wallet,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useJobBookmarks, useViewerAccess, type Job } from "@/lib/jobs";
import { formatSalary, shortEmploymentLabel, workSystemLabel } from "@/lib/job-options";

type JobDetail = {
  id: string;
  title: string;
  company: string;
  category: string;
  subcategory: string | null;
  quota: number;
  employmentType: string;
  experienceLevel: string | null;
  experience: string | null;
  workSystem: string;
  province: string;
  city: string;
  address: string;
  description: string;
  responsibilities: string[];
  education: string | null;
  studyField: string | null;
  documents: string[];
  skills: string[];
  mandatoryRequirements: string | null;
  optionalRequirements: string | null;
  salaryMode: string;
  minimumSalary: number | null;
  maximumSalary: number | null;
  fixedSalary: number | null;
  salaryPeriod: string | null;
  benefits: string[];
  extraBenefits: string | null;
  selectionStages: unknown;
  deadline: string | null;
};

type SelectionStage = { title?: string; detail?: string; days?: string | number };

function asStages(value: unknown): SelectionStage[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is SelectionStage => !!item && typeof item === "object");
}

export default function JobDetailClient({ id }: { id: string }) {
  const router = useRouter();
  const access = useViewerAccess();
  const { bookmarkedIds, toggleBookmark } = useJobBookmarks();
  const [job, setJob] = useState<JobDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [applyOpen, setApplyOpen] = useState(false);
  const [coverNote, setCoverNote] = useState("");
  const [applying, setApplying] = useState(false);
  const [appliedStatus, setAppliedStatus] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/jobs/${id}`, { cache: "no-store", signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) throw new Error(String(res.status));
        return res.json() as Promise<{ job: JobDetail }>;
      })
      .then((data) => setJob(data.job))
      .catch(() => {
        if (!controller.signal.aborted) setNotFound(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [id]);

  useEffect(() => {
    if (!job || access.state === "loading" || access.state === "company" || access.state === "other") return;
    const key = `poliran-viewed-${job.id}`;
    try {
      if (window.sessionStorage.getItem(key)) return;
      window.sessionStorage.setItem(key, "1");
    } catch {
      return;
    }
    fetch(`/api/jobs/${job.id}/view`, { method: "POST" }).catch(() => {});
  }, [job, access.state]);

  useEffect(() => {
    if (!job || access.state !== "job-seeker-complete") return;
    const controller = new AbortController();
    fetch(`/api/applications?jobId=${job.id}`, { cache: "no-store", signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { application?: { status?: string } | null } | null) => {
        if (data?.application?.status) setAppliedStatus(data.application.status);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [job, access.state]);

  useEffect(() => {
    if (!applyOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setApplyOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [applyOpen]);

  const handleToggleBookmark = () => {
    if (!job || access.state === "loading" || access.previewOnly) return;
    if (access.state === "guest") {
      toast.error("Masuk sebagai pelamar untuk menyimpan lowongan.");
      router.push("/login/pelamar");
      return;
    }
    if (access.state === "job-seeker-incomplete") {
      toast.error("Lengkapi profil terlebih dahulu untuk menyimpan lowongan.");
      router.push("/lengkapi-profil");
      return;
    }
    toggleBookmark({
      id: job.id,
      title: job.title,
      company: job.company,
      location: job.city,
      employment: shortEmploymentLabel(job.employmentType),
      experience: job.experience ?? job.experienceLevel ?? "",
      category: job.category,
      workSystem: workSystemLabel(job.workSystem),
      salary: "",
      deadline: job.deadline?.slice(0, 10) ?? "",
    } satisfies Job);
  };

  const deadlinePassed = Boolean(
    job?.deadline && job.deadline.slice(0, 10) < new Date().toISOString().slice(0, 10),
  );

  const submitApplication = async () => {
    if (!job || applying) return;
    setApplying(true);
    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId: job.id, coverNote }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        toast.error(data?.error ?? "Lamaran belum bisa dikirim.");
        return;
      }
      setAppliedStatus(data.application?.status ?? "SUBMITTED");
      setApplyOpen(false);
      setCoverNote("");
      toast.success("Lamaran berhasil dikirim.");
    } catch {
      toast.error("Koneksi bermasalah. Lamaran belum terkirim.");
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#F6F6F4] px-3 pb-16 pt-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl animate-pulse space-y-4" aria-busy="true" aria-label="Memuat detail lowongan">
          <div className="h-8 w-56 rounded-lg bg-white" />
          <div className="h-64 rounded-2xl bg-white" />
        </div>
      </main>
    );
  }

  if (notFound || !job) {
    return (
      <main className="min-h-screen bg-[#F6F6F4] px-3 pb-16 pt-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl rounded-2xl border border-[#132238]/10 bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-bold text-[#132238]">Lowongan tidak ditemukan</h1>
          <p className="mt-2 text-sm text-[#6E6B63]">Lowongan ini mungkin sudah ditutup atau belum dipublikasikan.</p>
          <Link href="/lowongan-pekerjaan" className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#132238] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#243B53]">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Kembali ke Lowongan
          </Link>
        </div>
      </main>
    );
  }

  const salaryMode = (job.salaryMode === "FIXED" || job.salaryMode === "NEGOTIABLE" ? job.salaryMode : "RANGE") as "RANGE" | "FIXED" | "NEGOTIABLE";
  const salary = formatSalary(
    salaryMode,
    salaryMode === "FIXED" ? job.fixedSalary ?? job.minimumSalary : job.minimumSalary,
    job.maximumSalary,
    job.salaryPeriod,
  );
  const stages = asStages(job.selectionStages);
  const isBookmarked = bookmarkedIds.has(job.id);
  const isPreviewOnly = access.previewOnly;
  const callbackUrl = `/lowongan-pekerjaan/${job.id}`;

  return (
    <main className="min-h-screen bg-[#F6F6F4] px-3 pb-16 pt-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <Link href="/lowongan-pekerjaan" className="mb-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#132238] transition-colors hover:text-[#B45309]">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Kembali ke Lowongan
        </Link>

        {access.state === "company" && (
          <div className="mb-5 flex flex-col items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-4 shadow-sm sm:flex-row sm:items-center" role="status">
            <p className="text-sm text-slate-600">
              <span className="font-bold text-[#132238]">Pratinjau publik untuk Mitra Perusahaan.</span>{" "}
              Anda melihat lowongan sebagaimana tampil untuk pencari kerja.
            </p>
            <Link href="/dashboard/perusahaan" className="inline-flex shrink-0 items-center justify-center rounded-lg bg-[#132238] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#000b1f]">
              Ke Dashboard Perusahaan
            </Link>
          </div>
        )}

        <article className="overflow-hidden rounded-2xl border border-[#132238]/10 bg-white shadow-sm">
          <div className="border-b border-slate-100 p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="flex items-center gap-2 text-sm font-semibold text-[#243B53]">
                  <Building2 className="h-4 w-4 shrink-0" aria-hidden="true" /> {job.company}
                </p>
                <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0f172a] sm:text-3xl">{job.title}</h1>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-full bg-[#e9eef6] px-2.5 py-1 text-[11px] font-semibold text-[#132238]">{shortEmploymentLabel(job.employmentType)}</span>
                  <span className="inline-flex items-center rounded-full bg-amber-100/90 px-2.5 py-1 text-[11px] font-semibold text-amber-900 ring-1 ring-inset ring-amber-300/70">{workSystemLabel(job.workSystem)}</span>
                  {isPreviewOnly && (
                    <span className="inline-flex items-center rounded-full bg-[#eef3ff] px-2.5 py-1 text-[11px] font-semibold text-[#243B53]">Pratinjau publik</span>
                  )}
                </div>
              </div>
              {!isPreviewOnly && (
                <button
                  type="button"
                  onClick={handleToggleBookmark}
                  disabled={access.state === "loading"}
                  aria-pressed={isBookmarked}
                  aria-label={isBookmarked ? `Hapus ${job.title} dari simpanan` : `Simpan lowongan ${job.title}`}
                  className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-all active:scale-90 disabled:opacity-50 ${
                    isBookmarked
                      ? "border-amber-300 bg-amber-100/90 text-[#B45309]"
                      : "border-[#132238]/12 bg-[#FAFBFD] text-[#243B53]/75 hover:border-[#132238]/25 hover:bg-white hover:text-[#132238]"
                  }`}
                >
                  <Bookmark className={`h-5 w-5 ${isBookmarked ? "fill-[#F59E0B] text-[#B45309]" : ""}`} aria-hidden="true" />
                </button>
              )}
            </div>

            <dl className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
              <div className="flex items-center gap-1.5"><MapPin className="h-4 w-4 text-[#243B53]/65" aria-hidden="true" /><dd>{job.city} · {job.province}</dd></div>
              <div className="flex items-center gap-1.5"><BriefcaseBusiness className="h-4 w-4 text-[#243B53]/65" aria-hidden="true" /><dd>{job.experience ?? job.experienceLevel ?? "Pengalaman fleksibel"}</dd></div>
              <div className="flex items-center gap-1.5"><Layers className="h-4 w-4 text-[#243B53]/65" aria-hidden="true" /><dd>{job.category}{job.subcategory ? ` · ${job.subcategory}` : ""}</dd></div>
              <div className="flex items-center gap-1.5"><Wallet className="h-4 w-4 text-[#243B53]/65" aria-hidden="true" /><dd>{salary}</dd></div>
              {job.deadline && (
                <div className="flex items-center gap-1.5"><CalendarClock className="h-4 w-4 text-[#243B53]/65" aria-hidden="true" /><dd>Tutup {job.deadline.slice(0, 10)}</dd></div>
              )}
            </dl>
            <p className="mt-3 text-sm text-slate-500">{job.quota} orang dibutuhkan · {job.address}</p>
          </div>

          <div className="space-y-6 p-6 sm:p-8">
            {job.description && (
              <section>
                <h2 className="text-base font-bold text-[#132238]">Deskripsi Pekerjaan</h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">{job.description}</p>
              </section>
            )}
            {job.responsibilities.length > 0 && (
              <section>
                <h2 className="text-base font-bold text-[#132238]">Tanggung Jawab</h2>
                <ul className="mt-2 space-y-1.5">
                  {job.responsibilities.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-sm text-slate-600"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />{item}</li>
                  ))}
                </ul>
              </section>
            )}
            {(job.education || job.studyField || job.mandatoryRequirements || job.optionalRequirements) && (
              <section>
                <h2 className="text-base font-bold text-[#132238]">Persyaratan</h2>
                <div className="mt-2 space-y-2 text-sm leading-relaxed text-slate-600">
                  {job.education && <p><span className="font-semibold text-slate-800">Pendidikan:</span> {job.education}</p>}
                  {job.studyField && <p><span className="font-semibold text-slate-800">Bidang studi:</span> {job.studyField}</p>}
                  {job.mandatoryRequirements && <p className="whitespace-pre-line">{job.mandatoryRequirements}</p>}
                  {job.optionalRequirements && <p className="whitespace-pre-line">{job.optionalRequirements}</p>}
                </div>
              </section>
            )}
            {job.documents.length > 0 && (
              <section>
                <h2 className="text-base font-bold text-[#132238]">Dokumen yang Dibutuhkan</h2>
                <div className="mt-2 flex flex-wrap gap-2">
                  {job.documents.map((doc) => <span key={doc} className="rounded-full bg-[#eef3ff] px-3 py-1 text-xs font-semibold text-[#243B53]">{doc}</span>)}
                </div>
              </section>
            )}
            {job.skills.length > 0 && (
              <section>
                <h2 className="text-base font-bold text-[#132238]">Keahlian yang Dicari</h2>
                <div className="mt-2 flex flex-wrap gap-2">
                  {job.skills.map((skill) => <span key={skill} className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700">{skill}</span>)}
                </div>
              </section>
            )}
            {(job.benefits.length > 0 || job.extraBenefits) && (
              <section>
                <h2 className="text-base font-bold text-[#132238]">Benefit &amp; Fasilitas</h2>
                <ul className="mt-2 space-y-1.5">
                  {[...job.benefits, ...(job.extraBenefits ? [job.extraBenefits] : [])].map((item) => (
                    <li key={item} className="flex items-start gap-2 text-sm text-slate-600"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />{item}</li>
                  ))}
                </ul>
              </section>
            )}
            {stages.length > 0 && (
              <section>
                <h2 className="text-base font-bold text-[#132238]">Tahapan Seleksi</h2>
                <ol className="mt-2 space-y-2">
                  {stages.map((stage, index) => (
                    <li key={`${stage.title ?? "tahap"}-${index}`} className="flex gap-3 text-sm text-slate-600">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#132238] text-[10px] font-bold text-white">{index + 1}</span>
                      <span>{stage.title ?? `Tahap ${index + 1}`}{stage.detail ? ` — ${stage.detail}` : ""}</span>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            <div className="border-t border-slate-100 pt-6">
              {access.state === "loading" ? (
                <div className="h-12 w-full animate-pulse rounded-lg bg-slate-100 sm:w-64" aria-hidden="true" />
              ) : access.state === "guest" ? (
                <Link href={`/login/pelamar?callbackUrl=${encodeURIComponent(callbackUrl)}`} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#132238] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#000b1f] sm:w-auto">
                  Masuk untuk Melamar <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              ) : access.state === "job-seeker-incomplete" ? (
                <Link href="/lengkapi-profil" className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#132238] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#000b1f] sm:w-auto">
                  Lengkapi Profil untuk Melamar <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              ) : access.state === "job-seeker-complete" ? (
                appliedStatus ? (
                  <button type="button" disabled className="inline-flex min-h-12 w-full cursor-default items-center justify-center gap-2 rounded-lg bg-emerald-600 px-6 py-3 text-sm font-bold text-white sm:w-auto">
                    <Check className="h-4 w-4" aria-hidden="true" /> Sudah Melamar
                  </button>
                ) : deadlinePassed ? (
                  <button type="button" disabled className="inline-flex min-h-12 w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg bg-slate-300 px-6 py-3 text-sm font-bold text-slate-600 sm:w-auto">
                    Pendaftaran Ditutup
                  </button>
                ) : (
                  <button type="button" onClick={() => setApplyOpen(true)} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#132238] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#000b1f] sm:w-auto">
                    Lamar Sekarang <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                )
              ) : access.state === "company" ? (
                <Link href="/dashboard/perusahaan" className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#132238] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#000b1f] sm:w-auto">
                  Ke Dashboard Perusahaan <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              ) : (
                <p className="text-sm font-semibold text-slate-500">Pratinjau publik — akun ini tidak dapat melamar pekerjaan.</p>
              )}
            </div>
          </div>
        </article>
      </div>

      {applyOpen && job ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-4 sm:items-center"
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) setApplyOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="apply-dialog-title"
            className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl sm:p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <h2 id="apply-dialog-title" className="text-base font-bold text-[#132238]">
                Lamar: {job.title}
              </h2>
              <button
                type="button"
                aria-label="Tutup formulir lamaran"
                onClick={() => setApplyOpen(false)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#132238] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Lamaran Anda beserta profil lengkap (kontak, pendidikan, dan keahlian) akan dibagikan
              ke {job.company}.
            </p>
            <label className="mt-4 block text-xs font-semibold uppercase tracking-wider text-[#132238]" htmlFor="apply-cover-note">
              Catatan untuk perusahaan (opsional)
            </label>
            <textarea
              id="apply-cover-note"
              value={coverNote}
              onChange={(event) => setCoverNote(event.target.value)}
              maxLength={500}
              rows={4}
              autoFocus
              placeholder="Contoh: Saya berpengalaman dua tahun di bidang ini dan siap mulai secepatnya."
              className="mt-1.5 w-full resize-y rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#132238] focus:ring-2 focus:ring-[#132238]/20"
            />
            <p className="text-right text-xs tabular-nums text-slate-400">{coverNote.length}/500</p>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setApplyOpen(false)}
                disabled={applying}
                className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={submitApplication}
                disabled={applying}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#132238] px-6 text-sm font-bold text-white transition hover:bg-[#000b1f] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238] focus-visible:ring-offset-2"
              >
                {applying ? "Mengirim..." : "Kirim Lamaran"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}
