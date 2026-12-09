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
    <section className="mb-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-3 sm:p-4" aria-label="Tahapan pembuatan lowongan">
      <ol className="grid min-w-[620px] grid-cols-4 gap-3">
        {STEPS.map((label, index) => {
          const step = index + 1;
          const complete = step < activeStep;
          const active = step === activeStep;
          const circleClass = complete
            ? "bg-emerald-600 text-white"
            : active
              ? "bg-[#142540] text-[#fbbf24] ring-4 ring-amber-100"
              : "bg-[#eef3ff] text-slate-400";
          const textClass = complete
            ? "text-emerald-700"
            : active
              ? "text-[#142540]"
              : "text-slate-400";
          const lineClass = complete
            ? "bg-emerald-500"
            : active
              ? "bg-[#142540]"
              : "bg-[#e8eef9]";

          return (
            <li key={label} className="min-w-0">
              <div className="flex items-center gap-2">
                <span className={"flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold " + circleClass} aria-current={active ? "step" : undefined}>
                  {complete ? <Check className="h-4 w-4" aria-hidden="true" /> : step}
                </span>
                <span className={"truncate text-[10px] font-semibold sm:text-[11px] " + textClass}>
                  <span className="block text-[9px] uppercase tracking-wide text-slate-400">{complete ? "Selesai" : active ? "Tahap aktif" : "Berikutnya"}</span>
                  {label}
                </span>
              </div>
              <div className={"ml-10 mt-2 h-1 rounded-full " + lineClass} />
            </li>
          );
        })}
      </ol>
    </section>
  );
}
