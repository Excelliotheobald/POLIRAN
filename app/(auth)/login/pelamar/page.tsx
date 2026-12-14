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
  AlertCircle,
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
    <main className="min-h-screen flex flex-col bg-[#f8fafc] relative overflow-x-hidden">
      <PoliranStrip />

      {/* Back button pinned to top-left below strip */}
      <div className="w-full px-2 pt-1 pb-0">
        <Link
          className="inline-flex items-center gap-1 min-h-11 mt-1.5 md:text-base text-xs text-[#132238] hover:text-white bg-slate-50 hover:bg-[#132238] border border-[#132238]/30 hover:border-[#132238] pr-2 pl-1 py-1.5 rounded-lg transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238]"
          href="/login"
        >
          <ChevronLeft className="w-5 h-5" aria-hidden="true" />
          <span>Kembali</span>
        </Link>
      </div>

      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10 flex items-center justify-center">
        <div className="w-[600px] h-[600px] bg-slate-100 rounded-full blur-3xl opacity-70" />
        <div className="w-[400px] h-[400px] bg-slate-200/40 rounded-full blur-2xl opacity-40 -translate-y-24 translate-x-32" />
      </div>
      <div className="flex-1 flex items-center justify-center px-4 py-4 sm:py-10 w-full">
        <div className="w-full max-w-[460px] mx-auto flex flex-col items-center">
          <div className="w-full bg-white border border-slate-200/80 rounded-2xl shadow-[0_20px_40px_-15px_rgba(15,30,54,0.12)] p-5 sm:p-10 transition-all duration-200">
            <div className="flex -mt-25 md:mt-0 flex-col items-center text-center mb-7">
              <h1 className="md:text-2xl text-xl font-bold tracking-tight text-[#132238]">Masuk Sebagai Pelamar Kerja</h1>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm" role="alert">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#132238] mb-1.5" htmlFor="login-identifier">
                  Alamat Email atau NIK
                </label>
                <div className="relative flex items-center">
                  <User className="absolute left-3.5 text-slate-600 pointer-events-none w-5 h-5" />
                  <input
                    className="w-full pl-11 pr-4 py-3 bg-white border border-slate-500 text-[#132238] rounded-lg placeholder:text-slate-500 focus:outline-none focus:border-[#132238] focus:ring-2 focus:ring-[#132238] text-base sm:text-sm transition-colors disabled:bg-slate-50"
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
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#132238] mb-1.5" htmlFor="login-password">
                  Kata Sandi
                </label>
                <div className="relative flex items-center">
                  <Lock className="absolute left-3.5 text-slate-600 pointer-events-none w-5 h-5" />
                  <input
                    className="w-full pl-11 pr-12 py-3 bg-white border border-slate-500 text-[#132238] rounded-lg placeholder:text-slate-500 focus:outline-none focus:border-[#132238] focus:ring-2 focus:ring-[#132238] text-base sm:text-sm transition-colors disabled:bg-slate-50"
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
                    className="absolute right-1.5 w-11 h-11 flex items-center justify-center text-slate-500 hover:text-[#132238] rounded-lg transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238]"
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
                    className="h-5 w-5 rounded text-[#132238] focus:ring-[#132238] focus:ring-offset-1 border-slate-500 cursor-pointer"
                    type="checkbox"
                    onChange={(e) => setRememberMe(e.target.checked)}
                    disabled={isLoading}
                  />
                  <span className="text-[13px] sm:text-xs text-slate-600 font-medium">Ingat Saya</span>
                </label>
                <Link className="inline-flex items-center min-h-11 text-[13px] sm:text-xs font-medium text-amber-700 hover:text-amber-800 hover:underline transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238]" href="/lupa-sandi">
                  Lupa Kata Sandi?
                </Link>
              </div>

              <button
                className={`w-full flex items-center justify-center space-x-2 bg-[#132238] hover:bg-[#000b1f] text-white py-4 px-6 rounded-lg text-sm sm:text-base font-medium shadow-md hover:shadow-lg active:scale-[0.99] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238] focus-visible:ring-offset-2 ${isLoading ? "opacity-70 cursor-not-allowed" : "cursor-pointer"}`}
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

            <div className="mt-4 pt-6 border-t border-slate-200">
              <Link className="flex items-center justify-center min-h-11 w-full text-xs text-slate-600 hover:text-[#132238] transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238]" href="/register/pelamar">
                Belum memiliki akun? <span className="font-bold text-[#132238] ml-1">Daftar Sekarang</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Floating help popup: bottom right corner */}
      <HelpPopup />
    </main>
  );
}
