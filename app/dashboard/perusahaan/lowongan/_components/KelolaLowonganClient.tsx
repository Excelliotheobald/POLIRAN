"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  Edit,
  Trash2,
  Eye,
  Plus,
  Search,
  ChevronDown,
  UsersRound,
} from "lucide-react";
import { toast } from "sonner";
import CompanyProfileIncompleteBanner from "@/components/CompanyProfileIncompleteBanner";
import { useCompanyProfileAccess } from "@/lib/company-access";

interface JobVacancy {
  id: string;
  title: string;
  category: string;
  location: string;
  employmentType: string;
  workSystem: string;
  status: "DRAFT" | "PUBLISHED" | "CLOSED" | "EXPIRED";
  applicantsCount: number;
  viewsCount: number;
  createdAt: string;
  updatedAt: string;
  expiresAt: string | null;
}

const STATUS_CONFIG = {
  DRAFT: { label: "Draf", color: "bg-slate-100 text-slate-700", icon: Briefcase },
  PUBLISHED: { label: "Dipublikasikan", color: "bg-emerald-100 text-emerald-700", icon: Briefcase },
  CLOSED: { label: "Ditutup", color: "bg-amber-100 text-amber-700", icon: Briefcase },
  EXPIRED: { label: "Kedaluwarsa", color: "bg-red-100 text-red-700", icon: Briefcase },
} as const;

