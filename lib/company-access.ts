"use client";

import { useEffect, useState } from "react";

export type CompanyAccessState = "loading" | "complete" | "incomplete";

export type CompanyAccess = {
  state: CompanyAccessState;
  isComplete: boolean;
  canManageJobs: boolean;
};

/**
 * Company profile completeness for gating job management features.
 * A company can only create/manage job postings once its profile is
 * complete (see isCompanyProfileComplete in lib/company-profile).
 */
export function useCompanyProfileAccess(): CompanyAccess {
  const [state, setState] = useState<CompanyAccessState>("loading");

  useEffect(() => {
    let cancelled = false;

    fetch("/api/company/profile", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { isComplete?: boolean } | null) => {
        if (!cancelled) setState(data?.isComplete === true ? "complete" : "incomplete");
      })
      .catch(() => {
        if (!cancelled) setState("incomplete");
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return {
    state,
    isComplete: state === "complete",
    canManageJobs: state === "complete",
  };
}
