"use client";

import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  BriefcaseBusiness,
  Building2,
  CalendarClock,
  Layers,
  MapPin,
  Wallet,
} from "lucide-react";
import { getCompanyInitials, type Job } from "@/lib/jobs";

const deadlineFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function formatDeadline(isoDate: string) {
  const date = new Date(`${isoDate}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? isoDate : deadlineFormatter.format(date);
}

interface JobCardProps {
  job: Job;
  isBookmarked: boolean;
  onToggleBookmark: (job: Job) => void;
  detailHref?: string;
  /** Controls the bookmark affordance for the current viewer role. */
  bookmarkState?: "enabled" | "restricted" | "hidden" | "loading";
  /** Company/other viewers only preview the public listing. */
  previewOnly?: boolean;
}

/**
 * Shared job listing card used on both the job board and homepage latest jobs.
 */
export default function JobCard({
  job,
  isBookmarked,
  onToggleBookmark,
  detailHref,
  bookmarkState = "enabled",
  previewOnly = false,
}: JobCardProps) {
  const initials = getCompanyInitials(job.company);

  const detailActionClass =
    "inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#0f172a] px-3 py-1.5 text-xs font-semibold text-white transition-colors duration-200 group-hover:bg-[#F59E0B] group-hover:text-[#0f172a]";
  const detailActionLabel = previewOnly ? "Pratinjau" : "Lihat Detail";

  return (
    <article
      data-purpose="job-card"
      className="group relative flex flex-col overflow-hidden rounded-none border border-[#132238]/12 bg-white shadow-sm transition-all duration-200 ease-out hover:border-[#F59E0B]/50 hover:shadow-[0_12px_28px_-10px_rgba(14,29,53,0.10)] focus-within:border-[#132238]/50 focus-within:ring-2 focus-within:ring-[#F59E0B]/20"
    >
      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div className="flex items-start gap-3.5 sm:gap-4">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xs font-bold tracking-tight text-white sm:h-12 sm:w-12 sm:text-sm ${job.companyLogo ? "bg-white" : "bg-[#132238]"}`}
          >
            {job.companyLogo ? (
              <img
                src={job.companyLogo}
                alt={`Logo ${job.company}`}
                className="h-full w-full object-contain"
              />
            ) : initials ? (
              <span aria-hidden="true">{initials}</span>
            ) : (
              <Building2 className="h-5 w-5 text-white" aria-hidden="true" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <p className="min-w-0 truncate text-xs font-semibold text-[#243B53] sm:text-[13px]">
                {job.company}
              </p>
              <span
                className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  job.employment === "Penuh Waktu"
                    ? "bg-[#e9eef6] text-[#132238]"
                    : "bg-amber-100/90 text-amber-900 ring-1 ring-inset ring-amber-300/70"
                }`}
              >
                {job.employment}
              </span>
            </div>

            <h3 className="mt-2 text-[15px] font-bold leading-snug text-[#0f172a] sm:mt-2.5 sm:text-lg">
              {detailHref ? (
                <Link
                  href={detailHref}
                  className="transition-colors duration-150 group-hover:text-[#F59E0B] focus:outline-none"
                >
                  <span className="line-clamp-2 sm:line-clamp-1">{job.title}</span>
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => {}}
                  className="cursor-pointer text-left transition-colors duration-150 group-hover:text-[#F59E0B] focus:outline-none"
                >
                  <span className="line-clamp-2 sm:line-clamp-1">{job.title}</span>
                </button>
              )}
            </h3>

            <dl className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 sm:mt-3 sm:text-[13px]">
              <div className="flex items-center gap-1.5">
                <dt className="sr-only">Lokasi</dt>
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#243B53]/65" aria-hidden="true" />
                <dd>{job.location} · {job.workSystem}</dd>
              </div>
              <div className="flex items-center gap-1.5">
                <dt className="sr-only">Pengalaman</dt>
                <BriefcaseBusiness className="h-3.5 w-3.5 shrink-0 text-[#243B53]/65" aria-hidden="true" />
                <dd>{job.experience}</dd>
              </div>
              <div className="flex items-center gap-1.5">
                <dt className="sr-only">Kategori</dt>
                <Layers className="h-3.5 w-3.5 shrink-0 text-[#243B53]/65" aria-hidden="true" />
                <dd>{job.category}</dd>
              </div>
              <div className="flex items-center gap-1.5">
                <dt className="sr-only">Gaji</dt>
                <Wallet className="h-3.5 w-3.5 shrink-0 text-[#243B53]/65" aria-hidden="true" />
                <dd>{job.salary}</dd>
              </div>
              <div className="flex items-center gap-1.5">
                <dt className="sr-only">Batas lamaran</dt>
                <CalendarClock className="h-3.5 w-3.5 shrink-0 text-[#243B53]/65" aria-hidden="true" />
                <dd>Tutup {formatDeadline(job.deadline)}</dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-4">
          {bookmarkState === "hidden" ? (
            <span className="inline-flex shrink-0 items-center rounded-full bg-[#eef3ff] px-2.5 py-1 text-[10px] font-semibold text-[#243B53]">
              Pratinjau publik
            </span>
          ) : (
          <button
            type="button"
            disabled={bookmarkState === "loading"}
            onClick={() => onToggleBookmark(job)}
            aria-pressed={isBookmarked}
            aria-label={
              isBookmarked
                ? `Hapus ${job.title} dari simpanan`
                : `Simpan lowongan ${job.title}`
            }
            title={isBookmarked ? "Tersimpan di browser" : "Simpan lowongan"}
            className={`inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border transition-all duration-150 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] disabled:cursor-wait disabled:opacity-50 ${
              isBookmarked
                ? "border-amber-300 bg-amber-100/90 text-[#B45309] shadow-xs hover:bg-amber-100"
                : bookmarkState === "restricted"
                  ? "border-[#132238]/12 bg-[#FAFBFD] text-[#243B53]/50 hover:border-[#132238]/25 hover:bg-white hover:text-[#132238]"
                  : "border-[#132238]/12 bg-[#FAFBFD] text-[#243B53]/75 hover:border-[#132238]/25 hover:bg-white hover:text-[#132238]"
            }`}
          >
            <Bookmark
              className={`h-4 w-4 transition-transform duration-150 ${
                isBookmarked ? "scale-110 fill-[#F59E0B] text-[#B45309]" : ""
              }`}
              aria-hidden="true"
            />
          </button>
          )}

          {detailHref ? (
            <Link href={detailHref} className={detailActionClass}>
              {detailActionLabel}
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          ) : (
            <span className={detailActionClass}>
              {detailActionLabel}
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
