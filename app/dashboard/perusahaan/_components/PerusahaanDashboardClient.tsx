"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Briefcase,
  Building2,
  ShieldCheck,
  Users,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Plus,
} from "lucide-react";
import CompanyProfileIncompleteBanner from "@/components/CompanyProfileIncompleteBanner";
import { useCompanyProfileAccess } from "@/lib/company-access";

interface CompanyProfile {
  id: string;
  officialName: string | null;
  displayName: string | null;
  legalEntity: string | null;
  sector: string | null;
  employeeCount: string | null;
  websiteUrl: string | null;
  companyDescription: string | null;
  country: string | null;
  province: string | null;
  city: string | null;
  district: string | null;
  postalCode: string | null;
  fullAddress: string | null;
  nib: string | null;
  nibDate: string | null;
  npwp: string | null;
  npwpName: string | null;
  aktaNumber: string | null;
  notarisName: string | null;
  skKemenkumham: string | null;
  licenseType: string | null;
  licenseNumber: string | null;
}

interface UserData {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  hasProfile: boolean;
  profileComplete: boolean;
  displayName?: string | null;
  companyName?: string | null;
  picName?: string | null;
  profile: CompanyProfile | null;
}

export default function PerusahaanDashboardClient() {
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeJobs, setActiveJobs] = useState<number | null>(null);
  const [draftJobs, setDraftJobs] = useState<number | null>(null);
  const [totalApplicants, setTotalApplicants] = useState<number | null>(null);
  const [myJobs, setMyJobs] = useState<
    { id: string; title: string; status: string; deadline: string | null; expiresAt: string | null; applicantsCount: number }[]
  >([]);
  const [latestApplications, setLatestApplications] = useState<
    { id: string; status: string; createdAt: string; applicant: { name: string }; job: { id: string; title: string } }[]
  >([]);
  const [nowMs, setNowMs] = useState<number | null>(null);
  const router = useRouter();
  const companyAccess = useCompanyProfileAccess();

  useEffect(() => {
    fetch("/api/jobs?mine=1", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            jobs?: { id: string; title: string; status: string; deadline: string | null; expiresAt: string | null; applicantsCount: number }[];
          } | null,
        ) => {
          setNowMs(Date.now());
          if (Array.isArray(data?.jobs)) {
            setMyJobs(data.jobs);
            setActiveJobs(data.jobs.filter((job) => job.status === "PUBLISHED").length);
            setDraftJobs(data.jobs.filter((job) => job.status === "DRAFT").length);
          }
        },
      )
      .catch(() => {});
    fetch("/api/company/applications", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            total?: number;
            applications?: { id: string; status: string; createdAt: string; applicant: { name: string }; job: { id: string; title: string } }[];
          } | null,
        ) => {
          if (typeof data?.total === "number") setTotalApplicants(data.total);
          else if (Array.isArray(data?.applications)) setTotalApplicants(data.applications.length);
          if (Array.isArray(data?.applications)) setLatestApplications(data.applications);
        },
      )
      .catch(() => {});

    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data.user && data.user.role === "COMPANY") {
          setUser(data.user);
        } else if (data.user) {
          router.replace("/dashboard/pelamar");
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

  if (!user || user.role !== "COMPANY") {
    return (
      <div className="text-center py-12">
        <ShieldCheck className="w-16 h-16 mx-auto text-slate-300" />
        <h1 className="mt-4 text-xl font-bold text-slate-700">Akses Ditolak</h1>
        <p className="mt-2 text-slate-500">
          Halaman ini hanya untuk mitra perusahaan.
        </p>
      </div>
    );
  }

  const profile = user.profile;

  const stats = [
    {
      label: "Lowongan Aktif",
      value: activeJobs === null ? "..." : String(activeJobs),
      icon: Briefcase,
      color: "text-blue-600 bg-blue-50",
    },
    {
      label: "Total Pelamar",
      value: totalApplicants === null ? "..." : String(totalApplicants),
      icon: Users,
      color: "text-emerald-600 bg-emerald-50",
    },
    {
      label: "Profil Perusahaan",
      value: companyAccess.state === "loading" ? "Memeriksa" : companyAccess.isComplete ? "Lengkap" : "Belum",
      icon: Building2,
      color: companyAccess.isComplete
        ? "text-emerald-600 bg-emerald-50"
        : "text-amber-600 bg-amber-50",
    },
    {
      label: "Draf Lowongan",
      value: draftJobs === null ? "..." : String(draftJobs),
      icon: Briefcase,
      color: "text-slate-600 bg-slate-100",
    },
  ];

  const quickActions = [
    {
      label: "Lowongan Saya",
      href: "/dashboard/perusahaan/lowongan",
      icon: Briefcase,
      description: "Kelola lowongan yang sudah dibuat",
    },
    {
      label: "Pelamar Masuk",
      href: "/dashboard/perusahaan/pelamar",
      icon: Users,
      description: "Lihat dan tindak lanjuti lamaran",
    },
    {
      label: "Profil Perusahaan",
      href: "/dashboard/perusahaan/profil",
      icon: Building2,
      description: profile
        ? "Perbarui profil perusahaan"
        : "Lengkapi profil perusahaan",
    },
  ];

  const submittedApplications = latestApplications.filter((app) => app.status === "SUBMITTED");
  const attentionItems: { label: string; description: string; href: string }[] = [];
  if (companyAccess.state !== "loading" && !companyAccess.isComplete) {
    attentionItems.push({
      label: "Profil perusahaan belum lengkap",
      description: "Lengkapi identitas dan lokasi agar dapat menerbitkan lowongan.",
      href: "/dashboard/perusahaan/profil",
    });
  }
  if (submittedApplications.length > 0) {
    attentionItems.push({
      label: `${submittedApplications.length} lamaran baru belum ditinjau`,
      description: "Tinjau pelamar yang masuk ke lowongan Anda.",
      href: "/dashboard/perusahaan/pelamar",
    });
  }
  const today = nowMs === null ? null : new Date(nowMs);
  for (const job of myJobs) {
    if (!today) break;
    if (job.status !== "PUBLISHED") continue;
    const deadlineValue = job.deadline ?? job.expiresAt;
    if (!deadlineValue) continue;
    const days = Math.ceil((new Date(deadlineValue).getTime() - today.getTime()) / 86_400_000);
    if (days >= 0 && days <= 7) {
      attentionItems.push({
        label: `Lowongan "${job.title}" segera berakhir`,
        description:
          days === 0
            ? "Batas lamaran hari ini. Perpanjang dari halaman edit bila perlu."
            : `Batas lamaran ${days} hari lagi. Perpanjang dari halaman edit bila perlu.`,
        href: `/dashboard/perusahaan/lowongan/buat/${job.id}/edit`,
      });
    }
  }

  const statusShortLabels: Record<string, string> = {
    SUBMITTED: "Baru",
    REVIEWED: "Ditinjau",
    SHORTLISTED: "Seleksi berkas",
    INTERVIEW: "Wawancara",
    ACCEPTED: "Diterima",
    HIRED: "Bekerja",
    REJECTED: "Ditolak",
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#142540]">
            Selamat datang, {user.displayName || user.companyName || profile?.displayName || user.name}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Dashboard mitra perusahaan POLIRAN
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold">
            <Building2 className="w-3 h-3" />
            Mitra Perusahaan
          </span>
        </div>
      </div>

      <CompanyProfileIncompleteBanner />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <div
            key={index}
            className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {stat.label}
                </p>
                <p className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#142540]">
                  {stat.value}
                </p>
              </div>
              <div className={`p-2 rounded-lg ${stat.color}`}>
                <stat.icon className="w-5 h-5" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 bg-white rounded-xl border border-slate-100 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-[#142540] mb-5">Perlu Perhatian Anda</h2>
          {attentionItems.length === 0 ? (
            <div className="flex items-start gap-3 rounded-xl bg-emerald-50 p-4">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
              <p className="text-sm leading-relaxed text-emerald-800">
                Tidak ada yang perlu ditindaklanjuti saat ini. Lowongan dan lamaran Anda terpantau baik.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {attentionItems.map((item) => (
                <li key={`${item.href}-${item.label}`}>
                  <Link
                    href={item.href}
                    className="group flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 transition hover:border-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                  >
                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-[#142540] group-hover:text-amber-800">
                        {item.label}
                      </span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-slate-600">{item.description}</span>
                    </span>
                    <ExternalLink className="ml-auto h-4 w-4 shrink-0 text-slate-400 group-hover:text-amber-700" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="bg-white rounded-xl border border-slate-100 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-[#142540]">Pelamar Terbaru</h2>
            {latestApplications.length > 0 ? (
              <Link href="/dashboard/perusahaan/pelamar" className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1">
                Lihat semua <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </Link>
            ) : null}
          </div>
          {latestApplications.length === 0 ? (
            <p className="text-sm leading-relaxed text-slate-400">
              Belum ada lamaran masuk. Lamaran dari pelamar akan muncul di sini.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {latestApplications.slice(0, 5).map((application) => (
                <li key={application.id} className="flex items-center justify-between gap-3 py-2.5">
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-slate-800">{application.applicant.name}</span>
                    <span className="block truncate text-xs text-slate-500">
                      {application.job.title} ·{" "}
                      {new Date(application.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                    </span>
                  </span>
                  <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">
                    {statusShortLabels[application.status] ?? application.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white rounded-xl border border-slate-100 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold text-[#142540]">Aksi Cepat</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {quickActions.map((action, index) => {
              const isJobAction = action.href.includes("/lowongan");
              const disabled = isJobAction && !companyAccess.canManageJobs;
              const content = (
                <>
                  <div className={`p-2.5 rounded-lg ${disabled ? "bg-slate-100 text-slate-400" : "bg-blue-50 text-blue-600"}`}>
                    <action.icon className="w-5 h-5" />
                  </div>
                  <span className={`text-sm font-semibold text-center ${disabled ? "text-slate-400" : "text-[#142540]"}`}>
                    {action.label}
                  </span>
                  <span className="text-xs text-slate-500 text-center">
                    {disabled ? "Lengkapi profil perusahaan dahulu" : action.description}
                  </span>
                </>
              );
              return disabled ? (
                <span
                  key={index}
                  aria-disabled="true"
                  title="Lengkapi profil perusahaan terlebih dahulu untuk mengelola lowongan"
                  className="flex cursor-not-allowed flex-col items-center gap-3 rounded-xl border border-slate-100 p-4 opacity-60"
                >
                  {content}
                </span>
              ) : (
                <Link
                  key={index}
                  href={action.href}
                  className="flex flex-col items-center gap-3 p-4 rounded-xl border border-slate-100 hover:border-blue-300 hover:bg-blue-50 transition-all"
                >
                  {content}
                </Link>
              );
            })}
          </div>
        </section>

        <section className="bg-white rounded-xl border border-slate-100 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold text-[#142540]">
              Profil Perusahaan
            </h2>
            {profile && (
              <Link
                href="/dashboard/perusahaan/profil"
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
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
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Nama Resmi
                  </p>
                  <p className="font-medium text-slate-700">
                    {profile.officialName ?? "Belum diisi"}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Nama Tampilan
                  </p>
                  <p className="font-medium text-slate-700">
                    {profile.displayName ?? "Belum diisi"}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Bentuk Badan Usaha
                  </p>
                  <p className="font-medium text-slate-700">
                    {profile.legalEntity ?? "Belum diisi"}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Sektor Industri
                  </p>
                  <p className="font-medium text-slate-700">
                    {profile.sector ?? "Belum diisi"}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Kota
                  </p>
                  <p className="font-medium text-slate-700">
                    {profile.city ?? "Belum diisi"}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Skala Karyawan
                  </p>
                  <p className="font-medium text-slate-700">
                    {profile.employeeCount ?? "Belum diisi"}
                  </p>
                </div>
              </div>
              {profile.nib && (
                <div className="pt-4 border-t border-slate-100">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">
                    Legalitas
                  </p>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-500">NIB</span>
                      <span className="font-medium text-slate-700">
                        {profile.nib}
                      </span>
                    </div>
                    {profile.npwp && (
                      <div className="flex justify-between">
                        <span className="text-slate-500">NPWP</span>
                        <span className="font-medium text-slate-700">
                          {profile.npwp}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8">
              <Building2 className="w-12 h-12 mx-auto text-slate-300" />
              <p className="mt-3 text-slate-500">
                Profil perusahaan belum dilengkapi
              </p>
              <Link
                href="/dashboard/perusahaan/profil"
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-[#142540] text-white rounded-lg text-sm font-semibold hover:bg-[#203858] transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Lengkapi Profil</span>
              </Link>
            </div>
          )}
        </section>
      </div>

      <section className="bg-white rounded-xl border border-slate-100 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-[#142540]">
            Lowongan Kerja Perusahaan
          </h2>
          {companyAccess.canManageJobs ? (
            <Link
              href="/dashboard/perusahaan/lowongan"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#142540] text-white rounded-lg text-sm font-semibold hover:bg-[#203858] transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Buat Lowongan</span>
            </Link>
          ) : (
            <span
              aria-disabled="true"
              title="Lengkapi profil perusahaan terlebih dahulu untuk mengelola lowongan"
              className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-lg bg-slate-200 px-3 py-1.5 text-sm font-semibold text-slate-400"
            >
              <Plus className="w-4 h-4" />
              <span>Buat Lowongan</span>
            </span>
          )}
        </div>
        <div className="text-center py-12">
          <Briefcase className="w-16 h-16 mx-auto text-slate-200" />
          <p className="mt-4 text-slate-500">Belum ada lowongan yang dibuat</p>
          <p className="mt-1 text-xs text-slate-400">
            Buat lowongan kerja pertama Anda untuk mulai merekrut
          </p>
        </div>
      </section>

      <section className="bg-white rounded-xl border border-slate-100 p-6 shadow-sm">
        <h2 className="text-lg font-bold text-[#142540] mb-5">
          Pelamar Terbaru
        </h2>
        <div className="text-center py-12">
          <Users className="w-16 h-16 mx-auto text-slate-200" />
          <p className="mt-4 text-slate-500">Belum ada pelamar yang melamar</p>
          <p className="mt-1 text-xs text-slate-400">
            Pelamar akan muncul di sini setelah lowongan dipublikasikan
          </p>
        </div>
      </section>
    </div>
  );
}
