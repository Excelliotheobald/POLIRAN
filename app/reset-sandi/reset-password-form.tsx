"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Circle,
  Clock,
  Eye,
  EyeOff,
  Lock,
} from "lucide-react";
import { toast } from "sonner";
import {
  PASSWORD_RULES,
  evaluatePasswordStrength,
  validatePasswordPolicy,
} from "@/lib/password-recovery";

export type ResetTokenFailureStatus =
  | "invalid"
  | "unavailable"
  | "used"
  | "expired"
  | "server_error";

const FAILURE_COPY: Record<
  ResetTokenFailureStatus,
  { title: string; description: string; secondaryHref?: string; secondaryLabel?: string }
> = {
  invalid: {
    title: "Tautan reset tidak valid",
    description:
      "Tautan yang Anda buka tidak lengkap atau tidak sesuai format. Minta tautan pemulihan baru melalui halaman lupa kata sandi.",
  },
  unavailable: {
    title: "Tautan tidak lagi tersedia",
    description:
      "Tautan ini sudah tidak aktif, kemungkinan karena telah digantikan oleh permintaan reset terbaru. Silakan minta tautan reset baru.",
  },
  used: {
    title: "Tautan sudah digunakan",
    description:
      "Demi keamanan akun, setiap tautan reset hanya dapat digunakan satu kali. Jika masih perlu mengubah kata sandi, minta tautan baru.",
    secondaryHref: "/login",
    secondaryLabel: "Masuk ke akun",
  },
  expired: {
    title: "Tautan sudah kedaluwarsa",
    description:
      "Masa berlaku tautan reset selama 30 menit telah berakhir. Silakan minta tautan reset baru untuk melanjutkan.",
  },
  server_error: {
    title: "Gagal memeriksa tautan",
    description:
      "Terjadi kendala saat memverifikasi tautan reset di server. Muat ulang halaman ini atau minta tautan reset baru.",
  },
};

export function ResetTokenErrorState({
  status,
  scrubUrl = true,
}: {
  status: ResetTokenFailureStatus;
  scrubUrl?: boolean;
}) {
  useEffect(() => {
    if (!scrubUrl) return;
    if (window.location.search) {
      window.history.replaceState(null, "", "/reset-sandi");
    }
  }, [scrubUrl]);

  const copy = FAILURE_COPY[status];
  const isExpired = status === "expired";

  return (
    <div className="flex flex-col items-center text-center">
      <div
        className={`w-12 h-12 rounded-full border flex items-center justify-center mb-4 ${
          isExpired
            ? "bg-orange-50 border-orange-200"
            : "bg-red-50 border-red-200"
        }`}
      >
        {isExpired ? (
          <Clock className="w-6 h-6 text-[#c2410c]" aria-hidden="true" />
        ) : (
          <AlertCircle className="w-6 h-6 text-red-700" aria-hidden="true" />
        )}
      </div>

      <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#132238]">
        {copy.title}
      </h1>
      <p className="mt-2 text-sm text-slate-600 leading-relaxed">
        {copy.description}
      </p>

      <div className="mt-6 w-full space-y-3">
        <Link
          className="w-full min-h-12 inline-flex items-center justify-center gap-2 bg-[#132238] hover:bg-[#000b1f] text-white py-3.5 px-6 rounded-lg text-sm font-semibold transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238] focus-visible:ring-offset-2"
          href="/lupa-sandi"
        >
          <span>Minta tautan reset baru</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>

        <Link
          className="inline-flex items-center justify-center min-h-11 px-3 text-sm font-semibold text-[#c2410c] hover:text-orange-800 hover:underline underline-offset-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238] rounded"
          href={copy.secondaryHref ?? "/login"}
        >
          {copy.secondaryLabel ?? "Kembali ke halaman masuk"}
        </Link>
      </div>
    </div>
  );
}

