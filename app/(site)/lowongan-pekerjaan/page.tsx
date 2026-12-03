"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  ArrowRight,
  Bookmark,
  BriefcaseBusiness,
  Building2,
  ChevronDown,
  Clock3,
  Layers,
  MapPin,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { toast } from "sonner";

type Employment = "Full Time" | "Part Time";
type Experience = "Fresh Graduate" | "1–3 Tahun" | ">3 Tahun";
type FilterSection = "all" | "lokasi" | "jenis" | "pengalaman";

type Job = {
  id: number;
  title: string;
  company: string;
  location: string;
  employment: Employment;
  experience: Experience;
  category: string;
  salary: string;
  accent: string;
};

const JOBS: Job[] = [
  { id: 1, title: "Staff IT Support", company: "PT Bank Central Asia Tbk", location: "Jakarta Selatan", employment: "Full Time", experience: "1–3 Tahun", category: "Teknologi & IT", salary: "Rp6–8 juta", accent: "bg-blue-600" },
  { id: 2, title: "Admin Staff", company: "PT Astra International Tbk", location: "Jakarta Timur", employment: "Part Time", experience: "Fresh Graduate", category: "Administrasi", salary: "Rp3–4,5 juta", accent: "bg-indigo-600" },
  { id: 3, title: "Marketing Staff", company: "PT Indofood Sukses Makmur", location: "Tangerang", employment: "Full Time", experience: "1–3 Tahun", category: "Marketing", salary: "Rp5–7 juta", accent: "bg-rose-600" },
  { id: 4, title: "Barista", company: "Kopi Nusantara", location: "Bandung", employment: "Part Time", experience: "Fresh Graduate", category: "Kuliner", salary: "Rp2,5–3,5 juta", accent: "bg-amber-600" },
  { id: 5, title: "Security Officer", company: "PT Garda Presisi Indonesia", location: "Bekasi", employment: "Full Time", experience: ">3 Tahun", category: "Keamanan", salary: "Rp4,5–6 juta", accent: "bg-slate-700" },
  { id: 6, title: "Staff Gudang", company: "PT Logistik Cepat Indonesia", location: "Jakarta Barat", employment: "Full Time", experience: "Fresh Graduate", category: "Logistik", salary: "Rp4–5,5 juta", accent: "bg-emerald-600" },
  { id: 7, title: "Operator Produksi", company: "PT Manufaktur Maju", location: "Karawang", employment: "Full Time", experience: "1–3 Tahun", category: "Manufaktur", salary: "Rp5–7 juta", accent: "bg-orange-600" },
  { id: 8, title: "Customer Service", company: "PT Layanan Bersama", location: "Depok", employment: "Part Time", experience: "Fresh Graduate", category: "Layanan", salary: "Rp3–4 juta", accent: "bg-purple-600" },
  { id: 9, title: "Teknisi AC", company: "Sejuk Teknik Mandiri", location: "Jakarta Pusat", employment: "Full Time", experience: ">3 Tahun", category: "Teknik", salary: "Rp6–9 juta", accent: "bg-cyan-600" },
  { id: 10, title: "Content Creator", company: "Ruang Kreatif Studio", location: "Jakarta Selatan", employment: "Part Time", experience: "1–3 Tahun", category: "Kreatif", salary: "Rp4–6 juta", accent: "bg-fuchsia-600" },
  { id: 11, title: "Pramuniaga", company: "PT Ritel Sejahtera", location: "Bogor", employment: "Full Time", experience: "Fresh Graduate", category: "Perdagangan", salary: "Rp3,5–4,5 juta", accent: "bg-teal-600" },
  { id: 12, title: "Driver Operasional", company: "Mitra Distribusi Nasional", location: "Tangerang Selatan", employment: "Full Time", experience: ">3 Tahun", category: "Transportasi", salary: "Rp5–7 juta", accent: "bg-sky-600" },
];

