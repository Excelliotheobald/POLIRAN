"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Check, ChevronDown } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { DASHBOARD_PERUSAHAAN_PATH, JOB_CREATE_BASE_PATH, JOB_STEPS } from "./job-draft";

export const wizardFieldClass =
  "h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-[13px] text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#fbbf24] focus:bg-white focus:ring-2 focus:ring-[#fbbf24]/25";

export const wizardSelectClass =
  "h-11 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-3.5 pr-10 text-[13px] text-slate-800 outline-none transition focus:border-[#fbbf24] focus:bg-white focus:ring-2 focus:ring-[#fbbf24]/25";

export const wizardLabelClass = "mb-2 block text-[12px] font-semibold text-slate-700";

export function WizardSelectField({
  id,
  label,
  value,
  onChange,
  icon: Icon,
  required = false,
  children,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  icon?: LucideIcon;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div>
      <label className={wizardLabelClass} htmlFor={id}>
        {label} {required ? <span className="text-rose-500">*</span> : null}
      </label>
      <div className="relative">
        {Icon ? (
          <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        ) : null}
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={`${wizardSelectClass} ${Icon ? "pl-10" : ""}`}
        >
          {children}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      </div>
    </div>
  );
}

export function JobWizardHeader({
  currentStep,
  subtitle,
  badgeLabel = "Draf baru",
}: {
  currentStep: 1 | 2 | 3 | 4;
  subtitle: string;
  badgeLabel?: string;
}) {
  return (
    <>
      <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
            <Link href={DASHBOARD_PERUSAHAAN_PATH} className="hover:text-[#142540]">
              Dashboard
            </Link>
            <span>/</span>
            <Link href={JOB_CREATE_BASE_PATH} className="hover:text-[#142540]">
              Manajemen Lowongan
            </Link>
            <span>/</span>
            <span className="font-semibold text-[#142540]">Buat Lowongan</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href={currentStep === 1 ? DASHBOARD_PERUSAHAAN_PATH : JOB_STEPS[currentStep - 2].href}
              aria-label="Kembali ke langkah sebelumnya"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-[#142540] sm:hidden"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-[#142540] sm:text-[28px]">
                Buat Lowongan Baru
              </h1>
              <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
            </div>
          </div>
        </div>
        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-[11px] font-semibold text-emerald-700">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          {badgeLabel}
        </div>
      </div>

      <section
        className="mb-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
        aria-label="Tahapan pembuatan lowongan"
      >
        <div className="grid min-w-[600px] grid-cols-4 gap-3">
          {JOB_STEPS.map((item) => {
            const isCompleted = item.step < currentStep;
            const isCurrent = item.step === currentStep;
            return (
              <Link
                key={item.step}
                href={item.href}
                aria-current={isCurrent ? "step" : undefined}
                className="group min-w-0 rounded-xl p-1 transition hover:bg-slate-50/80"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold transition ${
                      isCompleted
                        ? "bg-emerald-600 text-white"
                        : isCurrent
                          ? "bg-[#142540] text-[#fbbf24] ring-4 ring-amber-100"
                          : "bg-slate-100 text-slate-400 group-hover:bg-slate-200 group-hover:text-slate-600"
                    }`}
                  >
                    {isCompleted ? <Check className="h-4 w-4" /> : item.step}
                  </span>
                  <span
                    className={`truncate text-[11px] font-semibold ${
                      isCurrent
                        ? "text-[#142540]"
                        : isCompleted
                          ? "text-emerald-700"
                          : "text-slate-400 group-hover:text-slate-600"
                    }`}
                  >
                    {item.label}
                  </span>
                </div>
                <div
                  className={`ml-10 mt-2 h-1 rounded-full ${
                    isCompleted ? "bg-emerald-500" : isCurrent ? "bg-[#142540]" : "bg-slate-100"
                  }`}
                />
              </Link>
            );
          })}
        </div>
      </section>
    </>
  );
}

export function useWizardNotice() {
  const [notice, setNotice] = useState("");
  const timerRef = useRef<number | null>(null);

  const showNotice = useCallback((message: string) => {
    setNotice(message);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setNotice("");
      timerRef.current = null;
    }, 3500);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  return { notice, showNotice };
}

export function WizardNoticeBanner({ notice }: { notice: string }) {
  if (!notice) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 max-w-sm rounded-xl bg-[#142540] px-4 py-3 text-xs font-medium text-white shadow-lg"
    >
      {notice}
    </div>
  );
}

export function WizardFooterBar({
  backHref,
  backLabel,
  onSaveDraft,
  nextHref,
  nextLabel,
  onNext,
  nextIcon,
  stepNote,
}: {
  backHref: string;
  backLabel: string;
  onSaveDraft: () => void;
  nextHref?: string;
  nextLabel: string;
  onNext?: () => void;
  nextIcon?: ReactNode;
  stepNote: string;
}) {
  const nextClasses =
    "inline-flex items-center justify-center gap-2 rounded-xl bg-[#142540] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#203858]";

  return (
    <div className="space-y-2">
      <div className="flex flex-col-reverse gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <Link
          href={backHref}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-[#142540]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{backLabel}</span>
        </Link>
        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={onSaveDraft}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Simpan Draf
          </button>
          {nextHref ? (
            <Link href={nextHref} className={nextClasses}>
              <span>{nextLabel}</span>
              {nextIcon ?? <ArrowRight className="h-4 w-4 text-[#fbbf24]" />}
            </Link>
          ) : (
            <button type="button" onClick={onNext} className={nextClasses}>
              <span>{nextLabel}</span>
              {nextIcon ?? <ArrowRight className="h-4 w-4 text-[#fbbf24]" />}
            </button>
          )}
        </div>
      </div>
      <p className="text-center text-[11px] text-slate-400 sm:text-right">{stepNote}</p>
    </div>
  );
}