export default function ResetPasswordForm({ token }: { token: string }) {
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [terminalStatus, setTerminalStatus] =
    useState<ResetTokenFailureStatus | null>(null);
  const [success, setSuccess] = useState(false);

  // Strip the secret reset token from browser history/address bar immediately.
  useEffect(() => {
    if (window.location.search) {
      window.history.replaceState(null, "", "/reset-sandi");
    }
  }, []);

  const strength = evaluatePasswordStrength(password);
  const hasConfirmValue = passwordConfirm.length > 0;
  const passwordsMatch = hasConfirmValue && password === passwordConfirm;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isLoading) return;

    setError(null);

    const validationError = validatePasswordPolicy(password, passwordConfirm);
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password, passwordConfirm }),
      });

      const data = (await res.json()) as {
        error?: string;
        code?: string;
        message?: string;
      };

      if (!res.ok) {
        if (data.code === "TOKEN_EXPIRED") {
          setTerminalStatus("expired");
          return;
        }
        if (data.code === "TOKEN_USED") {
          setTerminalStatus("used");
          return;
        }
        if (data.code === "TOKEN_INVALID") {
          setTerminalStatus("invalid");
          return;
        }
        if (data.code === "TOKEN_UNAVAILABLE") {
          setTerminalStatus("unavailable");
          return;
        }

        const msg = data.error || "Gagal menyimpan kata sandi baru.";
        setError(msg);
        toast.error(msg);
        return;
      }

      setPassword("");
      setPasswordConfirm("");
      setSuccess(true);
      toast.success("Kata sandi berhasil diperbarui.");
    } catch {
      const msg = "Terjadi kesalahan jaringan. Silakan coba lagi.";
      setError(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  if (terminalStatus) {
    return <ResetTokenErrorState status={terminalStatus} scrubUrl={false} />;
  }

  if (success) {
    return (
      <div className="flex flex-col items-center text-center">
        <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mb-4">
          <CheckCircle2
            className="w-6 h-6 text-emerald-700"
            aria-hidden="true"
          />
        </div>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#132238]">
          Kata sandi berhasil diperbarui
        </h1>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">
          Demi keamanan, seluruh sesi masuk Anda sebelumnya telah dikeluarkan.
          Anda sekarang dapat masuk menggunakan kata sandi baru.
        </p>
        <Link
          className="mt-6 w-full min-h-12 inline-flex items-center justify-center gap-2 bg-[#132238] hover:bg-[#000b1f] text-white py-3.5 px-6 rounded-lg text-sm font-semibold transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238] focus-visible:ring-offset-2"
          href="/login"
        >
          <span>Masuk ke akun</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="text-center mb-6">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#132238]">
          Buat kata sandi baru
        </h1>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">
          Tentukan kata sandi baru untuk akun POLIRAN Anda.
        </p>
      </div>

      <form
        aria-busy={isLoading}
        className="space-y-5"
        noValidate
        onSubmit={handleSubmit}
      >
        {error && (
          <div
            className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm"
            role="alert"
          >
            <AlertCircle
              className="w-4 h-4 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <span>{error}</span>
          </div>
        )}

        <div>
          <label
            className="block text-xs font-semibold uppercase tracking-wider text-[#132238] mb-1.5"
            htmlFor="new-password"
          >
            Kata Sandi Baru
          </label>
          <div className="relative flex items-center">
            <Lock
              className="absolute left-3.5 text-slate-600 pointer-events-none w-5 h-5"
              aria-hidden="true"
            />
            <input
              aria-describedby="password-strength password-rules"
              aria-invalid={Boolean(error)}
              autoComplete="new-password"
              className="w-full pl-11 pr-12 py-3 bg-white border border-slate-500 text-[#132238] rounded-lg placeholder:text-slate-500 focus:outline-none focus:border-[#132238] focus:ring-2 focus:ring-[#132238] text-base sm:text-sm transition-colors disabled:bg-slate-50"
              disabled={isLoading}
              id="new-password"
              name="password"
              onChange={(event) => {
                setPassword(event.target.value);
                if (error) setError(null);
              }}
              placeholder="Masukkan kata sandi baru"
              required
              type={showPassword ? "text" : "password"}
              value={password}
            />
            <button
              aria-label={
                showPassword
                  ? "Sembunyikan kata sandi baru"
                  : "Lihat kata sandi baru"
              }
              aria-pressed={showPassword}
              className="absolute right-1 w-11 h-11 flex items-center justify-center text-slate-600 hover:text-[#132238] rounded-lg transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238]"
              disabled={isLoading}
              onClick={() => setShowPassword((prev) => !prev)}
              type="button"
            >
              {showPassword ? (
                <EyeOff className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Eye className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>

          <div className="mt-2.5 space-y-1.5" id="password-strength">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-600 font-medium">
                Kekuatan kata sandi
              </span>
              <span className={`font-semibold ${strength.textColor}`}>
                {strength.label}
              </span>
            </div>
            <div
              aria-label={`Kekuatan kata sandi: ${strength.label}`}
              aria-valuemax={4}
              aria-valuemin={0}
              aria-valuenow={strength.score}
              className="grid grid-cols-4 gap-1.5"
              role="progressbar"
            >
              {[1, 2, 3, 4].map((step) => (
                <span
                  className={`h-1.5 rounded-full transition-colors duration-200 ${
                    step <= strength.score ? strength.barColor : "bg-slate-200"
                  }`}
                  key={step}
                />
              ))}
            </div>
          </div>
        </div>

        <div>
          <label
            className="block text-xs font-semibold uppercase tracking-wider text-[#132238] mb-1.5"
            htmlFor="confirm-password"
          >
            Konfirmasi Kata Sandi Baru
          </label>
          <div className="relative flex items-center">
            <Lock
              className="absolute left-3.5 text-slate-600 pointer-events-none w-5 h-5"
              aria-hidden="true"
            />
            <input
              aria-describedby="confirm-password-status"
              aria-invalid={hasConfirmValue && !passwordsMatch}
              autoComplete="new-password"
              className={`w-full pl-11 pr-12 py-3 bg-white border text-[#132238] rounded-lg placeholder:text-slate-500 focus:outline-none focus:ring-2 text-base sm:text-sm transition-colors disabled:bg-slate-50 ${
                hasConfirmValue && !passwordsMatch
                  ? "border-red-600 focus:border-red-700 focus:ring-red-600"
                  : "border-slate-500 focus:border-[#132238] focus:ring-[#132238]"
              }`}
              disabled={isLoading}
              id="confirm-password"
              name="passwordConfirm"
              onChange={(event) => {
                setPasswordConfirm(event.target.value);
                if (error) setError(null);
              }}
              placeholder="Ulangi kata sandi baru"
              required
              type={showConfirm ? "text" : "password"}
              value={passwordConfirm}
            />
            <button
              aria-label={
                showConfirm
                  ? "Sembunyikan konfirmasi kata sandi"
                  : "Lihat konfirmasi kata sandi"
              }
              aria-pressed={showConfirm}
              className="absolute right-1 w-11 h-11 flex items-center justify-center text-slate-600 hover:text-[#132238] rounded-lg transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238]"
              disabled={isLoading}
              onClick={() => setShowConfirm((prev) => !prev)}
              type="button"
            >
              {showConfirm ? (
                <EyeOff className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Eye className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
          <p
            aria-live="polite"
            className={`mt-1.5 flex items-center gap-1.5 text-xs font-medium ${
              !hasConfirmValue
                ? "text-slate-600"
                : passwordsMatch
                  ? "text-emerald-700"
                  : "text-red-700"
            }`}
            id="confirm-password-status"
          >
            {hasConfirmValue &&
              (passwordsMatch ? (
                <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <AlertCircle
                  className="w-3.5 h-3.5 shrink-0"
                  aria-hidden="true"
                />
              ))}
            <span>
              {!hasConfirmValue
                ? "Pastikan kedua kata sandi sama persis."
                : passwordsMatch
                  ? "Kata sandi cocok."
                  : "Kata sandi belum sama."}
            </span>
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
          <p className="text-xs font-semibold text-[#132238] mb-2">
            Persyaratan kata sandi
          </p>
          <ul
            aria-label="Persyaratan kata sandi"
            className="space-y-1.5"
            id="password-rules"
          >
            {PASSWORD_RULES.map((rule) => {
              const met = rule.test(password);
              return (
                <li
                  className={`flex items-center gap-2 text-xs ${
                    met ? "text-emerald-700 font-medium" : "text-slate-600"
                  }`}
                  key={rule.id}
                >
                  {met ? (
                    <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <Circle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{rule.label}</span>
                </li>
              );
            })}
          </ul>
        </div>

        <button
          className={`w-full min-h-12 flex items-center justify-center gap-2 bg-[#132238] hover:bg-[#000b1f] text-white py-3.5 px-6 rounded-lg text-sm sm:text-base font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238] focus-visible:ring-offset-2 ${
            isLoading ? "opacity-70 cursor-not-allowed" : "cursor-pointer"
          }`}
          disabled={isLoading}
          type="submit"
        >
          {isLoading ? (
            <>
              <svg
                className="animate-spin -ml-1 mr-1 h-5 w-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              <span>Menyimpan kata sandi...</span>
            </>
          ) : (
            <>
              <span>Simpan Kata Sandi</span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </>
          )}
        </button>
      </form>

      <div className="mt-6 pt-5 border-t border-slate-200 text-center">
        <Link
          className="inline-flex items-center min-h-11 px-2 text-sm font-semibold text-[#c2410c] hover:text-orange-800 hover:underline underline-offset-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238] rounded"
          href="/login"
        >
          Batal, kembali ke halaman masuk
        </Link>
      </div>
    </>
  );
}
