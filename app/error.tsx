"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#f8fafc] px-4 py-16 text-center">
      <h1 className="text-2xl font-extrabold tracking-tight text-[#132238] sm:text-3xl">
        Terjadi kesalahan
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600">
        Maaf, halaman ini tidak dapat dimuat karena gangguan sementara. Silakan
        coba lagi beberapa saat lagi.
      </p>
      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={reset}
          className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg bg-[#132238] px-5 text-sm font-bold text-white transition hover:bg-[#000b1f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238] focus-visible:ring-offset-2"
        >
          Coba Lagi
        </button>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-[#132238] transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238]"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </main>
  );
}
