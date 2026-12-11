"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Briefcase, GraduationCap, User, ShieldCheck, ArrowRight, ExternalLink } from "lucide-react";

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
  const router = useRouter();

  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data.user && data.user.role === "JOB_SEEKER") {
          setUser(data.user);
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

  const stats = [
    { label: "Lamaran Aktif", value: "0", icon: Briefcase, color: "text-blue-600 bg-blue-50" },
    { label: "Pelatihan Diikuti", value: "0", icon: GraduationCap, color: "text-emerald-600 bg-emerald-50" },
    { label: "Profil Kelengkapan", value: profile ? "100%" : "0%", icon: User, color: "text-amber-600 bg-amber-50" },
    { label: "Status Verifikasi", value: profile?.verificationStatus ?? "Belum", icon: ShieldCheck, color: profile?.verificationStatus === "VERIFIED" ? "text-emerald-600 bg-emerald-50" : "text-amber-600 bg-amber-50" },
  ];

  const quickActions = [
    { label: "Cari Lowongan", href: "/dashboard/pelamar/lowongan", icon: Briefcase, description: "Temukan pekerjaan yang cocok" },
    { label: "Pelatihan Tersedia", href: "/dashboard/pelamar/pelatihan", icon: GraduationCap, description: "Tingkatkan keterampilan Anda" },
    { label: "Lengkapi Profil", href: "/lengkapi-profil", icon: User, description: profile ? "Perbarui data profil" : "Lengkapi data profil" },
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
                    {profile.verificationStatus}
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
          <Link href="/dashboard/pelamar/lowongan" className="text-xs font-semibold text-amber-600 hover:text-amber-700 flex items-center gap-1">
            Lihat semua <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
        <div className="text-center py-12">
          <Briefcase className="w-16 h-16 mx-auto text-slate-200" />
          <p className="mt-4 text-slate-500">Belum ada lowongan yang ditampilkan</p>
          <p className="mt-1 text-xs text-slate-400">Fitur pencarian lowongan akan segera hadir</p>
        </div>
      </section>

      <section className="bg-white rounded-xl border border-slate-100 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-[#132238]">Program Pelatihan Tersedia</h2>
          <Link href="/dashboard/pelamar/pelatihan" className="text-xs font-semibold text-amber-600 hover:text-amber-700 flex items-center gap-1">
            Lihat semua <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
        <div className="text-center py-12">
          <GraduationCap className="w-16 h-16 mx-auto text-slate-200" />
          <p className="mt-4 text-slate-500">Belum ada program pelatihan yang ditampilkan</p>
          <p className="mt-1 text-xs text-slate-400">Fitur pelatihan akan segera hadir</p>
        </div>
      </section>
    </div>
  );
}
