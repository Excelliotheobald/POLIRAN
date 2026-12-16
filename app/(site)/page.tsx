"use client";

import { Fragment, useMemo, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { TriangleExclamationPoint } from "lucide-react";
import { toast } from "sonner";
import JobCard from "@/components/JobCard";
import { useJobBookmarks, useOpenJobs, useViewerAccess, type ViewerAccess } from "@/lib/jobs";

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

type ServiceCategory = {
  icon: string;
  title: string;
  description: string;
  itemClassName: string;
};

type FeaturedProgram = {
  id?: string;
  icon: string;
  iconWrapClassName: string;
  title: string;
  description: string;
};

/* -------------------------------------------------------------------------- */
/*  Static data (mirrors the original homepage markup 1:1)                  */
/* -------------------------------------------------------------------------- */

const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    icon: "fa-solid fa-briefcase",
    title: "Lowongan Kerja",
    description: "Temukan pekerjaan terbaik",
    itemClassName:
      "flex items-center space-x-4 p-2 pt-3 sm:pt-0 sm:px-4",
  },
  {
    icon: "fa-solid fa-users",
    title: "Pencari Kerja",
    description: "Daftarkan diri dengan mudah",
    itemClassName:
      "flex items-center space-x-4 p-2 pt-4 sm:pt-0 sm:px-4",
  },
  {
    icon: "fa-solid fa-handshake",
    title: "Mitra Perusahaan",
    description: "Bergabung bersama kami",
    itemClassName:
      "flex items-center space-x-4 p-2 pt-4 sm:pt-0 sm:px-4",
  },
];

const TRENDING_KEYWORDS = ["IT Support", "Admin Staff", "Security", "Barista"];

const FEATURED_PROGRAMS: FeaturedProgram[] = [
  {
    icon: "fa-solid fa-comments",
    iconWrapClassName:
      "w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center text-xl mb-4",
    title: "Bimbingan Karier",
    description:
      "Panduan pengembangan diri dan persiapan kerja melalui program POLIRAN.",
  },
  {
    icon: "fa-solid fa-certificate",
    iconWrapClassName:
      "w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-xl mb-4",
    title: "Pelatihan Keterampilan",
    description:
      "Program pembinaan keterampilan untuk pencari kerja, dari administrasi hingga barista, sedang disiapkan POLIRAN.",
  },
  {
    id: "mitra",
    icon: "fa-solid fa-building-user",
    iconWrapClassName:
      "w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-xl mb-4",
    title: "Penyaluran Kerja Terpadu",
    description:
      "Akses lowongan dari perusahaan mitra yang terdaftar di POLIRAN, lengkap dengan lamaran online.",
  },
];

/* -------------------------------------------------------------------------- */
/*  BEGIN: HeroSection                                                        */
/* -------------------------------------------------------------------------- */

