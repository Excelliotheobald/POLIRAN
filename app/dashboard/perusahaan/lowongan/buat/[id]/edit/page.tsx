import { Suspense } from "react";
import CreateJobPage from "../../page";

export default function EditJobPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-16" aria-busy="true" aria-label="Memuat lowongan">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-amber-500 border-t-transparent" />
        </div>
      }
    >
      <CreateJobPage />
    </Suspense>
  );
}
