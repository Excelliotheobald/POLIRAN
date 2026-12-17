import Link from "next/link";

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#f8fafc] px-4 py-16 text-center">
      <p className="text-sm font-bold uppercase tracking-[0.2em] text-amber-600">404</p>
      <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#132238] sm:text-3xl">
        Halaman tidak ditemukan
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600">
        Tautan yang Anda buka tidak tersedia atau sudah dipindahkan. Cari lowongan
        terbaru atau kembali ke beranda.
      </p>
      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <Link
          href="/lowongan-pekerjaan"
          className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#132238] px-5 text-sm font-bold text-white transition hover:bg-[#000b1f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238] focus-visible:ring-offset-2"
        >
          Lihat Lowongan
        </Link>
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
