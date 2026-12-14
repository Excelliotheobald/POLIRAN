"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Briefcase, GraduationCap, User, ShieldCheck, ArrowRight, ExternalLink } from "lucide-react";
import { useOpenJobs } from "@/lib/jobs";
import { getVerificationLabel } from "@/lib/profile-options";

type MyApplication = {
  id: string;
  status: string;
  createdAt: string;
  job: { id: string; title: string; city: string; company: { displayName: string } };
};

const APPLICATION_STATUS_LABELS: Record<string, string> = {
  SUBMITTED: "Baru masuk",
  REVIEWED: "Sudah ditinjau",
  SHORTLISTED: "Lolos seleksi berkas",
  INTERVIEW: "Tahap wawancara",
  ACCEPTED: "Diterima",
  HIRED: "Sudah bekerja",
  REJECTED: "Ditolak",
};

const ACTIVE_APPLICATION_STATUSES = new Set(["SUBMITTED", "REVIEWED", "SHORTLISTED", "INTERVIEW", "ACCEPTED"]);

interface PelamarProfile {
  id: string;
  nik: string;
  provinsi: string;
  kota: string;
  district: string;
  village: string;
  rt: string;
  rw: string;
  address: string;
  educationLevel: string | null;
  educationMajor: string | null;
  skills: string[];
  interests: string[];
  desiredWorkField: string | null;
  employmentStatus: string | null;
  jobSeekingStatus: string | null;
  verificationStatus: string;
}

interface UserData {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  hasProfile: boolean;
  profileComplete: boolean;
  profile: PelamarProfile | null;
}

