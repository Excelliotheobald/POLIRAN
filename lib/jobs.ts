"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";

export type Job = {
  id: string;
  title: string;
  company: string;
  companyLogo: string | null;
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
 * Bookmarks sync to the signed-in seeker's account when available and fall
 * back to localStorage for guests, so saved jobs follow the user across
 * devices once they are logged in.
 */
export function useJobBookmarks(syncWithAccount = false) {
  const rawBookmarks = useSyncExternalStore(
    subscribeBookmarks,
    getBookmarksSnapshot,
    getBookmarksServerSnapshot
  );

  const localIds = useMemo(() => {
    try {
      const parsed = JSON.parse(rawBookmarks);
      return Array.isArray(parsed)
        ? new Set<string>(parsed.filter((id): id is string => typeof id === "string"))
        : new Set<string>();
    } catch {
      return new Set<string>();
    }
  }, [rawBookmarks]);

  const [serverIdsState, setServerIds] = useState<Set<string> | null>(null);
  const serverIds = syncWithAccount ? serverIdsState : null;

  useEffect(() => {
    if (!syncWithAccount) {
      return;
    }

    const controller = new AbortController();
    const load = (signal?: AbortSignal) => {
      fetch("/api/bookmarks", { cache: "no-store", signal })
        .then(async (res) => {
          if (!res.ok) return;
          const data = (await res.json()) as { jobIds?: unknown };
          if (Array.isArray(data.jobIds)) {
            const serverSet = new Set(
              data.jobIds.filter((id): id is string => typeof id === "string"),
            );
            // Legacy saves made before server sync live only in localStorage.
            // Merge them in and migrate anything the server does not have yet,
            // instead of letting an empty server list wipe them out.
            let localSet = new Set<string>();
            try {
              const parsed = JSON.parse(getBookmarksSnapshot());
              if (Array.isArray(parsed)) {
                localSet = new Set(parsed.filter((id): id is string => typeof id === "string"));
              }
            } catch {
              localSet = new Set<string>();
            }
            setServerIds(new Set([...serverSet, ...localSet]));
            for (const id of localSet) {
              if (!serverSet.has(id)) {
                fetch("/api/bookmarks", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ jobId: id, saved: true }),
                }).catch(() => {});
              }
            }
          }
        })
        .catch(() => {
          // Guest or offline: localStorage remains the source of truth.
        });
    };
    load(controller.signal);
    const onChange = () => load();
    window.addEventListener(BOOKMARK_EVENT, onChange);
    return () => {
      controller.abort();
      window.removeEventListener(BOOKMARK_EVENT, onChange);
    };
  }, [syncWithAccount]);

  const bookmarkedIds = useMemo(
    () => (serverIds ? new Set([...serverIds, ...localIds]) : localIds),
    [serverIds, localIds],
  );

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
      } catch {
        toast.error("Gagal memperbarui simpanan browser.");
        return;
      }

      if (serverIds) {
        const previousIds = serverIds;
        setServerIds(next);
        fetch("/api/bookmarks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ jobId: job.id, saved: willSave }),
        })
          .then(async (res) => {
            if (!res.ok) throw new Error(String(res.status));
            const data = (await res.json()) as { jobIds?: unknown };
            if (Array.isArray(data.jobIds)) {
              setServerIds(new Set(data.jobIds.filter((id): id is string => typeof id === "string")));
            }
          })
          .catch(() => {
            setServerIds(new Set(previousIds));
            toast.error("Gagal menyimpan ke akun. Periksa koneksi Anda.");
          });
      }

      toast(
        willSave
          ? `"${job.title}" disimpan`
          : `"${job.title}" dihapus dari simpanan`
      );
    },
    [bookmarkedIds, serverIds]
  );

  return { bookmarkedIds, toggleBookmark };
}

type OpenJobsState =
  | { status: "loading"; jobs: Job[] }
  | { status: "ready"; jobs: Job[] }
  | { status: "error"; jobs: Job[] };

export type ViewerAccessState =
  | "loading"
  | "guest"
  | "job-seeker-incomplete"
  | "job-seeker-complete"
  | "company"
  | "other";

export type ViewerAccess = {
  state: ViewerAccessState;
  role: string | null;
  profileComplete: boolean;
  canBookmark: boolean;
  previewOnly: boolean;
};

const LOADING_ACCESS: ViewerAccess = {
  state: "loading",
  role: null,
  profileComplete: false,
  canBookmark: false,
  previewOnly: false,
};

/**
 * Role-aware access for public job pages. Public listings stay visible to
 * everyone; seeker-only actions (bookmark/apply) are derived here so the
 * homepage, job board and job detail behave consistently.
 */
export function useViewerAccess(): ViewerAccess {
  const [access, setAccess] = useState<ViewerAccess>(LOADING_ACCESS);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/auth/me", { cache: "no-store", signal: controller.signal })
      .then((res) => (res.ok ? res.json() : { user: null }))
      .then((data: {
        user?: { role?: string; profileComplete?: boolean } | null;
      }) => {
        const user = data.user;
        if (!user?.role) {
          setAccess({ state: "guest", role: null, profileComplete: false, canBookmark: false, previewOnly: false });
          return;
        }
        if (user.role === "COMPANY") {
          setAccess({ state: "company", role: user.role, profileComplete: false, canBookmark: false, previewOnly: true });
          return;
        }
        if (user.role === "JOB_SEEKER") {
          const complete = user.profileComplete === true;
          setAccess({
            state: complete ? "job-seeker-complete" : "job-seeker-incomplete",
            role: user.role,
            profileComplete: complete,
            canBookmark: complete,
            previewOnly: false,
          });
          return;
        }
        setAccess({ state: "other", role: user.role, profileComplete: false, canBookmark: false, previewOnly: true });
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setAccess({ state: "guest", role: null, profileComplete: false, canBookmark: false, previewOnly: false });
        }
      });
    return () => controller.abort();
  }, []);

  return access;
}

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
