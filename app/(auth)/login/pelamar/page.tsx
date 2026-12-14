"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import {
  User,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ChevronLeft,
} from "lucide-react";
import HelpPopup from "@/components/HelpPopup";
import PoliranStrip from "@/components/PoliranStrip";

export default function LoginPelamarPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const togglePassword = () => {
    setShowPassword(!showPassword);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password, rememberMe, expectedRole: "JOB_SEEKER" }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Login gagal");
        toast.error(data.error || "Login gagal");
        setIsLoading(false);
        return;
      }

      if (data.user.role !== "JOB_SEEKER") {
        setError("Akun ini bukan akun pelamar");
        toast.error("Akun ini bukan akun pelamar");
        setIsLoading(false);
        return;
      }

      toast.success("Login berhasil! Mengalihkan...");

      if (data.user.profileComplete) {
        const callbackUrl =
          new URLSearchParams(window.location.search).get("callbackUrl") || "/dashboard/pelamar";
        const isSafeInternalPath =
          callbackUrl.startsWith("/") &&
          !callbackUrl.startsWith("//") &&
          !callbackUrl.startsWith("/\\") &&
          !callbackUrl.startsWith("/login") &&
          !callbackUrl.startsWith("/register") &&
          !callbackUrl.startsWith("/dashboard/perusahaan");
        const safeCallbackUrl = isSafeInternalPath ? callbackUrl : "/dashboard/pelamar";
        router.replace(safeCallbackUrl);
      } else {
        router.replace("/lengkapi-profil");
      }
    } catch (err) {
      console.error(err);
      setError("Terjadi kesalahan jaringan. Silakan coba lagi.");
      toast.error("Terjadi kesalahan jaringan. Silakan coba lagi.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col bg-surface relative overflow-x-hidden">
      <PoliranStrip />

      {/* Back button pinned to top-left below strip */}
      <div className="w-full px-2 pt-1 pb-0">
        <Link
          className="inline-flex items-center gap-1 mt-1.5 md:text-base text-xs text-[#132238] hover:text-white bg-slate-50 hover:bg-[#132238] border border-[#132238]/30 hover:border-[#132238] pr-2 pl-1 py-1.5 rounded-lg transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238]/20"
          href="/login"
        >
          <ChevronLeft className="w-5 h-5" aria-hidden="true" />
          <span>Kembali</span>
        </Link>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-4 sm:py-6 w-full">
        <div className="w-full max-w-[460px] mx-auto flex flex-col items-center">
          <div className="pointer-events-none absolute -left-12 -top-12 h-64 w-64 rounded-full bg-surface-container opacity-60 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 -right-12 h-72 w-72 rounded-full bg-slate-200/40 opacity-50 blur-3xl" />
          <div className="relative w-full rounded-2xl bg-surface-container-lowest p-4 shadow-card-clean transition-all duration-200 sm:p-6">
            <div className="mb-4 flex flex-col items-center text-center">
              <h1 className="text-xl font-bold tracking-tight text-on-surface sm:text-2xl">Masuk Sebagai Pelamar Kerja</h1>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700" role="alert">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-on-surface mb-1" htmlFor="login-identifier">
                  Alamat Email atau NIK
                </label>
                <div className="relative flex items-center">
                  <User className="absolute left-3.5 text-on-surface-variant pointer-events-none w-5 h-5" />
                  <input
                    className="w-full pl-11 pr-4 py-2.5 bg-white text-on-surface rounded-lg placeholder-on-surface-variant focus:outline-none focus:bg-surface-container-lowest text-sm shadow-sm disabled:bg-slate-50"
                    id="login-identifier"
                    name="identifier"
                    placeholder="nama@email.com atau 16 digit NIK"
                    required
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    disabled={isLoading}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-on-surface mb-1" htmlFor="login-password">
                  Kata Sandi
                </label>
                <div className="relative flex items-center">
                  <Lock className="absolute left-3.5 text-on-surface-variant pointer-events-none w-5 h-5" />
                  <input
                    className="w-full pl-11 pr-11 py-2.5 bg-white text-on-surface rounded-lg placeholder-on-surface-variant focus:outline-none focus:bg-surface-container-lowest text-sm shadow-sm disabled:bg-slate-50"
                    id="login-password"
                    name="password"
                    placeholder="Masukkan kata sandi"
                    required
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isLoading}
                  />
                  <button
                    aria-label={showPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi"}
                    className="absolute right-2 flex h-9 w-9 items-center justify-center rounded-lg text-on-surface-variant transition-colors hover:text-on-surface disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238]"
                    id="toggle-password-btn"
                    onClick={togglePassword}
                    type="button"
                    disabled={isLoading}
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center space-x-2.5 min-h-11 cursor-pointer select-none">
                  <input
                    checked={rememberMe}
                    className="h-5 w-5 rounded text-[#132238] focus:ring-[#132238]/30 focus:ring-offset-1 transition cursor-pointer"
                    type="checkbox"
                    onChange={(e) => setRememberMe(e.target.checked)}
                    disabled={isLoading}
                  />
                  <span className="text-[13px] sm:text-xs text-on-surface-variant font-medium">Ingat Saya</span>
                </label>
                <Link className="inline-flex items-center min-h-11 text-[13px] sm:text-xs font-medium text-amber-700 hover:text-amber-800 hover:underline transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238]" href="/lupa-sandi">
                  Lupa Kata Sandi?
                </Link>
              </div>

              <button
                className={`w-full flex items-center justify-center space-x-2 bg-[#132238] hover:bg-[#000b1f] text-white py-3 px-6 rounded-lg text-sm font-medium shadow-md hover:shadow-lg active:scale-[0.99] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238] focus-visible:ring-offset-2 ${isLoading ? "opacity-70 cursor-not-allowed" : "cursor-pointer"}`}
                type="submit"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <span>Memproses...</span>
                  </>
                ) : (
                  <>
                    <span>Masuk Sekarang</span>
                    <ArrowRight className="w-5 h-5" aria-hidden="true" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-4 border-t border-slate-200 pt-4 text-center">
              <p className="text-xs text-on-surface-variant">
                Belum memiliki akun?{" "}
                <Link className="ml-1 inline-flex items-center gap-1 rounded-sm text-xs font-bold text-[#132238] transition-colors hover:text-amber-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238]" href="/register/pelamar">
                  <span>Daftar Sekarang</span>
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Floating help popup: bottom right corner */}
      <HelpPopup />
    </main>
  );
}
