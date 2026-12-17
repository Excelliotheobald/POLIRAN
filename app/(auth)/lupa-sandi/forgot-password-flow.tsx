"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  KeyRound,
  Lock,
  Mail,
  PencilLine,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import {
  FORGOT_PASSWORD_COOLDOWN_SECONDS,
  maskEmail,
  normalizeEmail,
  validateEmailInput,
  validatePasswordPolicy,
} from "@/lib/password-recovery";

const inputClass =
  "w-full pl-11 pr-4 py-3 bg-white border border-slate-500 text-[#132238] rounded-lg placeholder:text-slate-500 focus:outline-none focus:border-[#132238] focus:ring-2 focus:ring-[#132238] text-base sm:text-sm transition-colors disabled:bg-slate-50";

export default function ForgotPasswordFlow() {
  const [email, setEmail] = useState("");
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [devResetUrl, setDevResetUrl] = useState<string | null>(null);
  const [devOtpCode, setDevOtpCode] = useState<string | null>(null);
  const [cooldownLeft, setCooldownLeft] = useState(0);
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newPasswordConfirm, setNewPasswordConfirm] = useState("");
  const [submittingReset, setSubmittingReset] = useState(false);
  const [resetDone, setResetDone] = useState(false);
  const emailInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (cooldownLeft <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownLeft]);

  const submitRecoveryRequest = async (targetEmail: string) => {
    if (isLoading) return;

    const normalized = normalizeEmail(targetEmail);
    const validationError = validateEmailInput(normalized);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: normalized }),
      });

      const data = (await res.json()) as {
        error?: string;
        message?: string;
        cooldownSeconds?: number;
        retryAfterSeconds?: number;
        devResetUrl?: unknown;
        devOtpCode?: unknown;
      };

      if (res.status === 429) {
        const waitSeconds =
          typeof data.retryAfterSeconds === "number" &&
          data.retryAfterSeconds > 0
            ? data.retryAfterSeconds
            : FORGOT_PASSWORD_COOLDOWN_SECONDS;
        setCooldownLeft(waitSeconds);
        const msg =
          data.error ||
          `Harap tunggu ${waitSeconds} detik sebelum mengirim ulang.`;
        setError(msg);
        toast.error(msg);
        return;
      }

      if (!res.ok) {
        const msg = data.error || "Gagal memproses permintaan reset kata sandi.";
        setError(msg);
        toast.error(msg);
        return;
      }

      const nextCooldown =
        typeof data.cooldownSeconds === "number" && data.cooldownSeconds > 0
          ? data.cooldownSeconds
          : FORGOT_PASSWORD_COOLDOWN_SECONDS;

      setSubmittedEmail(normalized);
      setEmail(normalized);
      setCooldownLeft(nextCooldown);
      setDevResetUrl(
        typeof data.devResetUrl === "string" ? data.devResetUrl : null,
      );
      setDevOtpCode(typeof data.devOtpCode === "string" ? data.devOtpCode : null);
      toast.success("Kode OTP telah dikirim ke email Anda.");
    } catch {
      const msg = "Terjadi kesalahan jaringan. Silakan coba lagi.";
      setError(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await submitRecoveryRequest(email);
  };

  const handleResetSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!submittedEmail || submittingReset) return;

    const code = otp.trim();
    if (!/^\d{6}$/.test(code)) {
      setError("Kode OTP harus berupa 6 digit.");
      return;
    }

    const passwordError = validatePasswordPolicy(newPassword, newPasswordConfirm);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    setError(null);
    setSubmittingReset(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: submittedEmail,
          otp: code,
          password: newPassword,
          passwordConfirm: newPasswordConfirm,
        }),
      });
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        const msg = data?.error || "Kata sandi belum bisa diperbarui. Silakan coba lagi.";
        setError(msg);
        toast.error(msg);
        return;
      }
      setResetDone(true);
      toast.success("Kata sandi berhasil diperbarui.");
    } catch {
      const msg = "Terjadi kesalahan jaringan. Silakan coba lagi.";
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmittingReset(false);
    }
  };

  const handleEditEmail = () => {
    setSubmittedEmail(null);
    setError(null);
    setDevResetUrl(null);
    setDevOtpCode(null);
    setOtp("");
    setNewPassword("");
    setNewPasswordConfirm("");
    window.requestAnimationFrame(() => {
      emailInputRef.current?.focus();
    });
  };

  if (resetDone) {
    return (
      <div className="flex flex-col items-center text-center">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50">
          <CheckCircle2 className="h-6 w-6 text-emerald-700" aria-hidden="true" />
        </div>
        <h1 className="text-xl font-bold tracking-tight text-[#132238] sm:text-2xl">
          Kata sandi berhasil diperbarui
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Anda sekarang dapat masuk dengan kata sandi baru. Seluruh sesi masuk
          sebelumnya telah keluar otomatis.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#132238] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#000b1f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238] focus-visible:ring-offset-2 sm:text-base"
        >
          Masuk dengan kata sandi baru
          <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  if (submittedEmail) {
    const masked = maskEmail(submittedEmail);

    return (
      <div className="flex flex-col items-center text-center">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 border border-emerald-200">
          <KeyRound className="h-6 w-6 text-emerald-700" aria-hidden="true" />
        </div>

        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#132238]">
          Masukkan kode OTP
        </h1>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">
          Kami telah mengirim kode OTP 6 digit ke{" "}
          <span className="font-semibold text-[#132238] break-all">{masked}</span>.
          Masukkan kode tersebut beserta kata sandi baru Anda.
        </p>

        <form onSubmit={handleResetSubmit} className="mt-6 w-full space-y-4 text-left" noValidate>
          {error && (
            <div
              className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm"
              role="alert"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label
              className="block text-xs font-semibold uppercase tracking-wider text-[#132238] mb-1.5"
              htmlFor="reset-otp"
            >
              Kode OTP
            </label>
            <input
              id="reset-otp"
              value={otp}
              onChange={(event) => {
                setOtp(event.target.value.replace(/\D/g, "").slice(0, 6));
                if (error) setError(null);
              }}
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="123456"
              maxLength={6}
              required
              disabled={submittingReset}
              className="w-full rounded-lg border border-slate-500 bg-white py-3 text-center text-lg font-bold tracking-[0.4em] text-[#132238] placeholder:text-slate-400 placeholder:tracking-normal focus:outline-none focus:border-[#132238] focus:ring-2 focus:ring-[#132238] disabled:bg-slate-50"
            />
            <p className="mt-1.5 text-xs text-slate-600">
              Kode berlaku selama 10 menit dan hanya dapat digunakan satu kali.
            </p>
          </div>

          <div>
            <label
              className="block text-xs font-semibold uppercase tracking-wider text-[#132238] mb-1.5"
              htmlFor="reset-new-password"
            >
              Kata Sandi Baru
            </label>
            <div className="relative flex items-center">
              <Lock className="absolute left-3.5 text-slate-600 pointer-events-none w-5 h-5" aria-hidden="true" />
              <input
                id="reset-new-password"
                type="password"
                value={newPassword}
                onChange={(event) => {
                  setNewPassword(event.target.value);
                  if (error) setError(null);
                }}
                autoComplete="new-password"
                placeholder="Minimal 8 karakter, 1 huruf kapital, 1 angka"
                required
                disabled={submittingReset}
                className={`${inputClass} pl-11`}
              />
            </div>
          </div>

          <div>
            <label
              className="block text-xs font-semibold uppercase tracking-wider text-[#132238] mb-1.5"
              htmlFor="reset-confirm-password"
            >
              Konfirmasi Kata Sandi Baru
            </label>
            <div className="relative flex items-center">
              <Lock className="absolute left-3.5 text-slate-600 pointer-events-none w-5 h-5" aria-hidden="true" />
              <input
                id="reset-confirm-password"
                type="password"
                value={newPasswordConfirm}
                onChange={(event) => {
                  setNewPasswordConfirm(event.target.value);
                  if (error) setError(null);
                }}
                autoComplete="new-password"
                placeholder="Ulangi kata sandi baru"
                required
                disabled={submittingReset}
                className={`${inputClass} pl-11`}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submittingReset}
            className={`flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#132238] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#000b1f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238] focus-visible:ring-offset-2 sm:text-base ${
              submittingReset ? "cursor-not-allowed opacity-70" : "cursor-pointer"
            }`}
          >
            {submittingReset ? (
              <span>Memperbarui kata sandi...</span>
            ) : (
              <>
                <span>Atur Ulang Kata Sandi</span>
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </>
            )}
          </button>
        </form>

        {devOtpCode && (
          <div className="mt-4 w-full text-left rounded-xl border border-orange-200 bg-orange-50 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-orange-800">
              Mode pengembangan
            </p>
            <p className="mt-1.5 text-sm text-orange-900 leading-relaxed">
              SMTP belum dikonfigurasi di lingkungan lokal, jadi kode OTP
              ditampilkan di sini. Jangan bagikan kode ini.
            </p>
            <p className="mt-2 text-2xl font-extrabold tracking-[0.3em] text-orange-900">
              {devOtpCode}
            </p>
          </div>
        )}

        {devResetUrl && (
          <div className="mt-4 w-full text-left rounded-xl border border-orange-200 bg-orange-50 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-orange-800">
              Mode pengembangan
            </p>
            <p className="mt-1.5 text-sm text-orange-900 leading-relaxed">
              SMTP belum dikonfigurasi di lingkungan lokal, jadi tautan reset
              juga ditampilkan di sini. Jangan bagikan tautan ini.
            </p>
            <a
              className="mt-2.5 inline-flex items-center gap-1.5 min-h-11 py-1 text-sm font-semibold text-[#132238] underline underline-offset-2 hover:text-orange-700 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238] rounded"
              href={devResetUrl}
            >
              <span>Buka halaman reset kata sandi</span>
              <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
            </a>
          </div>
        )}

        <div className="mt-6 w-full space-y-3">
          <button
            className={`w-full min-h-12 flex items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238] focus-visible:ring-offset-2 ${
              isLoading || cooldownLeft > 0
                ? "bg-slate-100 text-slate-600 border border-slate-300 cursor-not-allowed"
                : "bg-[#132238] hover:bg-[#000b1f] text-white cursor-pointer"
            }`}
            disabled={isLoading || cooldownLeft > 0}
            onClick={() => submitRecoveryRequest(submittedEmail)}
            type="button"
          >
            <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {isLoading
                ? "Mengirim ulang..."
                : cooldownLeft > 0
                  ? `Kirim ulang dalam ${cooldownLeft} dtk`
                  : "Kirim ulang kode OTP"}
            </span>
          </button>

          <button
            className="w-full min-h-11 flex items-center justify-center gap-2 border border-slate-300 text-[#132238] hover:bg-slate-50 py-2.5 px-4 rounded-lg text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238] focus-visible:ring-offset-2"
            disabled={isLoading}
            onClick={handleEditEmail}
            type="button"
          >
            <PencilLine className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Perbaiki alamat email</span>
          </button>
        </div>

        <div className="mt-5 pt-4 border-t border-slate-200 w-full">
          <Link
            className="inline-flex items-center justify-center min-h-11 px-3 text-sm font-semibold text-[#c2410c] hover:text-orange-800 hover:underline underline-offset-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238] rounded"
            href="/login"
          >
            Kembali ke halaman masuk
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="text-center mb-6">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#132238]">
          Lupa kata sandi?
        </h1>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">
          Masukkan email akun Pelamar atau Perusahaan yang terdaftar. Kami akan
          mengirimkan kode OTP untuk membuat kata sandi baru.
        </p>
      </div>

      <form
        aria-busy={isLoading}
        className="space-y-5"
        noValidate
        onSubmit={handleFormSubmit}
      >
        {error && (
          <div
            className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm"
            id="forgot-email-error"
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
            htmlFor="reset-email"
          >
            Alamat Email
          </label>
          <div className="relative flex items-center">
            <Mail
              className="absolute left-3.5 text-slate-600 pointer-events-none w-5 h-5"
              aria-hidden="true"
            />
            <input
              aria-describedby={error ? "forgot-email-error" : "forgot-email-hint"}
              aria-invalid={Boolean(error)}
              autoCapitalize="none"
              autoComplete="email"
              className="w-full pl-11 pr-4 py-3 bg-white border border-slate-500 text-[#132238] rounded-lg placeholder:text-slate-500 focus:outline-none focus:border-[#132238] focus:ring-2 focus:ring-[#132238] text-base sm:text-sm transition-colors disabled:bg-slate-50"
              disabled={isLoading}
              id="reset-email"
              inputMode="email"
              name="email"
              onChange={(event) => {
                setEmail(event.target.value);
                if (error) setError(null);
              }}
              placeholder="nama@email.com"
              ref={emailInputRef}
              required
              spellCheck={false}
              type="email"
              value={email}
            />
          </div>
          <p className="mt-1.5 text-xs text-slate-600" id="forgot-email-hint">
            Kode OTP hanya berlaku selama 10 menit.
          </p>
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
              <span>Mengirim kode...</span>
            </>
          ) : (
            <>
              <span>Kirim Kode OTP</span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </>
          )}
        </button>
      </form>

      <div className="mt-6 pt-5 border-t border-slate-200 text-center">
        <Link
          className="inline-flex items-center justify-center min-h-11 px-2 text-sm text-slate-600 hover:text-[#132238] transition-colors cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238]"
          href="/login"
        >
          Ingat kata sandi?{" "}
          <span className="font-semibold text-[#c2410c] ml-1">
            Masuk ke akun
          </span>
        </Link>
      </div>
    </>
  );
}
