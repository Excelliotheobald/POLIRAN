"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Mail, MapPin, Phone, Search, UsersRound } from "lucide-react";
import CompanyProfileIncompleteBanner from "@/components/CompanyProfileIncompleteBanner";
import { useCompanyProfileAccess } from "@/lib/company-access";

type ApplicationStatus =
  | "SUBMITTED"
  | "REVIEWED"
  | "SHORTLISTED"
  | "INTERVIEW"
  | "ACCEPTED"
  | "HIRED"
  | "REJECTED";

const STATUS_OPTIONS: { value: ApplicationStatus; label: string }[] = [
  { value: "SUBMITTED", label: "Baru masuk" },
  { value: "REVIEWED", label: "Sudah ditinjau" },
  { value: "ACCEPTED", label: "Diterima" },
  { value: "REJECTED", label: "Ditolak" },
];

const STATUS_LABELS = Object.fromEntries(STATUS_OPTIONS.map((o) => [o.value, o.label])) as Record<
  ApplicationStatus,
  string
>;

const STATUS_BADGE: Record<ApplicationStatus, string> = {
  SUBMITTED: "bg-blue-50 text-blue-700",
  REVIEWED: "bg-slate-100 text-slate-700",
  SHORTLISTED: "bg-amber-50 text-amber-800",
  INTERVIEW: "bg-violet-50 text-violet-700",
  ACCEPTED: "bg-emerald-50 text-emerald-700",
  HIRED: "bg-emerald-600 text-white",
  REJECTED: "bg-red-50 text-red-700",
};

type Application = {
  id: string;
  status: ApplicationStatus;
  coverNote: string | null;
  cvFileName: string | null;
  cvFileUrl: string | null;
  portfolioFileName: string | null;
  portfolioFileUrl: string | null;
  createdAt: string;
  job: { id: string; title: string; city: string; status: string };
  applicant: {
    id: string;
    name: string;
    email: string;
    phone: string;
    jobSeekerProfile: {
      provinsi: string | null;
      kota: string | null;
      educationLevel: string | null;
      educationMajor: string | null;
      skills: string[];
      interests: string[];
      desiredWorkField: string | null;
      employmentStatus: string | null;
    } | null;
  };
};

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" }).format(date);
}

function initials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  return `${words[0][0]}${words[1]?.[0] ?? ""}`.toUpperCase();
}

