import { Check } from "lucide-react";

const STEPS = [
  "Informasi Pekerjaan",
  "Deskripsi & Tanggung Jawab",
  "Kualifikasi & Benefit",
  "Publikasi & Review",
];

export default function JobCreationStepper({
  activeStep,
}: {
  activeStep: 1 | 2 | 3 | 4;
}) {
  return (
    <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-3 shadow-card-float sm:p-4" aria-label="Tahapan pembuatan lowongan">
      <ol className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-3 lg:grid-cols-4">
        {STEPS.map((label, index) => {
          const step = index + 1;
          const complete = step < activeStep;
          const active = step === activeStep;
          const itemClass = complete
            ? "border-emerald-100 bg-emerald-50/40"
            : active
              ? "border-amber-300 bg-amber-50/60"
              : "border-slate-100 bg-slate-50/70";
          const circleClass = complete
            ? "bg-emerald-600 text-white"
            : active
              ? "bg-[#142540] text-[#fbbf24] ring-4 ring-amber-100"
              : "bg-white text-slate-400 ring-1 ring-slate-200";
          const textClass = complete
            ? "text-emerald-700"
            : active
              ? "text-[#142540]"
              : "text-slate-400";

          return (
            <li key={label} className={`min-w-0 rounded-xl border p-3 ${itemClass}`}>
              <div className="flex items-start gap-2.5">
                <span className={"mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold " + circleClass} aria-current={active ? "step" : undefined}>
                  {complete ? <Check className="h-4 w-4" aria-hidden="true" /> : step}
                </span>
                <div className="min-w-0">
                  <p className="text-[9px] font-bold uppercase tracking-wide text-slate-500">{complete ? "Selesai" : active ? "Tahap aktif" : "Berikutnya"}</p>
                  <p className={`mt-0.5 text-xs font-semibold leading-4 ${textClass}`}>{label}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
