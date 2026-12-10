"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";

export type Job = {
  id: string;
  title: string;
  company: string;
  location: string;
  employment: string;
  experience: string;
  category: string;
  workSystem: string;
  salary: string;
  deadline: string;
};

const BOOKMARK_STORAGE_KEY = "poliran_saved_jobs_v2";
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
        ? new Set<string>(parsed.filter((id): id is string => typeof id === "string"))
        : new Set<string>();
    } catch {
      return new Set<string>();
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

type OpenJobsState =
  | { status: "loading"; jobs: Job[] }
  | { status: "ready"; jobs: Job[] }
  | { status: "error"; jobs: Job[] };

/**
 * Loads published job postings that are still accepting applications.
 */
export function useOpenJobs(limit?: number) {
  const [state, setState] = useState<OpenJobsState>({ status: "loading", jobs: [] });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const url = limit ? `/api/lowongan?limit=${limit}` : "/api/lowongan";
    fetch(url, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((data: { jobs?: Job[] }) => setState({ status: "ready", jobs: data.jobs ?? [] }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        console.error("Load jobs error:", error);
        setState({ status: "error", jobs: [] });
      });
    return () => controller.abort();
  }, [limit, attempt]);

  const retry = useCallback(() => {
    setState({ status: "loading", jobs: [] });
    setAttempt((value) => value + 1);
  }, []);

  return { ...state, retry };
}