export default function CompanyApplicantsClient() {
  const companyAccess = useCompanyProfileAccess();
  const searchParams = useSearchParams();
  const [jobFilter, setJobFilter] = useState(() => searchParams.get("jobId") ?? "all");
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/company/applications", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error(String(res.status));
        return res.json() as Promise<{ applications?: Application[] }>;
      })
      .then((data) => {
        if (!cancelled) setApplications(data.applications ?? []);
      })
      .catch(() => {
        if (!cancelled) setLoadError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return applications.filter((app) => {
      if (jobFilter !== "all" && app.job.id !== jobFilter) return false;
      if (statusFilter !== "all" && app.status !== statusFilter) return false;
      if (!query) return true;
      return (
        app.applicant.name.toLowerCase().includes(query) ||
        app.job.title.toLowerCase().includes(query) ||
        app.applicant.email.toLowerCase().includes(query)
      );
    });
  }, [applications, search, statusFilter, jobFilter]);

  const updateStatus = async (application: Application, status: ApplicationStatus) => {
    if (status === application.status || updatingId) return;
    const previous = application.status;
    setUpdatingId(application.id);
    setApplications((current) =>
      current.map((item) => (item.id === application.id ? { ...item, status } : item)),
    );
    try {
      const res = await fetch(`/api/applications/${application.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? "Status gagal diperbarui.");
      }
      toast.success(`Status lamaran ${application.applicant.name} diperbarui.`);
    } catch (error) {
      setApplications((current) =>
        current.map((item) => (item.id === application.id ? { ...item, status: previous } : item)),
      );
      toast.error(error instanceof Error ? error.message : "Status gagal diperbarui.");
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredJobTitle =
    jobFilter === "all" ? null : (applications.find((app) => app.job.id === jobFilter)?.job.title ?? null);

  return (
    <div className="space-y-5">
      <CompanyProfileIncompleteBanner />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#142540]">Pelamar Masuk</h1>
          <p className="mt-1 text-sm text-slate-500">
            Lihat dan tindak lanjuti lamaran yang masuk ke lowongan perusahaan Anda.
          </p>
        </div>
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700">
          <UsersRound className="h-3.5 w-3.5" aria-hidden="true" />
          {applications.length} lamaran
        </span>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <label className="sr-only" htmlFor="applicant-search">
            Cari pelamar atau lowongan
          </label>
          <input
            id="applicant-search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari nama pelamar, email, atau lowongan..."
            className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
          />
        </div>
        <div>
          <label className="sr-only" htmlFor="applicant-status-filter">
            Saring berdasarkan status
          </label>
          <select
            id="applicant-status-filter"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 sm:w-52"
          >
            <option value="all">Semua status</option>
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredJobTitle ? (
        <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
          <span>
            Menampilkan pelamar untuk <span className="font-bold text-[#142540]">{filteredJobTitle}</span>
          </span>
          <button
            type="button"
            onClick={() => setJobFilter("all")}
            className="inline-flex min-h-8 items-center rounded-full bg-slate-100 px-3 text-xs font-bold text-slate-700 transition hover:bg-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#142540]"
          >
            Hapus saringan lowongan
          </button>
        </div>
      ) : null}

      {loading ? (
        <div className="flex items-center justify-center py-16" aria-busy="true" aria-label="Memuat pelamar">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-amber-500 border-t-transparent" />
        </div>
      ) : loadError ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <p className="font-semibold text-[#142540]">Pelamar belum bisa dimuat</p>
          <p className="mt-1 text-sm text-slate-500">Koneksi ke server terputus. Muat ulang halaman untuk mencoba lagi.</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-[#142540] px-4 text-xs font-bold text-white transition hover:bg-[#203858] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#142540]"
          >
            Muat ulang
          </button>
        </section>
      ) : filtered.length === 0 ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <UsersRound className="mx-auto h-10 w-10 text-slate-300" aria-hidden="true" />
          <p className="mt-3 font-semibold text-[#142540]">
            {applications.length === 0 ? "Belum ada lamaran masuk" : "Tidak ada pelamar yang sesuai"}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {applications.length === 0
              ? "Lamaran dari pelamar akan muncul di sini setelah lowongan Anda terbit."
              : "Coba ubah kata kunci atau saringan status."}
          </p>
        </section>
      ) : (
        <ul className="space-y-3">
          {filtered.map((application) => {
            const profile = application.applicant.jobSeekerProfile;
            const location = [profile?.kota, profile?.provinsi].filter(Boolean).join(", ");
            return (
              <li key={application.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#142540] text-sm font-bold text-white" aria-hidden="true">
                      {initials(application.applicant.name)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-bold text-[#142540]">{application.applicant.name}</p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Melamar <span className="font-semibold text-slate-700">{application.job.title}</span>
                        {application.job.city ? ` · ${application.job.city}` : ""} · {formatDate(application.createdAt)}
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                        <a href={`mailto:${application.applicant.email}`} className="inline-flex items-center gap-1.5 hover:text-amber-700">
                          <Mail className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                          {application.applicant.email}
                        </a>
                        <a href={`tel:${application.applicant.phone}`} className="inline-flex items-center gap-1.5 hover:text-amber-700">
                          <Phone className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                          {application.applicant.phone}
                        </a>
                        {location ? (
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                            {location}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 sm:flex-col sm:items-end">
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${STATUS_BADGE[application.status]}`}>
                      {STATUS_LABELS[application.status]}
                    </span>
                    <span className="sr-only">Ubah status lamaran {application.applicant.name}</span>
                    <select
                      aria-label={`Ubah status lamaran ${application.applicant.name}`}
                      value={application.status}
                      disabled={updatingId === application.id || companyAccess.state === "incomplete"}
                      onChange={(event) => void updateStatus(application, event.target.value as ApplicationStatus)}
                      className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-700 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {STATUS_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {profile ? (
                  <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                    {profile.educationLevel ? <span className="rounded-md bg-slate-100 px-2 py-1 font-medium">{profile.educationLevel}{profile.educationMajor ? ` · ${profile.educationMajor}` : ""}</span> : null}
                    {profile.desiredWorkField ? <span className="rounded-md bg-slate-100 px-2 py-1 font-medium">{profile.desiredWorkField}</span> : null}
                    {profile.skills.slice(0, 6).map((skill) => (
                      <span key={skill} className="rounded-md bg-amber-50 px-2 py-1 font-medium text-amber-800">
                        {skill}
                      </span>
                    ))}
                  </div>
                ) : null}

                {application.coverNote ? (
                  <p className="mt-3 whitespace-pre-line rounded-lg bg-slate-50 p-3 text-sm leading-relaxed text-slate-600">
                    {application.coverNote}
                  </p>
                ) : null}
                {application.cvFileUrl || application.portfolioFileUrl ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {application.cvFileUrl ? <a href={application.cvFileUrl} download={application.cvFileName ?? "cv-pelamar"} className="inline-flex min-h-9 items-center rounded-lg bg-blue-50 px-3 text-xs font-bold text-blue-700 hover:bg-blue-100">Unduh CV</a> : null}
                    {application.portfolioFileUrl ? <a href={application.portfolioFileUrl} download={application.portfolioFileName ?? "portofolio-pelamar"} className="inline-flex min-h-9 items-center rounded-lg bg-amber-50 px-3 text-xs font-bold text-amber-800 hover:bg-amber-100">Unduh portofolio</a> : null}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
