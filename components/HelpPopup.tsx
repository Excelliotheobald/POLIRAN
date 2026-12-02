"use client";

import { useEffect, useState } from "react";
import { MessageCircleQuestionMark, X } from "lucide-react";

export default function HelpPopup() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3">
      {/* Popup card */}
      {open && (
        <div
          role="dialog"
          aria-label="Bantuan POLIRAN"
          className="w-72 bg-white border border-slate-200/80 rounded-2xl shadow-[0_20px_40px_-15px_rgba(15,30,54,0.12)] p-5"
        >
          <div className="flex items-center justify-between gap-3 mb-2">
            <div className="flex items-center gap-2.5">
              <h2 className="text-sm font-bold text-[#132238]">Butuh Bantuan</h2>
              <div className="w-9 h-9 rounded-full bg-[#132238] text-white flex items-center justify-center shadow-sm shrink-0">
                <MessageCircleQuestionMark className="w-4 h-4" aria-hidden="true" />
              </div>
            </div>
            <button
              aria-label="Tutup bantuan"
              className="w-11 h-11 rounded-full bg-slate-100 text-slate-500 hover:text-[#132238] flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238] transition-colors"
              onClick={() => setOpen(false)}
              type="button"
              autoFocus
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Silakan hubungi Call Center Polri 110 yang tersedia gratis selama 24 jam.
          </p>
        </div>
      )}

      {/* Floating trigger button */}
      <button
        aria-expanded={open}
        className="flex items-center gap-2 min-h-11 rounded-full bg-[#132238] hover:bg-[#0c1726] text-white text-xs font-semibold px-4 py-2.5 shadow-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238] active:scale-[0.98] transition-all duration-150"
        onClick={() => setOpen(!open)}
        type="button"
      >
        <span>Butuh Bantuan</span>
        <MessageCircleQuestionMark className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
}
