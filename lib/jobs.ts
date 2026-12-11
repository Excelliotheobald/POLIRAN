"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { toast } from "sonner";

export type Employment = string;
export type Experience = string;

export type Job = {
  id: number | string;
  title: string;
  company: string;
  location: string;
  employment: Employment;
  experience: Experience;
  category: string;
  salary: string;
  accent: string;
};

export const JOBS: Job[] = [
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

export function getCompanyInitials(company: string): string {
  const words = company
    .split(/\s+/)
    .map((word) => word.replace(/[^a-zA-Z0-9]/g, ""))
    .filter((word) => word.length > 0 && !COMPANY_PREFIXES.has(word.toLowerCase()));

  if (words.length === 0) return "";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

/**
 * Syncs bookmarked job IDs with localStorage across tabs and components.
 */
export function useJobBookmarks() {
  const rawBookmarks = useSyncExternalStore(
    subscribeBookmarks,
    getBookmarksSnapshot,
    getBookmarksServerSnapshot
  );

  const bookmarkedIds = useMemo(() => {
    try {
      const parsed = JSON.parse(rawBookmarks);
      return Array.isArray(parsed)
        ? new Set<string | number>(parsed.filter((id): id is string | number => typeof id === "number" || typeof id === "string"))
        : new Set<string | number>();
    } catch {
      return new Set<string | number>();
    }
  }, [rawBookmarks]);

  const toggleBookmark = useCallback(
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

  return { bookmarkedIds, toggleBookmark };
}
