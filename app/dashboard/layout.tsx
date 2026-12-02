"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, User, Building2, LayoutDashboard, Briefcase, GraduationCap, ShieldCheck, Menu, X } from "lucide-react";

const PELAMAR_NAV = [
  { href: "/dashboard/pelamar", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/pelamar/lowongan", label: "Lowongan Kerja", icon: Briefcase },
  { href: "/dashboard/pelamar/pelatihan", label: "Pelatihan", icon: GraduationCap },
  { href: "/dashboard/pelamar/profil", label: "Profil Saya", icon: User },
];

const PERUSAHAAN_NAV = [
  { href: "/dashboard/perusahaan", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/perusahaan/lowongan", label: "Kelola Lowongan", icon: Briefcase },
  { href: "/dashboard/perusahaan/profil", label: "Profil Perusahaan", icon: Building2 },
  { href: "/dashboard/perusahaan/verifikasi", label: "Status Verifikasi", icon: ShieldCheck },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<{ name: string; role: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data.user) {
          setUser({ name: data.user.name, role: data.user.role });
        } else {
          router.push("/login");
        }
      })
      .catch(() => router.push("/login"))
      .finally(() => setLoading(false));
  }, [router]);

  const handleLogout = async () => {
    const res = await fetch("/api/logout", { method: "POST" });
    if (res.ok) {
      router.push("/login");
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

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col">
      <header
        className="fixed inset-x-0 top-0 z-50 h-16 bg-[#0A192F] border-b border-slate-800 transition-all duration-300"
      >
        <div className="max-w-[1440px] mx-auto px-3 sm:px-4 lg:px-5 h-full flex items-center justify-between">
          <Link
            className="flex items-center gap-3 flex-shrink-0"
            href={dashboardHref}
          >
            <div className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center text-slate-950 font-bold">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="hidden sm:block flex flex-col">
              <span className="text-lg font-extrabold tracking-wider text-white leading-none">POLIRAN</span>
              <span className="text-[10px] font-medium text-slate-300 tracking-wide">Polisi Peduli Pengangguran</span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center space-x-1">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.label}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-white/10 text-white"
                      : "text-slate-300 hover:text-white hover:bg-white/5"
                  }`}
                  href={link.href}
                >
                  <link.icon className="w-4 h-4" aria-hidden="true" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center space-x-3">
            <div className="hidden sm:flex items-center gap-3 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
              <span className="text-xs font-medium text-slate-200">{user?.name ?? "Pengguna"}</span>
              <span className="w-px h-5 bg-white/20" />
              <span className="text-[10px] font-semibold text-amber-400 uppercase tracking-wider">
                {isPelamar ? "Pelamar" : isPerusahaan ? "Perusahaan" : "Pengguna"}
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
              aria-label="Keluar"
            >
              <LogOut className="w-5 h-5" />
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
              aria-label="Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-black/50" onClick={() => setMobileMenuOpen(false)} />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#0A192F] border-r border-slate-800 transform transition-transform duration-300 md:translate-x-0 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="flex flex-col h-full pt-16">
          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.label}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-white/10 text-white"
                      : "text-slate-300 hover:text-white hover:bg-white/5"
                  }`}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <link.icon className="w-5 h-5" aria-hidden="true" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>
          <div className="p-3 border-t border-slate-800">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 pt-16 md:ml-0 lg:ml-0 min-h-screen">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-4 lg:px-5 py-6 sm:py-8">
          {children}
        </div>
      </main>
    </div>
  );
}