"use client";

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
  Check,
  ChevronDown,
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

const POPULAR_KEYWORDS = [
  "Administrasi",
  "Desain Grafis",
  "Customer Service",
  "Marketing",
  "Software Developer",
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
    <article
      className="group relative flex flex-col overflow-hidden rounded-none border border-[#132238]/12 bg-white shadow-sm transition-all duration-200 ease-out hover:border-[#F59E0B]/50 hover:shadow-[0_12px_28px_-10px_rgba(14,29,53,0.10)] focus-within:border-[#132238]/50 focus-within:ring-2 focus-within:ring-[#F59E0B]/20"
    >
      <div className="flex flex-1 flex-col justify-center p-5 sm:grid sm:grid-cols-[48px_1fr] sm:items-center sm:gap-4 sm:p-6">
        <div
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#132238] text-xs font-bold tracking-tight text-white sm:h-12 sm:w-12 sm:text-sm"
          aria-hidden="true"
        >
          {initials || <Building2 className="h-5 w-5 text-white" />}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 md:flex-nowrap">
            <p className="min-w-0 truncate text-xs font-semibold text-[#243B53] sm:text-[13px]">
              {job.company}
            </p>
            <span
              className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                job.employment === "Full Time"
                  ? "bg-[#e9eef6] text-[#132238]"
                  : "bg-amber-100/90 text-amber-900 ring-1 ring-inset ring-amber-300/70"
              }`}
            >
              {job.employment}
            </span>
          </div>

          <h2 className="mt-2 text-[15px] font-bold leading-snug text-[#0f172a] sm:mt-2.5 sm:text-lg">
            <button
              type="button"
              onClick={() => {}}
              className="cursor-pointer text-left transition-colors duration-150 group-hover:text-[#F59E0B] focus:outline-none"
            >
              <span className="line-clamp-2 sm:line-clamp-1">{job.title}</span>
            </button>
          </h2>

          <dl className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 sm:mt-3 sm:text-[13px]">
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
            <div className="flex items-center gap-1.5">
              <dt className="sr-only">Kategori</dt>
              <Layers className="h-3.5 w-3.5 shrink-0 text-[#243B53]/65" aria-hidden="true" />
              <dd>{job.category}</dd>
            </div>
          </dl>
        </div>

        <div className="mt-4 flex items-end justify-between gap-2 sm:mt-0 sm:flex-none sm:h-full">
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
            className={`inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border transition-all duration-150 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] ${
              isBookmarked
                ? "border-amber-300 bg-amber-100/90 text-[#B45309] shadow-xs hover:bg-amber-100"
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

          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#0f172a] px-3 py-1.5 text-xs font-semibold text-white transition-colors duration-200 group-hover:bg-[#F59E0B] group-hover:text-[#0f172a]">
            Lihat Detail
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
        </div>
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
      className={`flex min-h-10 items-center justify-between gap-2 rounded-none border px-3.5 py-2 text-left text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] ${
        selected
          ? "border-[#132238] bg-[#132238] font-semibold text-white shadow-sm"
          : "border-[#132238]/12 bg-[#FAFBFD] text-slate-700 hover:border-[#132238]/25 hover:bg-[#F1F5F9]"
      }`}
    >
      <span>{label}</span>
      {selected && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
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
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6 lg:hidden"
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

      <div className="animate-poliran-sheet relative z-10 flex max-h-[85vh] w-full flex-col rounded-none bg-white shadow-2xl sm:max-w-lg">
        <div className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-slate-200 sm:hidden" />

        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <h2 id="mobile-filter-title" className="text-base font-bold text-[#132238]">
              Filter Lowongan
            </h2>
            {activeFilterCount > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-none bg-[#F59E0B] px-1.5 text-[11px] font-bold text-[#132238]">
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
                className="min-h-9 rounded-none px-3 text-xs font-semibold text-amber-700 hover:bg-amber-50"
              >
                Reset
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup filter"
              className="flex h-9 w-9 items-center justify-center rounded-none bg-[#F5F7FA] text-slate-600 hover:bg-slate-200"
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
                className="h-9 w-full rounded-none border border-slate-200 bg-[#F5F7FA] pl-8 pr-8 text-xs text-slate-700 outline-none focus:border-[#132238] focus:bg-white"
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
            <div className="grid grid-cols-1 gap-1.5">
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
            className="h-11 w-full rounded-none bg-[#132238] text-sm font-semibold text-white shadow-sm transition hover:bg-[#243B53] active:scale-[0.99]"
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

  const openFilterShortcut = useCallback(() => {
    if (window.matchMedia("(min-width: 1024px)").matches) {
      const filterPanel = document.getElementById("filter-lowongan");
      if (filterPanel) {
        filterPanel.scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "auto"
            : "smooth",
          block: "start",
        });
        filterPanel.focus({ preventScroll: true });
      }
      return;
    }
    openMobileSheet("all");
  }, [openMobileSheet]);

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
    `inline-flex h-10 shrink-0 items-center gap-1.5 rounded-none border px-3 text-xs font-semibold transition-all duration-150 active:scale-95 whitespace-nowrap ${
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
    <main className="relative min-h-screen overflow-x-hidden bg-[#F6F6F4] px-3 pb-24 pt-24 sm:px-6 sm:pb-14 sm:pt-28 lg:px-8">
      <div className="relative z-10 mx-auto max-w-7xl">
        {/* SEARCH HEADER — flat, no card */}
        <section
          aria-label="Pencarian lowongan pekerjaan"
          className="border-b border-[#132238]/10 pb-5 sm:pb-6"
        >
          <div className="w-full">
            <h1 className="sr-only">Lowongan pekerjaan POLIRAN</h1>

            <form
              onSubmit={(event) => event.preventDefault()}
              role="search"
              aria-label="Pencarian lowongan"
              className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-3"
            >
              <div className="group flex h-11 w-full min-w-0 items-stretch overflow-hidden rounded-lg border border-[#132238]/12 bg-white shadow-sm transition-colors focus-within:border-[#B45309] focus-within:ring-2 focus-within:ring-[#B45309]/15 sm:h-12 lg:flex-1">
                <span
                  className="flex w-11 shrink-0 items-center justify-center bg-[#132238] text-[#F59E0B] transition-colors group-focus-within:bg-[#0B1B30] sm:w-12"
                  aria-hidden="true"
                >
                  <Search className="h-[18px] w-[18px]" />
                </span>

                <div className="flex min-w-0 flex-1 items-center gap-2 px-3">
                  <input
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    className="h-full min-w-0 flex-1 appearance-none bg-transparent text-sm text-[#132238] caret-[#B45309] placeholder:text-[#77746C] outline-none [&::-webkit-search-cancel-button]:appearance-none sm:text-base"
                    placeholder="Cari posisi, perusahaan, atau keahlian..."
                    aria-label="Cari lowongan pekerjaan"
                  />

                  {query ? (
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-none text-[#77746C] transition-colors hover:text-[#132238] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#B45309]"
                      aria-label="Hapus kata kunci pencarian"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  ) : (
                    <kbd
                      className="hidden h-5 shrink-0 items-center border border-[#132238]/10 bg-[#F6F6F4] px-1.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#77746C] sm:inline-flex"
                      aria-hidden="true"
                    >
                      Enter
                    </kbd>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 lg:justify-end lg:gap-5">
                <button
                  type="submit"
                 className="group hidden h-11 shrink-0 cursor-pointer items-stretch bg-[#F59E0B] text-[#132238] transition-colors hover:bg-[#FBBF24] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F6F4] sm:h-12 lg:inline-flex"
                >
                  <span className="flex items-center pl-4 pr-3 text-sm font-bold sm:pl-5 sm:pr-4 sm:text-[15px]">
                    Cari Lowongan
                  </span>
                  <span
                    className="hidden sm:block w-7 border-l border-[#132238]/15 bg-[#132238] text-[#F59E0B]"
                    aria-hidden="true"
                  >
                    <ArrowRight className="h-12 w-6 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </span>
                </button>
                <button
                  type="button"
                  onClick={openFilterShortcut}
                  className="sr-only inline-flex h-11 shrink-0 items-center gap-1.5 rounded-none text-xs font-medium text-[#5F5A50] transition-colors hover:text-[#132238] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#B45309] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F6F4] sm:h-12"
                  aria-label={
                    activeFilterCount > 0
                      ? `Buka filter lowongan, ${activeFilterCount} filter aktif`
                      : "Buka filter lowongan"
                  }
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Filter</span>
                  {activeFilterCount > 0 && (
                    <span className="text-[10px] font-semibold tabular-nums text-[#B45309]">
                      {activeFilterCount}
                    </span>
                  )}
                </button>
              </div>
            </form>

            {/* Popular searches: plain text, no chip backgrounds */}
            <div className="mt-3 sm:mt-4">
              <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#6E6B63] sm:text-[11px]">
                Pencarian populer
              </p>
              <div className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5">
                {POPULAR_KEYWORDS.map((keyword) => (
                  <button
                    key={keyword}
                    type="button"
                    onClick={() => {
                      setQuery(keyword);
                      setLocation("Semua");
                    }}
                    className="inline-flex items-center py-2 text-xs font-medium text-[#3F3D38] transition-colors hover:text-[#B45309] hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#B45309] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F6F4] sm:text-[13px]"
                  >
                    {keyword}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* MOBILE FILTER STRIP */}
        <section
          className="mt-4 flex items-center gap-2 overflow-x-auto pb-1 sm:hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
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
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-none bg-[#F59E0B] px-1 text-[10px] font-bold text-[#132238]">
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
              className="inline-flex h-10 shrink-0 items-center gap-1 rounded-none border border-amber-200 bg-amber-50 px-3 text-xs font-semibold text-amber-800 whitespace-nowrap"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>
          )}
        </section>

        {/* DESKTOP LAYOUT: SIDEBAR FILTER + GRID */}
        <section className="mt-6 sm:mt-8">
          <div className="lg:grid lg:grid-cols-[280px_1fr] lg:gap-10">
            {/* Sidebar filter */}
            <aside className="hidden lg:block shrink-0 w-full lg:w-[280px]">
              <div
                id="filter-lowongan"
                role="region"
                aria-label="Filter lowongan"
                tabIndex={-1}
                className="scroll-mt-28 rounded-none border border-[#132238]/14 bg-white p-5 shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] focus-visible:ring-offset-2"
              >
                <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#0f172a] uppercase tracking-wider">
                    Filter Lowongan
                  </h3>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="inline-flex items-center gap-1.5 rounded-none border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800 transition-colors hover:bg-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                      Reset
                    </button>
                  )}
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="flex items-center gap-1.5 mb-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        <BriefcaseBusiness className="h-3.5 w-3.5 text-[#243B53]" aria-hidden="true" />
                        Jenis Pekerjaan
                      </span>
                    </label>
                    <div className="grid grid-cols-1 gap-1.5">
                      {EMPLOYMENT_OPTIONS.map((option) => (
                        <FilterOptionPill
                          key={option}
                          label={option === "Semua" ? "Semua" : option}
                          selected={employment === option}
                          onClick={() => setEmployment(option)}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-[#132238]/10 pt-4">
                    <label className="flex items-center gap-1.5 mb-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        <Layers className="h-3.5 w-3.5 text-[#243B53]" aria-hidden="true" />
                        Pengalaman
                      </span>
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {EXPERIENCE_OPTIONS.map((option) => (
                        <FilterOptionPill
                          key={option}
                          label={option === "Semua" ? "Semua" : option}
                          selected={experience === option}
                          onClick={() => setExperience(option)}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-[#132238]/10 pt-4">
                    <label className="flex items-center gap-1.5 mb-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        <MapPin className="h-3.5 w-3.5 text-[#243B53]" aria-hidden="true" />
                        Lokasi
                      </span>
                    </label>
                    <div className="space-y-2">
                      {LOCATION_OPTIONS.map((option) => (
                        <button
                          key={option}
                          type="button"
                          onClick={() => setLocation(option)}
                          aria-pressed={location === option}
                          className={`flex min-h-10 w-full items-center justify-between rounded-none border px-3 py-2 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238]/20 ${
                            location === option
                              ? "bg-[#132238]/10 text-[#132238] border-[#132238]/30 font-semibold"
                              : "bg-white text-slate-700 border-[#132238]/15 hover:border-[#132238]/25 hover:bg-[#F1F5F9]"
                          }`}
                        >
                          <span>{option === "Semua" ? "Semua lokasi" : option}</span>
                          {location === option && (
                            <Check className="h-3.5 w-3.5 text-[#132238]" aria-hidden="true" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              </div>
            </aside>

            {/* Job grid */}
            <div className="relative mt-4 sm:mt-6 lg:mt-0">
              <div
                data-scroll-pane="jobs"
                className="lg:absolute lg:inset-0 lg:overflow-y-auto lg:overscroll-contain lg:pr-2 lg:[scrollbar-gutter:stable] [scrollbar-width:thin] [scrollbar-color:rgba(19,34,56,0.22)_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#132238]/20"
              >
                {filteredJobs.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6">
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
                  <div className="rounded-2xl border border-[#132238]/10 bg-white p-10 text-center shadow-xs">
                    <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F59E0B]/12">
                      <Search className="h-5 w-5 text-[#B45309]" aria-hidden="true" />
                    </span>
                    <h2 className="mt-3 font-bold text-[#132238]">
                      Lowongan tidak ditemukan
                    </h2>
                    <p className="mt-1 text-sm text-[#6E6B63]">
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
            </div>
          </div>
        </section>

        <button
          type="button"
          onClick={() => openMobileSheet("lokasi")}
          aria-hidden={!showFloatingFilter || sheetOpen}
          tabIndex={showFloatingFilter && !sheetOpen ? 0 : -1}
          className={`fixed bottom-5 left-1/2 z-40 inline-flex -translate-x-1/2 items-center gap-2 rounded-none bg-[#132238] px-4 py-2.5 text-xs font-semibold text-white shadow-lg ring-1 ring-white/15 transition-all duration-200 active:scale-95 sm:hidden ${
            showFloatingFilter && !sheetOpen
              ? "translate-y-0 opacity-100"
              : "pointer-events-none translate-y-3 opacity-0"
          }`}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Filter & Lokasi</span>
          {activeFilterCount > 0 && (
            <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-none bg-[#F59E0B] px-1 text-[10px] font-bold text-[#132238]">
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
      </div>
    </main>
  );
}
