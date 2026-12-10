import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Profil Perusahaan | POLIRAN",
};

export default function CompanyProfileLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#f4f6f9]">
      <header className="border-b border-slate-200 bg-[#fbfaf7]">
        <div className="mx-auto flex h-[68px] w-full max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            href="/dashboard/perusahaan"
            className="group inline-flex min-h-10 items-center gap-2.5 rounded-xl text-xs font-bold text-[#142540] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b] focus-visible:ring-offset-2"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-300 bg-white transition group-hover:border-[#f59e0b] group-hover:bg-[#fff8e8]">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>Kembali</span>
          </Link>

          <div className="flex items-center gap-2.5">
            <Image
              src="/polri.png"
              alt=""
              width={30}
              height={30}
              className="h-[30px] w-[30px] object-contain"
            />
            <p className="text-[13px] font-extrabold tracking-[0.16em] text-[#142540]">
              POLIRAN
            </p>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>
    </div>
  );
}