function HeroSection({
  query,
  onQueryChange,
  onSearch,
  onTrendingSelect,
}: {
  query: string;
  onQueryChange: (value: string) => void;
  onSearch: (event: FormEvent<HTMLFormElement>) => void;
  onTrendingSelect: (value: string) => void;
}) {
  return (
    <section
      data-purpose="hero-banner"
      id="beranda"
      className="relative flex min-h-[540px] items-center overflow-hidden bg-[#0f1f38] text-white sm:min-h-[580px] lg:min-h-[640px]"
    >
      {/* Background Image with Realistic Polrestabes Exterior Backdrop */}
      <div className="absolute inset-0 z-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          alt="Gedung Polrestabes Semarang"
          className="h-full w-full translate-x-0 scale-100 object-cover object-[62%_50%] opacity-100 mix-blend-luminosity sm:translate-x-130 sm:object-[65%_50%]"
          fetchPriority="high"
          src="/polres.jpg"
        />
        <div className="absolute inset-0 hero-bg-overlay" />
      </div>

      {/* Hero Content Container */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 pb-14 pt-28 sm:px-4 sm:pb-16 sm:pt-30 lg:px-5 lg:pb-24 lg:pt-40">
        <div className="max-w-2xl">
          {/* Headline Title */}
          <h1 className="mb-2 text-4xl font-extrabold leading-[1.15] tracking-tight sm:text-5xl lg:text-6xl">
            <span className="text-white tracking-wider">POLIRAN</span>
          </h1>
          <h2 className="mb-4 text-[clamp(1.35rem,5vw,1.875rem)] font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
            Polisi Peduli Pengangguran
          </h2>
          {/* Subheadline */}
          <p className="mb-7 max-w-xl text-base font-normal leading-relaxed text-slate-300 sm:mb-8 sm:text-lg">
            Bersama Polri, wujudkan kesempatan kerja untuk masa depan yang lebih
            baik.
          </p>

          {/* Search Input Pill Container */}
          <form
            data-purpose="job-search-input"
            onSubmit={onSearch}
            className="hero-search-shadow flex w-full items-center justify-between gap-2 rounded-2xl bg-white p-2 pl-4 sm:gap-3 sm:rounded-full sm:py-2 sm:pl-6"
          >
            <div className="flex items-center space-x-3 flex-1 min-w-0">
              <i className="fa-solid fa-magnifying-glass text-slate-400 text-sm" />
              <input
                id="job-search"
                name="q"
                type="text"
                aria-label="Cari lowongan pekerjaan"
                value={query}
                onChange={(event) => onQueryChange(event.target.value)}
                className="min-h-11 w-full min-w-0 border-0 bg-transparent text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-0"
                placeholder="Cari lowongan pekerjaan..."
              />
            </div>
            <button
              type="submit"
              className="flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 text-xs font-bold text-slate-950 shadow-sm transition-colors hover:bg-amber-600 active:bg-amber-700 sm:rounded-full sm:px-7 sm:text-sm"
            >
              <i className="fa-solid fa-magnifying-glass text-xs" />
              <span>Cari</span>
            </button>
          </form>

          {/* Trending Keywords */}
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-300 sm:text-sm">
            <span className="mr-1 flex min-h-10 items-center font-semibold text-amber-400">
              <i className="fa-solid fa-fire text-amber-500 mr-1.5" /> Trending:
            </span>
            {TRENDING_KEYWORDS.map((keyword) => (
              <Fragment key={keyword}>
                <a
                  className="inline-flex min-h-10 items-center rounded-full border border-white/20 px-3 transition-colors hover:border-amber-400/70 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                  href="#lowongan"
                  onClick={() => onTrendingSelect(keyword)}
                >
                  {keyword}
                </a>
              </Fragment>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
/* END: HeroSection */

/* -------------------------------------------------------------------------- */
/*  BEGIN: QuickAccessBanner                                                  */
/* -------------------------------------------------------------------------- */

function QuickAccessBanner() {
  return (
    <section
      data-purpose="service-category-cards"
      className="relative z-20 -mt-8 mx-auto max-w-[1440px] px-4 sm:-mt-14 sm:px-4 lg:px-5"
    >
      <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-card-float sm:p-6 lg:p-7">
        <div className="grid grid-cols-1 divide-y divide-slate-100 sm:grid-cols-2 sm:divide-y-0 sm:divide-x lg:grid-cols-3 lg:gap-4">
          {SERVICE_CATEGORIES.map((category) => (
            <div key={category.title} className={`${category.itemClassName} w-full min-w-0 sm:justify-center`}>
              <div className="flex items-center justify-center text-slate-900">
                <i className={`${category.icon} text-4xl sm:text-3xl`} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  {category.title}
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  {category.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
/* END: QuickAccessBanner */

/* -------------------------------------------------------------------------- */
/*  BEGIN: LowonganTerbaruSection                                             */
/* -------------------------------------------------------------------------- */

function LowonganTerbaruSection({ query, access }: { query: string; access: ViewerAccess }) {
  const router = useRouter();
  const { bookmarkedIds, toggleBookmark } = useJobBookmarks();
  const { status: jobsStatus, jobs } = useOpenJobs();

  const handleToggleBookmark: typeof toggleBookmark = (job) => {
    if (access.state === "loading" || access.previewOnly) return;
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
    toggleBookmark(job);
  };

  const bookmarkState = access.state === "loading"
    ? "loading"
    : access.previewOnly
      ? "hidden"
      : access.canBookmark
        ? "enabled"
        : "restricted";

  const visibleJobs = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    if (!keyword) return jobs.slice(0, 3);
    return jobs.filter((job) =>
      [job.title, job.company, job.location, job.employment, job.category]
        .join(" ")
        .toLowerCase()
        .includes(keyword),
    );
  }, [jobs, query]);

  return (
    <section
      data-purpose="latest-job-listings"
      id="lowongan"
      className="mx-auto max-w-[1440px] scroll-mt-20 px-4 py-10 sm:px-4 sm:py-14 lg:px-5"
    >
      {/* Section Header */}
      <div className="flex items-center justify-between gap-4 mb-7">
        <div className="flex items-center space-x-3">
          <span className="w-1.5 h-6 bg-amber-500 rounded-full inline-block" />
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            Lowongan Terbaru
          </h2>
        </div>
        <Link
          href="/lowongan-pekerjaan"
          className="text-xs sm:text-sm font-semibold text-[#132238] hover:text-amber-600 transition-colors inline-flex items-center gap-1.5"
        >
          <span>Lihat Semua</span>
          <i className="fa-solid fa-arrow-right text-xs" />
        </Link>
      </div>

      {/* Job Cards Grid & Promo Card */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
        {visibleJobs.map((job) => (
          <JobCard
            key={job.id}
            job={job}
            isBookmarked={bookmarkedIds.has(job.id)}
            onToggleBookmark={handleToggleBookmark}
            detailHref={`/lowongan-pekerjaan/${job.id}`}
            bookmarkState={bookmarkState}
            previewOnly={access.previewOnly}
          />
        ))}

        {jobsStatus === "loading" &&
          [0, 1, 2].map((item) => (
            <div key={item} className="h-[196px] animate-pulse rounded-2xl border border-slate-100 bg-white" aria-hidden="true" />
          ))}

        {jobsStatus !== "loading" && visibleJobs.length === 0 && !query.trim() && (
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm flex flex-col items-center justify-center text-center md:col-span-2 lg:col-span-3">
            <h3 className="font-bold text-slate-900 text-base mb-1">
              {jobsStatus === "error" ? "Lowongan belum bisa dimuat" : "Belum ada lowongan dibuka"}
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              {jobsStatus === "error"
                ? "Muat ulang halaman untuk mencoba lagi."
                : "Lowongan dari mitra perusahaan akan tampil di sini setelah dipublikasikan."}
            </p>
          </div>
        )}

        {jobsStatus !== "loading" && visibleJobs.length === 0 && query.trim() && (
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm flex flex-col items-center justify-center text-center">
            <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center text-xl mb-4">
              <i className="fa-solid fa-magnifying-glass" />
            </div>
            <h3 className="font-bold text-slate-900 text-base mb-1">
              Lowongan tidak ditemukan
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Tidak ada lowongan yang cocok dengan kata kunci
              &ldquo;{query}&ldquo;.
            </p>
          </div>
        )}

        {/* Promotional Feature Card (POLIRAN Call to Action) */}
        <div
          data-purpose="promo-card"
          id="tentang"
          className="promo-card-bg relative flex min-h-44 flex-col justify-between overflow-hidden rounded-2xl p-5 text-white shadow-lg sm:p-6"
        >
          {/* Background Subtle Officer Silhouette Overlay */}
          <div className="absolute right-0 bottom-0 opacity-15 pointer-events-none transform translate-x-4 translate-y-2">
            <i className="fa-solid fa-user-shield text-8xl text-white" />
          </div>
          <div className="relative z-10">
            <h3 className="font-extrabold text-base sm:text-lg leading-snug text-white">
              Wujudkan Karier Lebih Baik Bersama POLIRAN
            </h3>
            <p className="text-xs text-slate-300 mt-2 leading-relaxed font-normal">
              Dapatkan informasi lowongan, dan berbagai program
              ketenagakerjaan dari Polrestabes.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
/* END: LowonganTerbaruSection */

/* -------------------------------------------------------------------------- */
/*  BEGIN: ProgramUnggulanSection                                             */
/* -------------------------------------------------------------------------- */

function ProgramUnggulanSection() {
  return (
    <section
      data-purpose="featured-programs"
      id="pelatihan"
      className="mx-auto max-w-[1440px] scroll-mt-20 px-4 pb-12 sm:px-4 sm:pb-16 lg:px-5"
    >
      {/* Section Header */}
      <div className="flex items-center space-x-3 mb-7">
        <span className="w-1.5 h-6 bg-amber-500 rounded-full inline-block" />
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
          Program Unggulan
        </h2>
      </div>

      {/* Feature Grid Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 lg:gap-6">
        {FEATURED_PROGRAMS.map((program) => (
          <div
            key={program.title}
            id={program.id}
            className="min-w-0 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-6"
          >
            <div className={program.iconWrapClassName}>
              <i className={program.icon} />
            </div>
            <h3 className="font-bold text-slate-900 text-base mb-2">
              {program.title}
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              {program.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
/* END: ProgramUnggulanSection */

/* -------------------------------------------------------------------------- */
/*  Home page                                                                 */
/* -------------------------------------------------------------------------- */

export default function Home() {
  const [query, setQuery] = useState("");
  const access = useViewerAccess();

  const scrollToJobs = () => {
    document
      .getElementById("lowongan")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    scrollToJobs();
  };

  const handleTrendingSelect = (value: string) => {
    setQuery(value);
  };

  return (
    <>
      {access.state === "job-seeker-incomplete" && (
        <div className="fixed top-[92px] right-4 z-40 w-[calc(100%-2rem)] sm:w-96">
          <div className="rounded-xl border border-amber-100 bg-gradient-to-b from-amber-50 to-white p-5 shadow-xl ring-1 ring-amber-100/50">
            <div className="flex items-start gap-3">
              <TriangleExclamationPoint className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
              <div className="flex-1">
                <h2 className="text-sm font-bold tracking-tight text-slate-900">Lengkapi Profil Terlebih Dahulu</h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Untuk melamar pekerjaan dan menggunakan semua fitur POLIRAN, silakan lengkapi profil Anda terlebih dahulu.
                </p>
                <Link
                  href="/lengkapi-profil"
                  className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#132238] px-4 py-2 text-xs font-bold text-white shadow-sm transition-all hover:bg-[#000b1f] focus:outline-none focus:ring-2 focus:ring-[#132238]/20 focus:ring-offset-2 active:scale-[0.98]"
                >
                  Lengkapi Sekarang
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
      {access.state === "company" && (
        <div className="fixed top-[92px] right-4 z-40 w-[calc(100%-2rem)] sm:w-96">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xl ring-1 ring-slate-100">
            <div className="flex items-start gap-3">
              <TriangleExclamationPoint className="mt-0.5 h-5 w-5 shrink-0 text-[#132238]" aria-hidden="true" />
              <div className="flex-1">
                <h2 className="text-sm font-bold tracking-tight text-slate-900">Anda masuk sebagai Mitra Perusahaan</h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Anda dapat melihat lowongan sebagai pratinjau publik. Kelola lowongan dari dashboard perusahaan.
                </p>
                <Link
                  href="/dashboard/perusahaan"
                  className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#132238] px-4 py-2 text-xs font-bold text-white shadow-sm transition-all hover:bg-[#000b1f] focus:outline-none focus:ring-2 focus:ring-[#132238]/20 focus:ring-offset-2 active:scale-[0.98]"
                >
                  Ke Dashboard Perusahaan
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
      <main>
        <HeroSection
          query={query}
          onQueryChange={setQuery}
          onSearch={handleSearch}
          onTrendingSelect={handleTrendingSelect}
        />

        <QuickAccessBanner />

        <LowonganTerbaruSection query={query} access={access} />

        <ProgramUnggulanSection />
      </main>
    </>
  );
}
