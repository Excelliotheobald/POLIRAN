"use client";

import Link from "next/link";
import { ArrowRight, TriangleExclamationPoint } from "lucide-react";
import { useCompanyProfileAccess } from "@/lib/company-access";

/**
 * Persistent notice shown to companies whose profile is incomplete.
 * They cannot create or manage job postings until the profile is complete.
 */
export default function CompanyProfileIncompleteBanner() {
  const access = useCompanyProfileAccess();

  if (access.state !== "incomplete") return null;

  return (
    <div
      className="flex flex-col gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between"
      role="status"
    >
      <div className="flex items-start gap-3">
        <TriangleExclamationPoint className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
        <div>
          <h2 className="text-sm font-bold text-amber-950">Profil perusahaan belum lengkap</h2>
          <p className="mt-1 text-xs leading-relaxed text-amber-900/80">
            Lengkapi profil perusahaan terlebih dahulu. Selama profil belum lengkap, Anda belum bisa
            membuat atau mengelola lowongan.
          </p>
        </div>
      </div>
      <Link
        href="/dashboard/perusahaan/profil"
        className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#142540] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#203858] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2"
      >
        Lengkapi Profil Perusahaan
        <ArrowRight className="h-3.5 w-3.5 text-[#fbbf24]" aria-hidden="true" />
      </Link>
    </div>
  );
}
