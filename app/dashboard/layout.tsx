"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, User, Building2, LayoutDashboard, Briefcase, ArrowLeft, Bell, GraduationCap, Search, ShieldCheck, Menu, X } from "lucide-react";

const PELAMAR_NAV = [
  { href: "/dashboard/pelamar", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/pelamar/lowongan", label: "Lowongan Kerja", icon: Briefcase },
  { href: "/dashboard/pelamar/pelatihan", label: "Pelatihan", icon: GraduationCap },
  { href: "/dashboard/pelamar/profil", label: "Profil Saya", icon: User },
];

const PERUSAHAAN_NAV = [
  { href: "/dashboard/perusahaan", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/perusahaan/lowongan/buat", label: "Buat Lowongan", icon: Briefcase },
  { href: "/dashboard/perusahaan/profil", label: "Profil Perusahaan", icon: Building2 },
  { href: "/dashboard/perusahaan/verifikasi", label: "Status Verifikasi", icon: ShieldCheck },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<{ name: string; role: string; displayName?: string | null; companyName?: string | null; picName?: string | null } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data.user) {
          setUser({ name: data.user.name, role: data.user.role, displayName: data.user.displayName ?? null, companyName: data.user.companyName ?? null, picName: data.user.picName ?? null });
          const isPelamarPath = pathname.startsWith("/dashboard/pelamar");
          const isPerusahaanPath = pathname.startsWith("/dashboard/perusahaan");
          if (isPelamarPath && data.user.role !== "JOB_SEEKER") {
            router.replace("/dashboard/perusahaan");
          } else if (isPerusahaanPath && data.user.role !== "COMPANY") {
            router.replace(data.user.role === "JOB_SEEKER" ? "/dashboard/pelamar" : "/login");
          }
        } else {
          router.replace("/login");
        }
      })
      .catch(() => router.replace("/login"))
      .finally(() => setLoading(false));
  }, [pathname, router]);

  const handleLogout = async () => {
    const res = await fetch("/api/logout", { method: "POST" });
    if (res.ok) {
      router.replace("/login");
      router.refresh();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8fafc]">
        <div className="fixed inset-x-0 top-0 z-50 h-16 bg-[#0A192F] border-b border-slate-800" />
      </div>
    );
  }

  const isPelamar = user?.role === "JOB_SEEKER";
  const isPerusahaan = user?.role === "COMPANY";
  const navLinks = isPelamar ? PELAMAR_NAV : PERUSAHAAN_NAV;
  const dashboardHref = isPelamar ? "/dashboard/pelamar" : "/dashboard/perusahaan";
  const currentLink = [...navLinks]
    .sort((a, b) => b.href.length - a.href.length)
    .find((link) => pathname === link.href || pathname.startsWith(`${link.href}/`));
  const pageTitle = currentLink?.label ?? (isPelamar ? "Dashboard Pelamar" : "Dashboard Perusahaan");
  const primaryAccountName = isPerusahaan ? (user?.displayName || user?.companyName || user?.name || "") : (user?.name ?? "");
  const accountSubtitle = isPerusahaan ? (user?.picName || "Mitra perusahaan") : isPelamar ? "Pelamar" : "Pengguna";

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col">
      <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-7">
        <div className="flex min-w-0 items-center gap-3">
          <Link href={dashboardHref} aria-label="Kembali ke dashboard" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 lg:hidden"><ArrowLeft className="h-4 w-4" /></Link>
  


          <p className="truncate text-[13px] font-bold text-[#142540] sm:hidden">{pageTitle}</p>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="relative hidden md:block"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input aria-label="Cari" placeholder="Cari di dashboard..." className="h-9 w-56 rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-[11px] outline-none focus:border-[#fbbf24]" /></div>
          <button type="button" aria-label="Notifikasi" className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600"><Bell className="h-4 w-4" /><span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-rose-500" /></button>
          <div className="hidden items-center gap-2 border-l border-slate-200 pl-3 sm:flex"><div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#142540] text-white"><Building2 className="h-4 w-4" /></div><div className="min-w-0"><p className="max-w-[180px] truncate text-[11px] font-semibold">{primaryAccountName || "Pengguna"}</p><p className="max-w-[180px] truncate text-[10px] text-slate-500">{accountSubtitle}</p></div></div>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors md:hidden"
            aria-label="Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-black/50" onClick={() => setMobileMenuOpen(false)} />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 border-r border-slate-200 bg-white transform transition-transform duration-300 md:translate-x-0 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="flex h-full flex-col">
          {/* Match Lowongan Buat sidebar */}
          <div className="flex h-[76px] items-center gap-3 border-b border-slate-100 px-5">
            <img src="/polri.png" alt="Lambang Polri" className="h-10 w-10 object-contain" />
            <div className="min-w-0"><p className="text-sm font-extrabold tracking-[0.16em] text-[#142540]">POLIRAN</p><p className="text-[10px] text-slate-500">Dashboard Perusahaan</p></div>
          </div>
          <nav className="flex-1 space-y-1 px-3 py-5" aria-label="Navigasi perusahaan">
            <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">Menu utama</p>
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.label}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[12px] font-semibold transition ${
                    isActive
                      ? "bg-[#142540] text-white shadow-sm"
                      : "text-slate-600 hover:bg-slate-50 hover:text-[#142540]"
                  }`}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <link.icon className={`h-4 w-4 ${isActive ? "text-[#fbbf24]" : ""}`} aria-hidden="true" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>
  


          <div className="border-t border-slate-200 p-3">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-[12px] font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-[#142540]"
            >
              <LogOut className="w-4 h-4" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 md:ml-64 min-h-screen">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-4 lg:px-5 py-6 sm:py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