export default function KelolaLowonganClient() {
  const [jobs, setJobs] = useState<JobVacancy[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "most-applicants" | "most-views">("newest");
  const [nowMs, setNowMs] = useState<number | null>(null);
  const companyAccess = useCompanyProfileAccess();
  const canManageJobs = companyAccess.canManageJobs;

  useEffect(() => {
    fetch("/api/jobs?mine=1", { cache: "no-store" })
      .then((response) => response.json())
      .then((data: { jobs?: JobVacancy[] }) => {
        setNowMs(Date.now());
        setJobs(data.jobs ?? []);
      })
      .catch(() => setJobs([]));
  }, []);

  const filteredJobs = jobs
    .filter((job) => {
      const matchesSearch =
        job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.location.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === "all" || job.status === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "newest":
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case "oldest":
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case "most-applicants":
          return b.applicantsCount - a.applicantsCount;
        case "most-views":
          return b.viewsCount - a.viewsCount;
      }
    });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const handleDelete = async (id: string) => {
    if (!canManageJobs) {
      toast.error("Lengkapi profil perusahaan terlebih dahulu untuk mengelola lowongan.");
      return;
    }
    if (confirm("Apakah Anda yakin ingin menghapus lowongan ini? Tindakan ini tidak dapat dibatalkan.")) {
      const response = await fetch(`/api/jobs/${id}`, { method: "DELETE" });
      if (response.ok) {
        setJobs((prev) => prev.filter((job) => job.id !== id));
      } else {
        const data = await response.json().catch(() => null);
        toast.error(data?.error || "Lowongan belum bisa dihapus.");
      }
    }
  };

  const statusTabs = [
    { value: "all", label: "Semua", count: jobs.length },
    { value: "PUBLISHED", label: "Aktif", count: jobs.filter((job) => job.status === "PUBLISHED").length },
    { value: "DRAFT", label: "Draf", count: jobs.filter((job) => job.status === "DRAFT").length },
    { value: "CLOSED", label: "Ditutup", count: jobs.filter((job) => job.status === "CLOSED").length },
    { value: "EXPIRED", label: "Kedaluwarsa", count: jobs.filter((job) => job.status === "EXPIRED").length },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#142540]">
            Lowongan Saya
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Lihat, edit, dan kelola semua lowongan yang sudah Anda buat
          </p>
        </div>
        {canManageJobs ? (
          <Link
            href="/dashboard/perusahaan/lowongan/buat"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#142540] text-white rounded-lg text-sm font-semibold hover:bg-[#203858] transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Buat Lowongan Baru</span>
          </Link>
        ) : (
          <span
            aria-disabled="true"
            title="Lengkapi profil perusahaan terlebih dahulu untuk mengelola lowongan"
            className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-lg bg-slate-200 px-4 py-2 text-sm font-semibold text-slate-400"
          >
            <Plus className="w-4 h-4" />
            <span>Buat Lowongan Baru</span>
          </span>
        )}
      </div>

      <CompanyProfileIncompleteBanner />

      <div className="bg-white rounded-xl border border-slate-100 p-4 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Cari lowongan..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-800 outline-none transition focus:border-[#fbbf24] focus:bg-white focus:ring-2 focus:ring-[#fbbf24]/25"
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="flex-1 sm:w-48 px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-800 outline-none transition focus:border-[#fbbf24] focus:bg-white focus:ring-2 focus:ring-[#fbbf24]/25 appearance-none pr-10"
              >
                <option value="newest">Terbaru</option>
                <option value="oldest">Terlama</option>
                <option value="most-applicants">Pelamar Terbanyak</option>
                <option value="most-views">Dilihat Terbanyak</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
            </div>
          </div>
        </div>

        <div className="mb-5 flex flex-wrap gap-2" aria-label="Saring berdasarkan status">
          {statusTabs.map((tab) => {
            const active = statusFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                aria-pressed={active}
                onClick={() => setStatusFilter(tab.value)}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#142540] ${
                  active
                    ? "bg-[#142540] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {tab.label}
                <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${active ? "bg-white/20 text-white" : "bg-white text-slate-500"}`}>
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {filteredJobs.length === 0 ? (
          <div className="text-center py-12">
            <Briefcase className="w-16 h-16 mx-auto text-slate-200" />
            <p className="mt-4 text-slate-500">
              {searchQuery || statusFilter !== "all" ? "Tidak ada lowongan yang sesuai filter" : "Belum ada lowongan yang dibuat"}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {searchQuery || statusFilter !== "all"
                ? "Coba ubah filter atau kata kunci pencarian"
                : "Buat lowongan kerja pertama Anda untuk mulai merekrut"}
            </p>
            {!searchQuery && statusFilter === "all" && canManageJobs && (
              <Link
                href="/dashboard/perusahaan/lowongan/buat"
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-[#142540] text-white rounded-lg text-sm font-semibold hover:bg-[#203858] transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Buat Lowongan</span>
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredJobs.map((job) => {
              const statusConfig = STATUS_CONFIG[job.status];
              const StatusIcon = statusConfig.icon;
              const daysUntilDeadline =
                job.expiresAt && nowMs !== null
                  ? Math.ceil((new Date(job.expiresAt).getTime() - nowMs) / 86_400_000)
                  : null;
              return (
                <div
                  key={job.id}
                  className="rounded-xl border border-slate-100 hover:border-slate-200 transition-colors"
                >
                  <div className="p-4 sm:p-5">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3">
                          <h3 className="font-bold text-[#142540] truncate">{job.title}</h3>
                          <StatusIcon className="h-4 w-4 shrink-0" />
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusConfig.color}`}
                          >
                            {statusConfig.label}
                          </span>
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-slate-500">
                          <span className="flex items-center gap-1">
                            <Briefcase className="h-3.5 w-3.5" />
                            {job.category}
                          </span>
                          <span className="flex items-center gap-1">
                            <Briefcase className="h-3.5 w-3.5" />
                            {job.location}
                          </span>
                          <span className="flex items-center gap-1">
                            <Briefcase className="h-3.5 w-3.5" />
                            {job.employmentType}
                          </span>
                          <span className="flex items-center gap-1">
                            <Briefcase className="h-3.5 w-3.5" />
                            {job.workSystem}
                          </span>
                        </div>
                        <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-400">
                          <span className="flex items-center gap-1">
                            <Briefcase className="h-3 w-3" />
                            Dibuat: {formatDate(job.createdAt)}
                          </span>
                          {job.updatedAt !== job.createdAt && (
                            <span className="flex items-center gap-1">
                              <Briefcase className="h-3 w-3" />
                              Diperbarui: {formatDate(job.updatedAt)}
                            </span>
                          )}
                          {job.expiresAt && (
                            <span
                              className={`flex items-center gap-1 ${
                                daysUntilDeadline !== null && daysUntilDeadline < 0
                                  ? "font-semibold text-red-600"
                                  : daysUntilDeadline !== null && daysUntilDeadline <= 7
                                    ? "font-semibold text-amber-700"
                                    : ""
                              }`}
                            >
                              <Briefcase className="h-3 w-3" />
                              Berakhir: {formatDate(job.expiresAt)}
                              {daysUntilDeadline !== null && daysUntilDeadline >= 0 && daysUntilDeadline <= 7
                                ? ` (${daysUntilDeadline === 0 ? "hari ini" : `${daysUntilDeadline} hari lagi`})`
                                : ""}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:ml-4">
                        <div className="flex items-center gap-4 text-sm text-slate-500">
                          <div className="flex items-center gap-1">
                            <Eye className="h-4 w-4" />
                            <span>{job.viewsCount.toLocaleString()}</span>
                          </div>
                          <Link
                            href={`/dashboard/perusahaan/pelamar?jobId=${job.id}`}
                            title="Lihat pelamar untuk lowongan ini"
                            className="inline-flex min-h-9 items-center gap-1 rounded-lg px-1.5 font-semibold text-slate-600 transition hover:bg-amber-50 hover:text-amber-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                          >
                            <UsersRound className="h-4 w-4" aria-hidden="true" />
                            <span>{job.applicantsCount.toLocaleString()}</span>
                            <span className="sr-only">pelamar untuk {job.title}</span>
                          </Link>
                        </div>
                        <div className="flex items-center gap-2">
                          {canManageJobs ? (
                            <>
                              <Link
                                href={`/dashboard/perusahaan/lowongan/buat/${job.id}/edit`}
                                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#142540] transition-colors"
                                title="Edit lowongan"
                              >
                                <Edit className="h-4 w-4" />
                              </Link>
                              <Link
                                href="/dashboard/perusahaan/lowongan/buat"
                                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-blue-600 transition-colors"
                                title="Tambah lowongan baru"
                              >
                                <Plus className="h-4 w-4" />
                              </Link>
                            </>
                          ) : (
                            <>
                              <span aria-disabled="true" title="Lengkapi profil perusahaan terlebih dahulu untuk mengelola lowongan" className="cursor-not-allowed p-2 text-slate-300">
                                <Edit className="h-4 w-4" />
                              </span>
                              <span aria-disabled="true" title="Lengkapi profil perusahaan terlebih dahulu untuk mengelola lowongan" className="cursor-not-allowed p-2 text-slate-300">
                                <Plus className="h-4 w-4" />
                              </span>
                            </>
                          )}
                          <button
                            onClick={() => handleDelete(job.id)}
                            disabled={!canManageJobs}
                            aria-disabled={!canManageJobs}
                            className="p-2 rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors disabled:cursor-not-allowed disabled:text-slate-300 disabled:hover:bg-transparent"
                            title={canManageJobs ? "Hapus lowongan" : "Lengkapi profil perusahaan terlebih dahulu untuk mengelola lowongan"}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