export default function PelamarDashboardPage() {
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [applications, setApplications] = useState<MyApplication[] | null>(null);
  const { status: jobsStatus, jobs: latestJobs, retry: retryJobs } = useOpenJobs(6);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data.user && data.user.role === "JOB_SEEKER") {
          setUser(data.user);
          fetch("/api/applications", { cache: "no-store" })
            .then((res) => (res.ok ? res.json() : null))
            .then((appsData: { applications?: MyApplication[] } | null) => {
              setApplications(appsData?.applications ?? []);
            })
            .catch(() => setApplications([]));
        } else if (data.user) {
          router.replace("/dashboard/perusahaan");
        } else {
          router.replace("/login");
        }
      })
      .catch(() => router.replace("/login"))
      .finally(() => setLoading(false));
  }, [router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user || user.role !== "JOB_SEEKER") {
    return (
      <div className="text-center py-12">
        <ShieldCheck className="w-16 h-16 mx-auto text-slate-300" />
        <h1 className="mt-4 text-xl font-bold text-slate-700">Akses Ditolak</h1>
        <p className="mt-2 text-slate-500">Halaman ini hanya untuk pelamar kerja.</p>
      </div>
    );
  }

  const profile = user.profile;

  const activeApplications = applications?.filter((app) => ACTIVE_APPLICATION_STATUSES.has(app.status)).length;

  const stats = [
    { label: "Lamaran Aktif", value: activeApplications === undefined ? "..." : String(activeApplications), icon: Briefcase, color: "text-blue-600 bg-blue-50" },
    { label: "Pelatihan Diikuti", value: "0", icon: GraduationCap, color: "text-emerald-600 bg-emerald-50" },
    { label: "Profil Kelengkapan", value: profile ? "100%" : "0%", icon: User, color: "text-amber-600 bg-amber-50" },
    { label: "Status Verifikasi", value: getVerificationLabel(profile?.verificationStatus), icon: ShieldCheck, color: profile?.verificationStatus === "VERIFIED" ? "text-emerald-600 bg-emerald-50" : "text-amber-600 bg-amber-50" },
  ];

  const quickActions = [
    { label: "Cari Lowongan", href: "/lowongan-pekerjaan", icon: Briefcase, description: "Temukan pekerjaan yang cocok" },
    { label: "Profil Saya", href: "/profil", icon: User, description: "Perbarui data & keahlian Anda" },
    { label: "Lengkapi Profil", href: "/lengkapi-profil", icon: ShieldCheck, description: profile ? "Perbarui data profil" : "Lengkapi data profil" },
  ];

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#132238]">Selamat datang, {user.name}</h1>
          <p className="mt-1 text-sm text-slate-500">Dashboard pelamar kerja POLIRAN</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-semibold">
            <ShieldCheck className="w-3 h-3" />
            Pelamar Kerja
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{stat.label}</p>
                <p className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#132238]">{stat.value}</p>
              </div>
              <div className={`p-2 rounded-lg ${stat.color}`}>
                <stat.icon className="w-5 h-5" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <section className="bg-white rounded-xl border border-slate-100 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-[#132238]">Lamaran Saya</h2>
          <Link href="/lowongan-pekerjaan" className="text-xs font-semibold text-amber-600 hover:text-amber-700 flex items-center gap-1">
            Cari lowongan <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
        {applications === null ? (
          <p className="text-sm text-slate-400">Memuat lamaran...</p>
        ) : applications.length === 0 ? (
          <p className="text-sm text-slate-500">
            Belum ada lamaran yang dikirim. Status lamaran yang Anda kirim akan terpantau di sini.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {applications.slice(0, 5).map((application) => (
              <li key={application.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <Link href={`/lowongan-pekerjaan/${application.job.id}`} className="truncate font-semibold text-slate-800 hover:text-amber-700">
                    {application.job.title}
                  </Link>
                  <p className="truncate text-xs text-slate-500">
                    {application.job.company.displayName} · {application.job.city}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                    application.status === "REJECTED"
                      ? "bg-red-50 text-red-700"
                      : application.status === "HIRED" || application.status === "ACCEPTED"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-800"
                  }`}
                >
                  {APPLICATION_STATUS_LABELS[application.status] ?? application.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white rounded-xl border border-slate-100 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold text-[#132238]">Aksi Cepat</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {quickActions.map((action, index) => (
              <Link
                key={index}
                href={action.href}
                className="flex flex-col items-center gap-3 p-4 rounded-xl border border-slate-100 hover:border-amber-300 hover:bg-amber-50 transition-all"
              >
                <div className="p-2.5 rounded-lg bg-amber-50 text-amber-600">
                  <action.icon className="w-5 h-5" />
                </div>
                <span className="text-sm font-semibold text-[#132238] text-center">{action.label}</span>
                <span className="text-xs text-slate-500 text-center">{action.description}</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-xl border border-slate-100 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold text-[#132238]">Profil Anda</h2>
            {profile && (
              <Link
                href="/lengkapi-profil"
                className="text-xs font-semibold text-amber-600 hover:text-amber-700 flex items-center gap-1"
              >
                <ExternalLink className="w-3 h-3" />
                Edit
              </Link>
            )}
          </div>
          {profile ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">NIK</p>
                  <p className="font-medium text-slate-700">{profile.nik}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Domisili</p>
                  <p className="font-medium text-slate-700">{profile.village}, {profile.district}, {profile.kota}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Pendidikan</p>
                  <p className="font-medium text-slate-700">{profile.educationLevel ?? "Belum diisi"}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Status Verifikasi</p>
                  <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold ${
                    profile.verificationStatus === "VERIFIED"
                      ? "bg-emerald-50 text-emerald-700"
                      : profile.verificationStatus === "PENDING"
                      ? "bg-amber-50 text-amber-700"
                      : "bg-red-50 text-red-700"
                  }`}>
                    {getVerificationLabel(profile.verificationStatus)}
                  </span>
                </div>
              </div>
              {(profile.skills?.length ?? 0) > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">Keahlian</p>
                  <div className="flex flex-wrap gap-2">
                    {profile.skills.slice(0, 5).map((skill, i) => (
                      <span key={i} className="px-2 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-medium">{skill}</span>
                    ))}
                    {profile.skills.length > 5 && (
                      <span className="px-2 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-medium">+{profile.skills.length - 5} lagi</span>
                    )}
                  </div>
                </div>
              )}
              {(profile.interests?.length ?? 0) > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">Minat Pekerjaan</p>
                  <div className="flex flex-wrap gap-2">
                    {profile.interests.slice(0, 5).map((interest, i) => (
                      <span key={i} className="px-2 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-medium">{interest}</span>
                    ))}
                    {profile.interests.length > 5 && (
                      <span className="px-2 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-medium">+{profile.interests.length - 5} lagi</span>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8">
              <User className="w-12 h-12 mx-auto text-slate-300" />
              <p className="mt-3 text-slate-500">Profil belum dilengkapi</p>
              <Link
                href="/lengkapi-profil"
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-[#132238] text-white rounded-lg text-sm font-semibold hover:bg-[#0b172a] transition-colors"
              >
                <span>Lengkapi Profil</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}
        </section>
      </div>

      <section className="bg-white rounded-xl border border-slate-100 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-[#132238]">Lowongan Terbaru untuk Anda</h2>
          <Link href="/lowongan-pekerjaan" className="text-xs font-semibold text-amber-600 hover:text-amber-700 flex items-center gap-1">
            Lihat semua <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
        {jobsStatus === "loading" ? (
          <div className="flex items-center justify-center py-12" aria-busy="true" aria-label="Memuat lowongan terbaru">
            <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : jobsStatus === "error" ? (
          <div className="text-center py-12">
            <p className="text-slate-500">Lowongan terbaru belum bisa dimuat.</p>
            <button
              type="button"
              onClick={retryJobs}
              className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-[#132238] px-4 text-xs font-bold text-white transition hover:bg-[#0b172a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238] cursor-pointer"
            >
              Coba lagi
            </button>
          </div>
        ) : latestJobs.length === 0 ? (
          <div className="text-center py-12">
            <Briefcase className="w-16 h-16 mx-auto text-slate-200" />
            <p className="mt-4 text-slate-500">Belum ada lowongan yang dibuka</p>
            <p className="mt-1 text-xs text-slate-400">Lowongan baru dari mitra akan tampil di sini.</p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {latestJobs.map((job) => (
              <li key={job.id}>
                <Link href={`/lowongan-pekerjaan/${job.id}`} className="flex items-center justify-between gap-3 py-3 group">
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-slate-800 group-hover:text-amber-700">{job.title}</span>
                    <span className="block truncate text-xs text-slate-500">
                      {job.company} · {job.location}
                      {job.deadline ? ` · s.d. ${job.deadline}` : ""}
                    </span>
                  </span>
                  <ArrowRight className="w-4 h-4 shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-amber-600" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="bg-white rounded-xl border border-slate-100 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-[#132238]">Program Pelatihan Tersedia</h2>
          <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-800">
            Segera hadir
          </span>
        </div>
        <div className="text-center py-12">
          <GraduationCap className="w-16 h-16 mx-auto text-slate-200" />
          <p className="mt-4 text-slate-500">Program pelatihan sedang disiapkan</p>
          <p className="mt-1 text-xs text-slate-400">Pantau pengumuman POLIRAN untuk jadwal pembukaannya.</p>
        </div>
      </section>
    </div>
  );
}