const EMPLOYMENT_OPTIONS = ["Semua", "Full Time", "Part Time"] as const;
const EXPERIENCE_OPTIONS = ["Semua", "Fresh Graduate", "1–3 Tahun", ">3 Tahun"] as const;
const LOCATION_OPTIONS = [
  "Semua",
  ...Array.from(new Set(JOBS.map((job) => job.location))),
];

const BOOKMARK_STORAGE_KEY = "poliran_saved_jobs_v1";
const BOOKMARK_EVENT = "poliran-bookmarks-change";
const COMPANY_PREFIXES = new Set(["pt", "cv", "ud", "tbk", "pd", "fa"]);

function subscribeBookmarks(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === BOOKMARK_STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(BOOKMARK_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(BOOKMARK_EVENT, callback);
  };
}

function getBookmarksSnapshot(): string {
  try {
    return window.localStorage.getItem(BOOKMARK_STORAGE_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function getBookmarksServerSnapshot(): string {
  return "[]";
}

function getCompanyInitials(company: string): string {
  const words = company
    .split(/\s+/)
    .map((word) => word.replace(/[^a-zA-Z0-9]/g, ""))
    .filter((word) => word.length > 0 && !COMPANY_PREFIXES.has(word.toLowerCase()));

  if (words.length === 0) return "";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

type EmploymentFilter = (typeof EMPLOYMENT_OPTIONS)[number];
type ExperienceFilter = (typeof EXPERIENCE_OPTIONS)[number];

function JobCard({
  job,
  isBookmarked,
  onToggleBookmark,
}: {
  job: Job;
  isBookmarked: boolean;
  onToggleBookmark: (job: Job) => void;
}) {
  const initials = getCompanyInitials(job.company);

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#132238]/12 bg-white shadow-[0_6px_20px_-14px_rgba(14,29,53,0.22)] transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-[#F59E0B]/60 hover:shadow-[0_16px_30px_-14px_rgba(14,29,53,0.26)] active:scale-[0.998] focus-within:border-[#132238]/40 focus-within:ring-2 focus-within:ring-[#F59E0B] motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:flex-row sm:items-stretch">
      <div className="h-1 w-full shrink-0 bg-[#152b4c] transition-colors duration-200 group-hover:bg-[#F59E0B] sm:h-auto sm:w-1.5" />

      <div className="flex flex-1 flex-col justify-center bg-[linear-gradient(180deg,#ffffff_0%,#f9fbfe_100%)] p-3.5 sm:flex-row sm:items-center sm:gap-4 sm:px-5 sm:py-4">
        {/* A & B. Logo placeholder, perusahaan, judul, metadata */}
        <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center sm:gap-4">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[linear-gradient(135deg,#0e1d35_0%,#1c3660_100%)] text-xs font-bold tracking-tight text-white shadow-xs transition-transform duration-200 group-hover:scale-[1.03] sm:h-12 sm:w-12 sm:text-sm"
            aria-hidden="true"
          >
            {initials || <Building2 className="h-4 w-4 text-white sm:h-5 sm:w-5" />}
          </div>

          <div className="min-w-0 flex-1 pr-11 sm:pr-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <p className="truncate text-xs font-semibold text-[#243B53] sm:text-[13px]">
                {job.company}
              </p>
              <span
                className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  job.employment === "Full Time"
                    ? "bg-[#e9eef6] text-[#132238]"
                    : "bg-amber-100/90 text-amber-900 ring-1 ring-inset ring-amber-300/70"
                }`}
              >
                {job.employment}
              </span>
            </div>

            <h2 className="mt-1.5 text-[15px] font-bold leading-snug text-[#0e1d35] sm:mt-1 sm:text-lg">
              <button
                type="button"
                onClick={() => {}}
                className="cursor-pointer text-left transition-colors duration-150 group-hover:text-[#1d3b6b] focus:outline-none after:absolute after:inset-0 after:z-0 after:rounded-2xl"
              >
                <span className="line-clamp-2 sm:line-clamp-1">{job.title}</span>
              </button>
            </h2>

            <dl className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 sm:mt-1.5 sm:text-[13px]">
              <div className="flex items-center gap-1.5">
                <dt className="sr-only">Lokasi</dt>
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#243B53]/65" aria-hidden="true" />
                <dd>{job.location}</dd>
              </div>
              <div className="flex items-center gap-1.5">
                <dt className="sr-only">Pengalaman</dt>
                <BriefcaseBusiness className="h-3.5 w-3.5 shrink-0 text-[#243B53]/65" aria-hidden="true" />
                <dd>{job.experience}</dd>
              </div>
              <div className="hidden items-center gap-1.5 sm:flex">
                <dt className="sr-only">Kategori</dt>
                <Layers className="h-3.5 w-3.5 shrink-0 text-[#243B53]/65" aria-hidden="true" />
                <dd>{job.category}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      {/* C. Panel aksi kanan (tablet/desktop) & footer bar (mobile) */}
      <div className="flex items-center justify-between gap-2.5 border-t border-[#132238]/10 bg-[#eef3f9] px-3.5 py-2.5 sm:shrink-0 sm:justify-end sm:border-l sm:border-t-0 sm:px-5 sm:py-4">
        <span className="inline-flex max-w-[55%] items-center gap-1.5 truncate rounded-lg border border-[#132238]/10 bg-white/85 px-2.5 py-1 text-[11px] font-medium text-[#243B53] sm:hidden">
          <Layers className="h-3 w-3 shrink-0 text-[#243B53]/60" aria-hidden="true" />
          <span className="truncate">{job.category}</span>
        </span>

        <button
          type="button"
          onClick={() => onToggleBookmark(job)}
          aria-pressed={isBookmarked}
          aria-label={
            isBookmarked
              ? `Hapus ${job.title} dari simpanan`
              : `Simpan lowongan ${job.title}`
          }
          title={isBookmarked ? "Tersimpan di browser" : "Simpan lowongan"}
          className={`absolute right-3.5 top-4 z-10 inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border transition-all duration-150 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] sm:static sm:h-10 sm:w-10 ${
            isBookmarked
              ? "border-amber-300 bg-amber-100/90 text-[#B45309] shadow-xs hover:bg-amber-100"
              : "border-[#132238]/12 bg-[#eef3f9] text-[#243B53]/75 hover:border-[#132238]/25 hover:bg-white hover:text-[#132238] sm:bg-white"
          }`}
        >
          <Bookmark
            className={`h-4 w-4 transition-transform duration-150 ${
              isBookmarked ? "scale-110 fill-[#F59E0B] text-[#B45309]" : ""
            }`}
            aria-hidden="true"
          />
        </button>

        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#0e1d35] px-3 py-1.5 text-xs font-semibold text-white transition-colors duration-200 group-hover:bg-[#F59E0B] group-hover:text-[#0e1d35] sm:px-4 sm:py-2 sm:text-[13px]">
          Lihat Detail
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </span>
      </div>
    </article>
  );
}

function FilterOptionPill({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`min-h-9 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] ${
        selected
          ? "bg-[#132238] font-semibold text-white shadow-sm"
          : "bg-[#F5F7FA] text-slate-700 ring-1 ring-inset ring-slate-200/80 hover:bg-slate-200/70"
      }`}
    >
      {label}
    </button>
  );
}

function MobileFilterSheet({
  open,
  focusSection,
  employment,
  experience,
  location,
  activeFilterCount,
  resultCount,
  onEmploymentChange,
  onExperienceChange,
  onLocationChange,
  onReset,
  onClose,
}: {
  open: boolean;
  focusSection: FilterSection;
  employment: EmploymentFilter;
  experience: ExperienceFilter;
  location: string;
  activeFilterCount: number;
  resultCount: number;
  onEmploymentChange: (value: EmploymentFilter) => void;
  onExperienceChange: (value: ExperienceFilter) => void;
  onLocationChange: (value: string) => void;
  onReset: () => void;
  onClose: () => void;
}) {
  const [locationSearch, setLocationSearch] = useState("");
  const lokasiRef = useRef<HTMLDivElement>(null);
  const jenisRef = useRef<HTMLDivElement>(null);
  const pengalamanRef = useRef<HTMLDivElement>(null);

  const visibleLocations = useMemo(() => {
    const keyword = locationSearch.trim().toLowerCase();
    if (!keyword) return LOCATION_OPTIONS;
    return LOCATION_OPTIONS.filter(
      (opt) => opt === "Semua" || opt.toLowerCase().includes(keyword)
    );
  }, [locationSearch]);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    const targetMap: Record<
      Exclude<FilterSection, "all">,
      React.RefObject<HTMLDivElement | null>
    > = {
      lokasi: lokasiRef,
      jenis: jenisRef,
      pengalaman: pengalamanRef,
    };
    if (focusSection !== "all") {
      targetMap[focusSection].current?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, focusSection, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mobile-filter-title"
    >
      <button
        type="button"
        aria-label="Tutup panel filter"
        onClick={onClose}
        className="animate-poliran-fade fixed inset-0 bg-slate-950/50 backdrop-blur-[2px]"
      />

      <div className="animate-poliran-sheet relative z-10 flex max-h-[85vh] w-full flex-col rounded-t-3xl bg-white shadow-2xl">
        <div className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-slate-200" />

        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <h2 id="mobile-filter-title" className="text-base font-bold text-[#132238]">
              Filter Lowongan
            </h2>
            {activeFilterCount > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#F59E0B] px-1.5 text-[11px] font-bold text-[#132238]">
                {activeFilterCount}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  onReset();
                  setLocationSearch("");
                }}
                className="min-h-9 rounded-full px-3 text-xs font-semibold text-amber-700 hover:bg-amber-50"
              >
                Reset
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup filter"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F5F7FA] text-slate-600 hover:bg-slate-200"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          <div ref={lokasiRef} className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                <MapPin className="h-3.5 w-3.5 text-[#243B53]" aria-hidden="true" />
                Lokasi
              </span>
              {location !== "Semua" && (
                <span className="text-xs font-semibold text-[#132238]">{location}</span>
              )}
            </div>

            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={locationSearch}
                onChange={(event) => setLocationSearch(event.target.value)}
                placeholder="Cari kota atau wilayah..."
                aria-label="Cari kota atau wilayah"
                className="h-9 w-full rounded-xl border border-slate-200 bg-[#F5F7FA] pl-8 pr-8 text-xs text-slate-700 outline-none focus:border-[#132238] focus:bg-white"
              />
              {locationSearch && (
                <button
                  type="button"
                  onClick={() => setLocationSearch("")}
                  aria-label="Hapus pencarian lokasi"
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {visibleLocations.map((option) => (
                <FilterOptionPill
                  key={option}
                  label={option === "Semua" ? "Semua lokasi" : option}
                  selected={location === option}
                  onClick={() => onLocationChange(option)}
                />
              ))}
              {visibleLocations.length === 1 && locationSearch.trim() && (
                <p className="text-xs text-slate-400">Lokasi tidak ditemukan.</p>
              )}
            </div>
          </div>

          <div ref={jenisRef} className="space-y-2.5 border-t border-slate-100 pt-4">
            <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              <BriefcaseBusiness className="h-3.5 w-3.5 text-[#243B53]" aria-hidden="true" />
              Jenis Pekerjaan
            </span>
            <div className="grid grid-cols-3 gap-2">
              {EMPLOYMENT_OPTIONS.map((option) => (
                <FilterOptionPill
                  key={option}
                  label={option === "Semua" ? "Semua" : option}
                  selected={employment === option}
                  onClick={() => onEmploymentChange(option)}
                />
              ))}
            </div>
          </div>

          <div ref={pengalamanRef} className="space-y-2.5 border-t border-slate-100 pt-4">
            <span className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              Pengalaman
            </span>
            <div className="grid grid-cols-2 gap-2">
              {EXPERIENCE_OPTIONS.map((option) => (
                <FilterOptionPill
                  key={option}
                  label={option === "Semua" ? "Semua pengalaman" : option}
                  selected={experience === option}
                  onClick={() => onExperienceChange(option)}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-slate-100 bg-white px-5 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={onClose}
            className="h-11 w-full rounded-full bg-[#132238] text-sm font-semibold text-white shadow-sm transition hover:bg-[#243B53] active:scale-[0.99]"
          >
            Tampilkan {resultCount} Lowongan
          </button>
        </div>
      </div>
    </div>
  );
}

export default function LowonganPekerjaanPage() {
  const [query, setQuery] = useState("");
  const [employment, setEmployment] = useState<EmploymentFilter>("Semua");
  const [experience, setExperience] = useState<ExperienceFilter>("Semua");
  const [location, setLocation] = useState("Semua");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetFocus, setSheetFocus] = useState<FilterSection>("all");
  const [showFloatingFilter, setShowFloatingFilter] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);

  const rawBookmarks = useSyncExternalStore(
    subscribeBookmarks,
    getBookmarksSnapshot,
    getBookmarksServerSnapshot
  );

  const bookmarkedIds = useMemo(() => {
    try {
      const parsed = JSON.parse(rawBookmarks);
      return Array.isArray(parsed)
        ? new Set<number>(parsed.filter((id): id is number => typeof id === "number"))
        : new Set<number>();
    } catch {
      return new Set<number>();
    }
  }, [rawBookmarks]);

  const handleToggleBookmark = useCallback(
    (job: Job) => {
      const next = new Set(bookmarkedIds);
      const willSave = !next.has(job.id);
      if (willSave) {
        next.add(job.id);
      } else {
        next.delete(job.id);
      }

      try {
        window.localStorage.setItem(
          BOOKMARK_STORAGE_KEY,
          JSON.stringify(Array.from(next))
        );
        window.dispatchEvent(new Event(BOOKMARK_EVENT));
        toast(
          willSave
            ? `"${job.title}" disimpan di browser ini`
            : `"${job.title}" dihapus dari simpanan browser`
        );
      } catch {
        toast.error("Gagal memperbarui simpanan browser.");
      }
    },
    [bookmarkedIds]
  );

  const openMobileSheet = useCallback((section: FilterSection = "all") => {
    setSheetFocus(section);
    setSheetOpen(true);
  }, []);

  const clearSelectFilters = useCallback(() => {
    setEmployment("Semua");
    setExperience("Semua");
    setLocation("Semua");
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setShowFloatingFilter(window.scrollY > 220);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const activeFilterCount =
    (employment !== "Semua" ? 1 : 0) +
    (experience !== "Semua" ? 1 : 0) +
    (location !== "Semua" ? 1 : 0);

  const mobileChipClass = (active: boolean) =>
    `inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-all duration-150 active:scale-95 whitespace-nowrap ${
      active
        ? "border-[#132238] bg-[#132238] text-white shadow-xs"
        : "border-[#132238]/15 bg-[#FAFBFD] text-[#132238] hover:border-[#132238]/30"
    }`;

  const filteredJobs = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return JOBS.filter((job) => {
      const matchesQuery =
        !normalizedQuery ||
        [job.title, job.company, job.location, job.category]
          .join(" ")
          .toLowerCase()
          .includes(normalizedQuery);

      const matchesEmployment =
        employment === "Semua" || job.employment === employment;

      const matchesExperience =
        experience === "Semua" || job.experience === experience;

      const matchesLocation =
        location === "Semua" || job.location === location;

      const matchesSaved = !savedOnly || bookmarkedIds.has(job.id);

      return (
        matchesQuery &&
        matchesEmployment &&
        matchesExperience &&
        matchesLocation &&
        matchesSaved
      );
    });
  }, [bookmarkedIds, employment, experience, location, query, savedOnly]);

  const clearFilters = () => {
    setQuery("");
    setEmployment("Semua");
    setExperience("Semua");
    setLocation("Semua");
    setSavedOnly(false);
  };

  const hasActiveFilters =
    query !== "" ||
    employment !== "Semua" ||
    experience !== "Semua" ||
    location !== "Semua" ||
    savedOnly;

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-[#f4f7fb] px-3 pb-24 pt-24 sm:px-6 sm:pb-14 sm:pt-28 lg:px-8">
      <Image
        src="/gel-atas.png"
        alt=""
        width={1536}
        height={681}
        priority
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-20 z-0 h-auto w-[min(28rem,62vw)] object-contain object-right-top opacity-85"
      />

      <div className="relative z-10 mx-auto max-w-7xl">
        {/* HERO + SEARCH BANNER */}
        <section
          aria-label="Pencarian lowongan pekerjaan"
          className="relative isolate overflow-hidden rounded-2xl bg-[linear-gradient(112deg,#0e1d35_0%,#152b4c_62%,#10213d_100%)] p-4 shadow-[0_18px_45px_-28px_rgba(19,34,56,0.8)] sm:rounded-[20px] sm:p-7 lg:px-8 lg:py-7"
        >
          <Image
            src="/tas-biru.png"
            alt=""
            width={1434}
            height={1097}
            aria-hidden="true"
            className="pointer-events-none absolute -right-5 bottom-[-42px] z-0 h-auto w-[13rem] object-contain opacity-35 sm:right-6 sm:bottom-[-72px] sm:w-[20rem] lg:right-14 lg:bottom-[-98px] lg:w-[23rem]"
          />
          <Image
            src="/gel-bawah.png"
            alt=""
            width={1536}
            height={396}
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-1 -right-8 z-0 h-auto w-[19rem] max-w-none object-contain object-right-bottom opacity-95 sm:w-[28rem] lg:right-0 lg:w-[34rem]"
          />

          <div className="relative z-10">
            <div className="max-w-2xl">
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#F59E0B] sm:text-xs">
                Bursa kerja POLIRAN
              </span>

              <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-white sm:mt-2 sm:text-4xl">
                Temukan pekerjaan yang sesuai
              </h1>

              <p className="mt-1.5 text-xs leading-relaxed text-slate-300 sm:mt-2.5 sm:text-base">
                Jelajahi lowongan dari perusahaan mitra yang sedang mencari talenta baru.
              </p>
            </div>

            {/* SEARCH BAR — COMPACT PILL */}
            <div className="mt-4 rounded-full bg-white/12 p-1 backdrop-blur-xs ring-1 ring-white/15 sm:mt-5">
              <form
                onSubmit={(event) => event.preventDefault()}
                className="flex h-12 w-full items-center gap-1 rounded-full bg-white p-1 sm:h-15 sm:gap-1.5 sm:p-1.5"
              >
                {/* INPUT */}
                <div className="relative flex min-w-0 flex-1 items-center">
                  <Search
                    className="pointer-events-none absolute left-3 h-[18px] w-[18px] shrink-0 text-slate-400 sm:left-5 sm:h-5 sm:w-5"
                    aria-hidden="true"
                  />

                  <input
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    className="h-full min-w-0 w-full border-0 bg-transparent py-0 pl-10 pr-2 text-sm text-slate-700 outline-none ring-0 placeholder:text-slate-400 focus:outline-none focus:ring-0 sm:pl-14 sm:pr-3 sm:text-base"
                    placeholder="Cari lowongan pekerjaan..."
                    aria-label="Cari lowongan pekerjaan"
                  />

                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      className="mr-2 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                      aria-label="Hapus kata kunci pencarian"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>

                {/* SEARCH BUTTON */}
                <button
                  type="submit"
                  className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#F59E0B] px-4 text-sm font-semibold text-[#0e1d35] transition-colors hover:bg-[#FBBF24] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e1d35] focus-visible:ring-offset-2 sm:h-12 sm:gap-2 sm:px-6 sm:text-base"
                >
                  <Search
                    className="h-[17px] w-[17px] shrink-0 sm:h-[18px] sm:w-[18px]"
                    aria-hidden="true"
                  />
                  <span>Cari</span>
                </button>
              </form>
            </div>
          </div>
        </section>

        {/* MOBILE FILTER STRIP — MINIMAL SCROLL */}
        <section
          className="mt-3 flex items-center gap-2 overflow-x-auto pb-1 sm:hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          aria-label="Filter cepat lowongan"
        >
          <button
            type="button"
            onClick={() => openMobileSheet("all")}
            className={mobileChipClass(activeFilterCount > 0)}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Filter</span>
            {activeFilterCount > 0 && (
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#F59E0B] px-1 text-[10px] font-bold text-[#132238]">
                {activeFilterCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => openMobileSheet("lokasi")}
            className={mobileChipClass(location !== "Semua")}
          >
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{location === "Semua" ? "Lokasi" : location}</span>
            <ChevronDown className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => openMobileSheet("jenis")}
            className={mobileChipClass(employment !== "Semua")}
          >
            <BriefcaseBusiness className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{employment === "Semua" ? "Jenis Kerja" : employment}</span>
            <ChevronDown className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => openMobileSheet("pengalaman")}
            className={mobileChipClass(experience !== "Semua")}
          >
            <span>{experience === "Semua" ? "Pengalaman" : experience}</span>
            <ChevronDown className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex h-9 shrink-0 items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-3 text-xs font-semibold text-amber-800 whitespace-nowrap"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>
          )}
        </section>

        {/* FILTER — TETAP TERPISAH (DESKTOP & TABLET) */}
        <section
          className="mt-4 hidden rounded-2xl border border-[#132238]/10 bg-white/90 p-3.5 shadow-[0_8px_24px_-16px_rgba(14,29,53,0.18)] backdrop-blur-xs sm:grid sm:grid-cols-3 sm:items-end sm:gap-3.5 sm:p-4 lg:grid-cols-[1fr_1fr_1fr_auto]"
          aria-label="Filter lowongan pekerjaan"
        >
          <label className="flex flex-col gap-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#243B53]">
              Jenis pekerjaan
            </span>

            <div className="relative">
              <select
                value={employment}
                onChange={(event) =>
                  setEmployment(
                    event.target.value as (typeof EMPLOYMENT_OPTIONS)[number]
                  )
                }
                className="h-10 w-full appearance-none rounded-xl border border-[#132238]/12 bg-[#f4f7fb] px-3 pr-9 text-sm font-medium text-[#0e1d35] outline-none transition-all focus:border-[#132238] focus:bg-white focus:ring-2 focus:ring-[#132238]/15"
              >
                {EMPLOYMENT_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option === "Semua" ? "Semua jenis" : option}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#243B53]/65"
                aria-hidden="true"
              />
            </div>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#243B53]">
              Pengalaman
            </span>

            <div className="relative">
              <select
                value={experience}
                onChange={(event) =>
                  setExperience(
                    event.target.value as (typeof EXPERIENCE_OPTIONS)[number]
                  )
                }
                className="h-10 w-full appearance-none rounded-xl border border-[#132238]/12 bg-[#f4f7fb] px-3 pr-9 text-sm font-medium text-[#0e1d35] outline-none transition-all focus:border-[#132238] focus:bg-white focus:ring-2 focus:ring-[#132238]/15"
              >
                {EXPERIENCE_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option === "Semua" ? "Semua pengalaman" : option}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#243B53]/65"
                aria-hidden="true"
              />
            </div>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#243B53]">
              Lokasi
            </span>

            <div className="relative">
              <MapPin
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#243B53]/65"
                aria-hidden="true"
              />
              <select
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                className="h-10 w-full appearance-none rounded-xl border border-[#132238]/12 bg-[#f4f7fb] pl-9 pr-9 text-sm font-medium text-[#0e1d35] outline-none transition-all focus:border-[#132238] focus:bg-white focus:ring-2 focus:ring-[#132238]/15"
              >
                {LOCATION_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option === "Semua" ? "Semua lokasi" : option}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#243B53]/65"
                aria-hidden="true"
              />
            </div>
          </label>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex h-10 cursor-pointer items-center justify-center rounded-xl border border-amber-300 bg-amber-50 px-4 text-xs font-bold text-amber-900 transition-colors hover:bg-[#F59E0B] hover:text-[#0e1d35] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238] focus-visible:ring-offset-1 sm:col-span-3 lg:col-span-1"
            >
              <X className="mr-1.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Reset
            </button>
          )}
        </section>

        {/* JOB LIST HEADER */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5 sm:mt-8">
          <div>
            <h2 className="text-base font-bold text-[#0b1c30] sm:text-xl">
              Lowongan terbaru
            </h2>

            <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-500 sm:text-xs">
              <Clock3 className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              <span>Diperbarui berkala</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2">
            {bookmarkedIds.size > 0 && (
              <button
                type="button"
                onClick={() => setSavedOnly((prev) => !prev)}
                aria-pressed={savedOnly}
                className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-semibold transition-all duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] sm:h-9 sm:px-3 sm:text-xs ${
                  savedOnly
                    ? "border-amber-400 bg-amber-100 text-amber-900 shadow-xs"
                    : "border-[#132238]/15 bg-[#FAFBFD] text-[#132238] hover:border-[#132238]/30"
                }`}
              >
                <Bookmark
                  className={`h-3.5 w-3.5 ${
                    savedOnly ? "fill-[#F59E0B] text-[#B45309]" : "text-[#243B53]"
                  }`}
                  aria-hidden="true"
                />
                <span>Tersimpan ({bookmarkedIds.size})</span>
              </button>
            )}

            <div
              aria-live="polite"
              className="inline-flex h-8 items-center gap-2 rounded-full bg-[#132238] px-3 shadow-xs sm:h-9 sm:px-3.5"
            >
              <span
                className={`h-2 w-2 shrink-0 rounded-full transition-colors ${
                  filteredJobs.length > 0
                    ? "bg-[#F59E0B] ring-2 ring-[#F59E0B]/25"
                    : "bg-slate-500"
                }`}
                aria-hidden="true"
              />
              <span className="text-[11px] text-slate-300 sm:text-xs">
                <strong className="font-bold tabular-nums text-white">
                  {filteredJobs.length}
                </strong>{" "}
                posisi tersedia
              </span>
            </div>
          </div>
        </div>

        {/* JOB LIST */}
        {filteredJobs.length > 0 ? (
          <div className="mt-3 grid grid-cols-1 gap-3 sm:mt-4 sm:gap-3.5">
            {filteredJobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                isBookmarked={bookmarkedIds.has(job.id)}
                onToggleBookmark={handleToggleBookmark}
              />
            ))}
          </div>
        ) : (
          <div className="mt-4 rounded-2xl border border-[#132238]/12 bg-[#FAFBFD] p-10 text-center shadow-xs">
            <Search className="mx-auto h-8 w-8 text-[#243B53]/40" />

            <h2 className="mt-3 font-bold text-slate-900">
              Lowongan tidak ditemukan
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Coba ubah kata kunci atau filter pencarian.
            </p>

            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 rounded-full bg-[#132238] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#243B53]"
            >
              Reset pencarian
            </button>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={() => openMobileSheet("lokasi")}
        aria-hidden={!showFloatingFilter || sheetOpen}
        tabIndex={showFloatingFilter && !sheetOpen ? 0 : -1}
        className={`fixed bottom-5 left-1/2 z-40 inline-flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#132238] px-4 py-2.5 text-xs font-semibold text-white shadow-lg ring-1 ring-white/15 transition-all duration-200 active:scale-95 sm:hidden ${
          showFloatingFilter && !sheetOpen
            ? "translate-y-0 opacity-100"
            : "pointer-events-none translate-y-3 opacity-0"
        }`}
      >
        <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Filter & Lokasi</span>
        {activeFilterCount > 0 && (
          <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#F59E0B] px-1 text-[10px] font-bold text-[#132238]">
            {activeFilterCount}
          </span>
        )}
      </button>

      <MobileFilterSheet
        open={sheetOpen}
        focusSection={sheetFocus}
        employment={employment}
        experience={experience}
        location={location}
        activeFilterCount={activeFilterCount}
        resultCount={filteredJobs.length}
        onEmploymentChange={setEmployment}
        onExperienceChange={setExperience}
        onLocationChange={setLocation}
        onReset={clearSelectFilters}
        onClose={() => setSheetOpen(false)}
      />
    </main>
  );
}