export default function LoadingPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#f8fafc] px-4 py-16">
      <div
        className="h-10 w-10 animate-spin rounded-full border-4 border-amber-500 border-t-transparent"
        role="status"
        aria-label="Memuat halaman"
      />
      <p className="mt-4 text-sm text-slate-500">Memuat...</p>
    </main>
  );
}
