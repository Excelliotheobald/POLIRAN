export const instant = false;

import CompanyApplicantsClient from "./_components/CompanyApplicantsClient";
import { Suspense } from "react";

export default function CompanyApplicantsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-16" aria-busy="true" aria-label="Memuat pelamar">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-amber-500 border-t-transparent" />
        </div>
      }
    >
      <CompanyApplicantsClient />
    </Suspense>
  );
}