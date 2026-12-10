"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  Building2,
  ShieldCheck,
  Users,
  CheckCircle2,
  Clock,
  AlertCircle,
  ExternalLink,
  MapPin,
  Plus,
} from "lucide-react";
import type { Job } from "@/lib/jobs";

type CompanyJob = Job & { status: string; isOpen: boolean };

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
  profile: CompanyProfile | null;
}

export default function PerusahaanDashboardPage() {
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState<CompanyJob[] | null>(null);
  const [jobsError, setJobsError] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data.user) {
          setUser(data.user);
        }
      })
      .finally(() => setLoading(false));

    fetch("/api/perusahaan/lowongan")
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((data: { jobs?: CompanyJob[] }) => setJobs(data.jobs ?? []))
      .catch(() => setJobsError(true));
  }, []);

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
  const isVerified = profile?.verificationStatus === "VERIFIED";
  const isPending = profile?.verificationStatus === "PENDING";
  const isNeedsRevision = profile?.verificationStatus === "NEEDS_REVISION";
  const isRejected = profile?.verificationStatus === "REJECTED";

  const stats = [
    {
      label: "Lowongan Aktif",
      value: jobs ? String(jobs.filter((job) => job.isOpen).length) : "–",
      icon: Briefcase,
      color: "text-blue-600 bg-blue-50",
    },
    {
      label: "Total Pelamar",
      value: "0",
      icon: Users,
      color: "text-emerald-600 bg-emerald-50",
    },
    {
      label: "Profil Perusahaan",
      value: profile ? "Lengkap" : "Belum",
      icon: Building2,
      color: profile
        ? "text-emerald-600 bg-emerald-50"
        : "text-amber-600 bg-amber-50",
    },
    {
      label: "Status Verifikasi",
      value: profile?.verificationStatus ?? "Belum Daftar",
      icon: ShieldCheck,
      color: isVerified
        ? "text-emerald-600 bg-emerald-50"
        : isPending
          ? "text-amber-600 bg-amber-50"
          : isNeedsRevision
            ? "text-blue-600 bg-blue-50"
            : isRejected
              ? "text-red-600 bg-red-50"
              : "text-slate-600 bg-slate-50",
    },
  ];

  const quickActions = [
    {
      label: "Kelola Lowongan",
      href: "/dashboard/perusahaan/lowongan",
      icon: Briefcase,
      description: "Buat dan kelola lowongan kerja",
    },
    {
      label: "Profil Perusahaan",
      href: "/dashboard/perusahaan/profil",
      icon: Building2,
      description: profile
        ? "Perbarui profil perusahaan"
        : "Lengkapi profil perusahaan",
    },
    {
      label: "Status Verifikasi",
      href: "/dashboard/perusahaan/verifikasi",
      icon: ShieldCheck,
      description: "Pantau status verifikasi mitra",
    },
  ];

  const verificationSteps = [
    {
      step: 1,
      label: "Registrasi Akun",
      completed: true,
      description: "Akun perusahaan telah terdaftar",
    },
    {
      step: 2,
      label: "Profil & Legalitas",
      completed: !!profile,
      description: "Data profil dan dokumen legalitas",
    },
    {
      step: 3,
      label: "Verifikasi Dokumen",
      completed: isVerified,
      description: "Validasi NIB, NPWP, Akta oleh tim",
    },
    {
      step: 4,
      label: "Aktif Mitra",
      completed: isVerified,
      description: "Akses penuh fitur mitra POLIRAN",
    },
  ];

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#142540]">
            Selamat datang, {user.name}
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
          <h2 className="text-lg font-bold text-[#142540] mb-5">
            Progres Verifikasi Mitra
          </h2>
          <div className="space-y-4">
            {verificationSteps.map((step, index) => (
              <div key={index} className="flex items-start gap-4">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                      step.completed
                        ? "bg-emerald-500 text-white"
                        : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    {step.completed ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : (
                      step.step
                    )}
                  </div>
                  <div
                    className={`w-0.5 flex-1 mt-1 ${index < verificationSteps.length - 1 ? "h-full" : "hidden"} ${step.completed ? "bg-emerald-500" : "bg-slate-100"}`}
                  />
                </div>
                <div className="flex-1 pt-1">
                  <div className="flex items-center justify-between">
                    <span
                      className={`font-medium ${step.completed ? "text-slate-700" : "text-slate-500"}`}
                    >
                      {step.label}
                    </span>
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                        step.completed
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-50 text-slate-500"
                      }`}
                    >
                      {step.completed ? "Selesai" : "Menunggu"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-xl border border-slate-100 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold text-[#142540]">
              Status Verifikasi
            </h2>
          </div>
          <div
            className={`p-4 rounded-xl border ${
              isVerified
                ? "border-emerald-200 bg-emerald-50"
                : isPending
                  ? "border-amber-200 bg-amber-50"
                  : isNeedsRevision
                    ? "border-blue-200 bg-blue-50"
                    : isRejected
                      ? "border-red-200 bg-red-50"
                      : "border-slate-200 bg-slate-50"
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`p-2 rounded-lg ${
                  isVerified
                    ? "bg-emerald-100 text-emerald-600"
                    : isPending
                      ? "bg-amber-100 text-amber-600"
                      : isNeedsRevision
                        ? "bg-blue-100 text-blue-600"
                        : isRejected
                          ? "bg-red-100 text-red-600"
                          : "bg-slate-100 text-slate-500"
                }`}
              >
                {isVerified && <CheckCircle2 className="w-5 h-5" />}
                {isPending && <Clock className="w-5 h-5 animate-spin" />}
                {isNeedsRevision && <AlertCircle className="w-5 h-5" />}
                {isRejected && <AlertCircle className="w-5 h-5" />}
                {!profile && <Building2 className="w-5 h-5" />}
              </div>
              <div>
                <p className="font-semibold text-[#142540]">
                  {isVerified
                    ? "Terverifikasi"
                    : isPending
                      ? "Menunggu Verifikasi"
                      : isNeedsRevision
                        ? "Perlu Revisi"
                        : isRejected
                          ? "Ditolak"
                          : "Belum Mendaftar"}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {isVerified
                    ? "Akun perusahaan Anda telah diverifikasi dan aktif sebagai mitra POLIRAN."
                    : isPending
                      ? "Dokumen Anda sedang diverifikasi oleh tim POLIRAN."
                      : isNeedsRevision
                        ? "Dokumen perlu diperbaiki. Silakan cek detail verifikasi."
                        : isRejected
                          ? "Pengajuan verifikasi ditolak. Hubungi tim POLIRAN untuk informasi lebih lanjut."
                          : "Lengkapi profil perusahaan untuk memulai proses verifikasi."}
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white rounded-xl border border-slate-100 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold text-[#142540]">Aksi Cepat</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {quickActions.map((action, index) => (
              <Link
                key={index}
                href={action.href}
                className="flex flex-col items-center gap-3 p-4 rounded-xl border border-slate-100 hover:border-blue-300 hover:bg-blue-50 transition-all"
              >
                <div className="p-2.5 rounded-lg bg-blue-50 text-blue-600">
                  <action.icon className="w-5 h-5" />
                </div>
                <span className="text-sm font-semibold text-[#142540] text-center">
                  {action.label}
                </span>
                <span className="text-xs text-slate-500 text-center">
                  {action.description}
                </span>
              </Link>
            ))}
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
          <Link
            href="/dashboard/perusahaan/lowongan/buat"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#142540] text-white rounded-lg text-sm font-semibold hover:bg-[#203858] transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Buat Lowongan</span>
          </Link>
        </div>
        {jobsError ? (
          <p className="py-12 text-center text-sm text-slate-500" role="alert">
            Daftar lowongan belum bisa dimuat. Muat ulang halaman untuk mencoba lagi.
          </p>
        ) : jobs === null ? (
          <div className="space-y-3" aria-busy="true" aria-label="Memuat lowongan">
            {[0, 1].map((item) => (
              <div key={item} className="h-16 animate-pulse rounded-lg bg-slate-50" />
            ))}
          </div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-12">
            <Briefcase className="w-16 h-16 mx-auto text-slate-200" />
            <p className="mt-4 text-slate-500">Belum ada lowongan yang dibuat</p>
            <p className="mt-1 text-xs text-slate-400">
              Buat lowongan kerja pertama Anda untuk mulai merekrut
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {jobs.map((job) => (
              <li key={job.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-[#142540]">{job.title}</p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                    <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      {job.location} · {job.employment} · Tutup {job.deadline}
                    </span>
                  </p>
                </div>
                <span
                  className={`inline-flex w-fit shrink-0 items-center rounded-full px-2.5 py-1 text-xs font-semibold ${
                    job.isOpen ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {job.isOpen ? "Tayang" : job.status === "PUBLISHED" ? "Lewat batas" : "Ditutup"}
                </span>
              </li>
            ))}
          </ul>
        )}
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
