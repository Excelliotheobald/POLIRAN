"use client";

import {
  Check,
  Factory,
  GraduationCap,
  HardHat,
  Headphones,
  HeartPulse,
  Landmark,
  Megaphone,
  Palette,
  ShieldCheck,
  Store,
  Terminal,
  Truck,
  Utensils,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { INTEREST_LABELS, INTEREST_MAX_SELECTION, INTEREST_OPTIONS } from "@/lib/profile-options";

const INTEREST_ICONS: Record<string, LucideIcon> = {
  "1": Terminal,
  "2": Factory,
  "3": Landmark,
  "4": Truck,
  "5": HardHat,
  "6": Store,
  "7": Palette,
  "8": Megaphone,
  "9": Wrench,
  "10": Headphones,
  "11": ShieldCheck,
  "12": GraduationCap,
  "13": HeartPulse,
  "14": Utensils,
};

export function InterestIcon({ id, className = "h-4 w-4" }: { id: string; className?: string }) {
  const Icon = INTEREST_ICONS[id];
  if (!Icon) return null;
  return <Icon className={className} aria-hidden="true" />;
}

export function InterestChip({ id }: { id: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
      <InterestIcon id={id} className="h-3.5 w-3.5 text-slate-500" />
      {INTEREST_LABELS[id] ?? id}
    </span>
  );
}

export default function InterestPicker({
  selected,
  onChange,
  max = INTEREST_MAX_SELECTION,
}: {
  selected: string[];
  onChange: (ids: string[]) => void;
  max?: number;
}) {
  const atMax = selected.length >= max;

  const toggle = (id: string) => {
    if (selected.includes(id)) {
      onChange(selected.filter((item) => item !== id));
    } else if (!atMax) {
      onChange([...selected, id]);
    }
  };

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold sm:text-xs ${
            atMax ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-700"
          }`}
          aria-live="polite"
        >
          {selected.length} dari maks. {max} bidang dipilih
        </span>
        <span className="text-[10px] text-slate-500 sm:text-xs">Ketuk kartu untuk memilih</span>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
        {INTEREST_OPTIONS.map((option) => {
          const Icon = INTEREST_ICONS[option.id];
          const isSelected = selected.includes(option.id);
          const disabled = !isSelected && atMax;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => toggle(option.id)}
              aria-pressed={isSelected}
              aria-disabled={disabled}
              disabled={disabled}
              className={`relative flex min-h-[118px] flex-col items-center rounded-xl p-3 text-center transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238] sm:min-h-[132px] sm:rounded-2xl sm:p-4 ${
                isSelected
                  ? "bg-white shadow-md ring-2 ring-[#132238]"
                  : "bg-white shadow-sm hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
              }`}
            >
              <span
                className={`absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full shadow-sm transition-colors ${
                  isSelected ? "bg-[#132238] text-white" : "bg-slate-100 text-transparent"
                }`}
                aria-hidden="true"
              >
                <Check className="h-3 w-3" />
              </span>
              <span
                className={`flex h-10 w-10 items-center justify-center rounded-xl transition-colors sm:h-11 sm:w-11 ${
                  isSelected ? "bg-[#132238] text-white" : "bg-slate-100 text-slate-600"
                }`}
              >
                {Icon ? <Icon className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={1.8} aria-hidden="true" /> : null}
              </span>
              <span className="mt-2 text-xs font-semibold leading-tight text-slate-800">{option.label}</span>
              <span className="mt-1 line-clamp-2 text-[11px] leading-snug text-slate-500">{option.description}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
