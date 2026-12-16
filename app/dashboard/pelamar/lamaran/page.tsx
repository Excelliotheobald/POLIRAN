"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, FileText } from "lucide-react";

type MyApplication = {
  id: string;
  status: string;
  coverNote: string | null;
  createdAt: string;
  job: { id: string; title: string; city: string; company: { displayName: string } };
};

const STATUS_OPTIONS = [
  { value: "SUBMITTED", label: "Baru masuk" },
  { value: "REVIEWED", label: "Sudah ditinjau" },
  { value: "ACCEPTED", label: "Diterima" },
  { value: "REJECTED", label: "Ditolak" },
] as const;

const STATUS_LABELS: Record<string, string> = Object.fromEntries(
  STATUS_OPTIONS.map((option) => [option.value, option.label]),
);

function statusBadgeClass(status: string) {
  if (status === "REJECTED") return "bg-red-50 text-red-700";
  if (status === "HIRED" || status === "ACCEPTED") return "bg-emerald-50 text-emerald-700";
  if (status === "SUBMITTED") return "bg-blue-50 text-blue-700";
  return "bg-amber-50 text-amber-800";
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" }).format(date);
}

export default function LamaranSayaPage() {
  const router = useRouter();
  const [applications, setApplications] = useState<MyApplication[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("all");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => res.json())
      .then((data: { user: { role?: string } | null }) => {
        if (cancelled) return;
        if (!data.user) {
          router.replace("/login/pelamar");
          return;
        }
        if (data.user.role === "COMPANY") {
          router.replace("/dashboard/perusahaan");
          return;
        }
        if (data.user.role !== "JOB_SEEKER") {
          router.replace("/login");
          return;
        }
        fetch("/api/applications", { cache: "no-store" })
          .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
          .then((appsData: { applications?: MyApplication[] }) => {
            if (!cancelled) setApplications(appsData.applications ?? []);
          })
          .catch(() => {
            if (!cancelled) setLoadError(true);
          });
      })
      .catch(() => {
        if (!cancelled) router.replace("/login/pelamar");
      });
    return () => {
      cancelled = true;
    };
  }, [router]);

  const filtered = useMemo(() => {
    if (!applications) return [];
    return statusFilter === "all"
      ? applications
      : applications.filter((application) => application.status === statusFilter);
  }, [applications, statusFilter]);

  const countFor = (value: string) =>
    value === "all" ? (applications?.length ?? 0) : (applications?.filter((app) => app.status === value).length ?? 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-[#132238]">
            <FileText className="h-6 w-6 text-amber-600" aria-hidden="true" />
            Lamaran Saya
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Pantau status setiap lamaran yang sudah Anda kirim.
          </p>
        </div>
        <span className="inline-flex w-fit items-center rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700">
          {applications?.length ?? 0} lamaran
        </span>
      </div>

      <div className="flex flex-wrap gap-2" aria-label="Saring berdasarkan status">
        {[{ value: "all", label: "Semua" }, ...STATUS_OPTIONS].map((option) => {
          const active = statusFilter === option.value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => setStatusFilter(option.value)}
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238] ${
                active ? "bg-[#132238] text-white" : "bg-white text-slate-600 shadow-sm hover:bg-slate-100"
              }`}
            >
              {option.label}
              <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"}`}>
                {countFor(option.value)}
              </span>
            </button>
          );
        })}
      </div>

      {applications === null && !loadError ? (
        <div className="flex items-center justify-center py-16" aria-busy="true" aria-label="Memuat lamaran">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-amber-500 border-t-transparent" />
        </div>
      ) : loadError ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <p className="font-semibold text-[#142540]">Lamaran belum bisa dimuat</p>
          <p className="mt-1 text-sm text-slate-500">Koneksi ke server terputus. Muat ulang halaman untuk mencoba lagi.</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-[#132238] px-4 text-xs font-bold text-white transition hover:bg-[#0b172a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238] cursor-pointer"
          >
            Muat ulang
          </button>
        </section>
      ) : filtered.length === 0 ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <FileText className="mx-auto h-10 w-10 text-slate-300" aria-hidden="true" />
          <p className="mt-3 font-semibold text-[#142540]">
            {statusFilter === "all" ? "Belum ada lamaran yang dikirim" : "Tidak ada lamaran dengan status ini"}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {statusFilter === "all"
              ? "Lamaran yang Anda kirim akan muncul di sini beserta status seleksinya."
              : "Coba pilih saringan status lain."}
          </p>
        </section>
      ) : (
        <ul className="space-y-3">
          {filtered.map((application) => (
            <li key={application.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <Link
                    href={`/lowongan-pekerjaan/${application.job.id}`}
                    className="group inline-flex max-w-full items-center gap-1.5 font-bold text-[#142540] hover:text-amber-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238] rounded-sm"
                  >
                    <span className="truncate">{application.job.title}</span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-amber-600" aria-hidden="true" />
                  </Link>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {application.job.company.displayName} · {application.job.city} · Melamar {formatDate(application.createdAt)}
                  </p>
                </div>
                <span className={`w-fit shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${statusBadgeClass(application.status)}`}>
                  {STATUS_LABELS[application.status] ?? application.status}
                </span>
              </div>
              {application.coverNote ? (
                <p className="mt-3 whitespace-pre-line rounded-lg bg-slate-50 p-3 text-sm leading-relaxed text-slate-600">
                  {application.coverNote}
                </p>
              ) : null}
              {application.status === "ACCEPTED" ? (
                <p className="mt-3 rounded-lg border border-emerald-100 bg-emerald-50 p-3 text-sm leading-relaxed text-emerald-800">
                  Lamaran Anda disetujui perusahaan. Perusahaan akan menghubungi Anda melalui nomor telepon yang terdaftar untuk proses selanjutnya di luar website.
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
