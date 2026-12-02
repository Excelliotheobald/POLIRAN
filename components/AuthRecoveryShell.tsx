import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import HelpPopup from "@/components/HelpPopup";
import PoliranStrip from "@/components/PoliranStrip";

type AuthRecoveryShellProps = {
  children: ReactNode;
  backHref?: string;
  backLabel?: string;
};

export default function AuthRecoveryShell({
  children,
  backHref = "/login",
  backLabel = "Kembali",
}: AuthRecoveryShellProps) {
  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc] overflow-x-hidden">
      <PoliranStrip />

      <div className="w-full px-3 sm:px-4 pt-2 pb-0">
        <Link
          className="inline-flex items-center gap-1 min-h-11 text-xs sm:text-sm font-medium text-[#132238] hover:text-white bg-white hover:bg-[#132238] border border-[#132238]/30 hover:border-[#132238] pr-3 pl-2 py-2 rounded-lg transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238] focus-visible:ring-offset-2"
          href={backHref}
        >
          <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{backLabel}</span>
        </Link>
      </div>

      <main className="flex-1 flex items-center justify-center px-4 pt-4 pb-20 sm:py-10 w-full">
        <div className="w-full max-w-[460px] mx-auto">
          <div className="w-full bg-white border border-slate-200 rounded-2xl shadow-[0_20px_40px_-15px_rgba(15,30,54,0.10)] overflow-hidden">
            <div className="h-1 w-full bg-[#ea580c]" aria-hidden="true" />
            <div className="p-5 sm:p-8">{children}</div>
          </div>
        </div>
      </main>

      <HelpPopup />
    </div>
  );
}
