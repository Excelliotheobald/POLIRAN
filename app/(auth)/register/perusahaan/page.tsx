"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Building2, CheckCircle, ChevronLeft, Eye, EyeOff, Lock, Mail, MapPin, Upload, User } from "lucide-react";
import { toast } from "sonner";
import PoliranStrip from "@/components/PoliranStrip";

// Password strength levels: index matches the computed score (0-4)
const ADDRESS_MAX_LENGTH = 300;

const STRENGTH_LEVELS = [
  { label: "Kekuatan Sandi", barColor: "bg-slate-200", textColor: "text-on-surface-variant" },
  { label: "Sandi Kurang Kuat", barColor: "bg-red-500", textColor: "text-red-600" },
  { label: "Sandi Sedang", barColor: "bg-amber-500", textColor: "text-amber-600" },
  { label: "Sandi Kuat", barColor: "bg-lime-500", textColor: "text-lime-600" },
  { label: "Sandi Sangat Kuat & Aman", barColor: "bg-emerald-600", textColor: "text-emerald-600" },
] as const;

export default function RegisterCompanyPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [passwordMatch, setPasswordMatch] = useState<"none" | "match" | "mismatch">("none");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordVisibility, setPasswordVisibility] = useState(false);
  const [confirmVisibility, setConfirmVisibility] = useState(false);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [picDocument, setPicDocument] = useState<File | null>(null);
  const [npwp, setNpwp] = useState("");
  const [agreement, setAgreement] = useState(false);

  const validatePassword = (val: string): string | null => {
    if (!/[0-9]/.test(val)) {
      return "Kata sandi harus mengandung minimal 1 angka.";
    }
    if (!/[A-Z]/.test(val)) {
      return "Kata sandi harus mengandung minimal 1 huruf kapital.";
    }
    return null;
  };

  const handlePasswordChange = (val: string) => {
    setPassword(val);
    let score = 0;
    if (val.length >= 8) score++;
    if (/[A-Z]/.test(val) && /[a-z]/.test(val)) score++;
    if (/[0-9]/.test(val)) score++;
    if (/[^A-Za-z0-9]/.test(val)) score++;
    setPasswordStrength(score);
    setPasswordError(val ? validatePassword(val) : null);
  };

  const handleConfirmChange = (val: string) => {
    setPasswordConfirm(val);
    if (!val) {
      setPasswordMatch("none");
      return;
    }
    if (val === password) setPasswordMatch("match");
    else setPasswordMatch("mismatch");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    if (!companyName.trim() || !email || !password || !passwordConfirm || !fullName || !phone || !address) {
      setFormError("Nama perusahaan, email, kata sandi, nama PIC, telepon PIC, dan alamat wajib diisi.");
      return;
    }

    if (!agreement) {
      setFormError("Anda harus menyetujui syarat dan ketentuan.");
      return;
    }

    if (companyName.trim().length > 120) {
      setFormError("Nama perusahaan maksimal 120 karakter.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormError("Format email tidak valid.");
      return;
    }

    const phoneDigits = phone.replace(/\D/g, "");
    const normalizedPhone =
      phoneDigits.startsWith("62")
        ? phoneDigits
        : phoneDigits.startsWith("0")
          ? `62${phoneDigits.slice(1)}`
          : phoneDigits.startsWith("8")
            ? `62${phoneDigits}`
            : phoneDigits;

    if (!/^62\d{8,13}$/.test(normalizedPhone)) {
      setFormError("Nomor telepon tidak valid.");
      return;
    }

    if (password.length < 8) {
      setFormError("Kata sandi minimal 8 karakter.");
      return;
    }

    if (!/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
      setFormError("Kata sandi harus mengandung minimal 1 huruf kapital dan 1 angka.");
      return;
    }

    if (password !== passwordConfirm) {
      setFormError("Kata sandi tidak cocok.");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch("/api/register/perusahaan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fullName.trim(),
          email: email.trim().toLowerCase(),
          phone: normalizedPhone,
          company: companyName.trim(),
          address: address.trim(),
          npwp: npwp.trim() || null,
          picName: fullName.trim(),
          picPhone: normalizedPhone,
          password,
          passwordConfirm,
          picDocumentName: picDocument?.name ?? null,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setFormError(data.error || "Gagal mendaftar. Silakan coba lagi.");
        return;
      }

      // Pendaftaran akun mitra berhasil; langsung login + masuk dashboard perusahaan.
      const loginRes = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: email.trim().toLowerCase(),
          password,
          rememberMe: true,
        }),
      });
      const loginData = await loginRes.json().catch(() => null);

      if (!loginRes.ok || loginData?.user?.role !== "COMPANY") {
        toast.success("Pendaftaran berhasil. Silakan masuk dengan akun perusahaan.");
        router.push("/login/perusahaan");
        return;
      }

      toast.success("Pendaftaran berhasil. Anda sudah masuk.");
      router.push("/dashboard/perusahaan");
      router.refresh();
    } catch {
      setFormError("Terjadi kesalahan jaringan. Silakan coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col bg-surface relative overflow-x-hidden">
      <PoliranStrip />

      {/* Back button pinned to top-left below strip */}
      <div className="w-full px-2 pt-1 pb-0">
        <Link
          className="inline-flex items-center gap-1 mt-1.5 md:text-base text-xs text-[#132238] hover:text-white bg-slate-50 hover:bg-[#132238] border border-[#132238]/30 hover:border-[#132238] pr-2 pl-1 py-1.5 rounded-lg transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238]/20"
          href="/register"
        >
          <ChevronLeft className="w-5 h-5" aria-hidden="true" />
          <span>Kembali</span>
        </Link>
      </div>

      <div className="flex-1 flex items-center justify-center px-3 py-2 sm:py-4 w-full">
        <div className="w-full max-w-4xl">
          {/* Ambient background glow elements */}
          <div className="absolute -top-12 -left-12 w-64 h-64 bg-surface-container rounded-full blur-3xl opacity-60 pointer-events-none" />

          {/* Main Registration Card */}
          <div className="relative bg-surface-container-lowest rounded-2xl shadow-card-clean p-4 sm:p-5 transition-all duration-200">
            {/* Card Brand & Title Header */}
            <div className="flex flex-col items-center text-center mb-3 sm:mb-4">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-on-surface">Buat Akun Mitra</h1>
            </div>

            {/* Comprehensive Registration Form */}
            <form onSubmit={handleSubmit} className="space-y-2.5 sm:space-y-3">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-4">
              {/* Field 0: Nama Perusahaan / Usaha */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-on-surface mb-1" htmlFor="reg-company-name">
                  Nama Perusahaan / Usaha <span className="text-red-600">*</span>
                  <span className="hidden sm:block text-xs text-on-surface-variant font-normal">(Nama brand yang tampil di lowongan)</span>
                </label>
                <div className="relative flex items-center">
                  <Building2 className="absolute left-3.5 text-on-surface-variant pointer-events-none w-5 h-5" />
                  <input
                    className="w-full pl-11 pr-4 py-2.5 bg-white text-on-surface rounded-lg placeholder-on-surface-variant focus:outline-none focus:bg-surface-container-lowest text-sm shadow-sm"
                    id="reg-company-name"
                    name="company"
                    placeholder="Contoh: Warung Makan Nusantara"
                    required
                    maxLength={120}
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                  />
                </div>
              </div>

              {/* Field 1: Nama Lengkap */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-on-surface mb-1" htmlFor="reg-pic-fullname">
                  Nama Penanggung Jawab <span className="text-red-600">*</span>
                  <span className="hidden sm:block text-xs text-on-surface-variant font-normal">(Sesuai e-KTP)</span>
                </label>
                <div className="relative flex items-center">
                  <User className="absolute left-3.5 text-on-surface-variant pointer-events-none w-5 h-5" />
                  <input
                    className="w-full pl-11 pr-4 py-2.5 bg-white text-on-surface rounded-lg placeholder-on-surface-variant focus:outline-none focus:bg-surface-container-lowest text-sm shadow-sm"
                    id="reg-pic-fullname"
                    name="fullname"
                    placeholder="Contoh: Budi Santoso"
                    required
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
              </div>
              </div>

              {/* Row: WhatsApp & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                {/* Field 3: WhatsApp */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-on-surface mb-1.5" htmlFor="reg-phone">
                    Nomor Telepon Penanggung Jawab <span className="text-red-600">*</span>
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-xs text-on-surface bg-surface-container px-2 py-0.5 rounded">+62</span>
                    <input
                      className="w-full pl-16 pr-4 py-2.5 bg-white text-on-surface rounded-lg placeholder-on-surface-variant focus:outline-none text-base sm:text-sm shadow-sm"
                      id="reg-phone"
                      inputMode="numeric"
                      name="phone"
                      placeholder="81234567890"
                      required
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, ""))}
                    />
                  </div>
                </div>
                {/* Field 4: Email */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-on-surface mb-1.5" htmlFor="reg-email">
                    Alamat Email Perusahaan <span className="text-red-600">*</span>
                  </label>
                  <div className="relative flex items-center">
                    <Mail className="absolute left-3.5 text-on-surface-variant pointer-events-none w-5 h-5" />
                    <input
                      className="w-full pl-11 pr-4 py-2.5 bg-white text-on-surface rounded-lg placeholder-on-surface-variant focus:outline-none text-base sm:text-sm shadow-sm"
                      id="reg-email"
                      name="email"
                      placeholder="nama@email.com"
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Row: Password & Confirm Password */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                {/* Field 5: Kata Sandi */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-on-surface mb-1" htmlFor="reg-password">
                    Kata Sandi <span className="text-red-600">*</span>
                  </label>
                  <div className="relative flex items-center">
                    <Lock className="absolute left-3.5 text-on-surface-variant pointer-events-none w-5 h-5" />
                    <input
                      className="w-full pl-11 pr-11 py-2.5 bg-white text-on-surface rounded-lg placeholder-on-surface-variant focus:outline-none text-base sm:text-sm shadow-sm"
                      id="reg-password"
                      minLength={8}
                      name="password"
                      placeholder="Min. 8 karakter"
                      required
                      type={passwordVisibility ? "text" : "password"}
                      value={password}
                      onChange={(e) => handlePasswordChange(e.target.value)}
                    />
                    <button
                      aria-label="Tampilkan sandi"
                      className="absolute right-2 w-9 h-9 flex items-center justify-center text-on-surface-variant hover:text-on-surface transition-colors"
                      onClick={() => setPasswordVisibility(!passwordVisibility)}
                      type="button"
                    >
                      {passwordVisibility ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  {/* Password Strength Bar Indicator */}
                  {(() => {
                    const level = STRENGTH_LEVELS[passwordStrength];
                    return (
                      <div className="mt-2 space-y-1">
                        <div className="grid grid-cols-4 gap-1.5 h-1" aria-hidden="true">
                          {[1, 2, 3, 4].map((step) => (
                            <div
                              key={step}
                              className={`rounded-full transition-colors duration-200 ${
                                step <= passwordStrength ? level.barColor : "bg-slate-200"
                              }`}
                            />
                          ))}
                        </div>
                        <div className="flex justify-between items-center text-xs">
                          <span className={`font-medium ${level.textColor}`}>{level.label}</span>
                        </div>
                      </div>
                    );
                  })()}
                  {passwordError && (
                    <p className="mt-1.5 text-xs font-medium text-red-600" role="alert">
                      {passwordError}
                    </p>
                  )}
                </div>
                {/* Field 6: Konfirmasi Kata Sandi */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-on-surface mb-1" htmlFor="reg-password-confirm">
                    Konfirmasi Kata Sandi <span className="text-red-600">*</span>
                  </label>
                  <div className="relative flex items-center">
                    <Lock className="absolute left-3.5 text-on-surface-variant pointer-events-none w-5 h-5" />
                    <input
                      className="w-full pl-11 pr-11 py-2.5 bg-white text-on-surface rounded-lg placeholder-on-surface-variant focus:outline-none text-base sm:text-sm shadow-sm"
                      id="reg-password-confirm"
                      minLength={8}
                      name="password_confirm"
                      placeholder="Ulangi kata sandi"
                      required
                      type={confirmVisibility ? "text" : "password"}
                      value={passwordConfirm}
                      onChange={(e) => handleConfirmChange(e.target.value)}
                    />
                    <button
                      aria-label="Tampilkan sandi"
                      className="absolute right-2 w-9 h-9 flex items-center justify-center text-on-surface-variant hover:text-on-surface transition-colors"
                      onClick={() => setConfirmVisibility(!confirmVisibility)}
                      type="button"
                    >
                      {confirmVisibility ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  <p className="mt-1.5 text-xs text-on-surface-variant">
                    {passwordMatch === "match" ? "Kata sandi cocok." : passwordMatch === "mismatch" ? "Kata sandi belum sama." : "Pastikan kedua kata sandi identik."}
                  </p>
                </div>
              </div>

              {/* Field: Alamat Perusahaan */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-on-surface mb-1" htmlFor="reg-address">
                  Alamat Lengkap Perusahaan <span className="text-red-600">*</span>
                </label>
                <div className="relative flex items-start">
                  <MapPin className="absolute left-3.5 top-3.5 text-on-surface-variant pointer-events-none w-5 h-5" />
                  <textarea
                    className="w-full min-h-16 max-h-28 resize-y overflow-y-auto pl-11 pr-4 py-2.5 bg-white text-on-surface rounded-lg placeholder-on-surface-variant focus:outline-none focus:bg-surface-container-lowest text-sm shadow-sm"
                    id="reg-address"
                    name="address"
                    placeholder="Jl. Contoh No. 1, Kelurahan, Kecamatan, Kota, Provinsi"
                    required
                    maxLength={ADDRESS_MAX_LENGTH}
                    value={address}
                    onChange={(e) => setAddress(e.target.value.replace(/[\r\n]+/g, " ").slice(0, ADDRESS_MAX_LENGTH))}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") e.preventDefault();
                    }}
                  />
                </div>
                <p className="mt-1 flex justify-end text-[11px] text-on-surface-variant">
                  <span>{address.length}/{ADDRESS_MAX_LENGTH} karakter</span>
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-4">
              {/* Field: NPWP (opsional) */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-on-surface mb-1.5" htmlFor="reg-npwp">
                  NPWP <span className="text-xs normal-case tracking-normal text-on-surface-variant">(Opsional)</span>
                </label>
                <div className="relative flex items-center">
                  <Lock className="absolute left-3.5 text-on-surface-variant pointer-events-none w-5 h-5" />
                  <input
                    className="w-full pl-11 pr-4 py-2.5 bg-white text-on-surface rounded-lg placeholder-on-surface-variant focus:outline-none text-base sm:text-sm shadow-sm"
                    id="reg-npwp"
                    name="npwp"
                    placeholder="00.000.000.0-000.000"
                    type="text"
                    value={npwp}
                    onChange={(e) => setNpwp(e.target.value)}
                  />
                </div>
              </div>

              {/* Field 8: Foto KTP (Opsional) */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-on-surface mb-1.5" htmlFor="reg-pic-ktp">
                  Foto KTP Penanggung Jawab <span className="text-xs normal-case tracking-normal text-on-surface-variant">(Opsional)</span>
                </label>
                <label className="flex items-center gap-3 rounded-lg border border-dashed border-slate-300 bg-white px-4 py-2.5 shadow-sm transition-all hover:bg-surface-container-low">
                  <Upload className="w-5 h-5 shrink-0 text-on-surface-variant" aria-hidden="true" />
                  <span className="min-w-0 flex-1 text-sm text-on-surface-variant truncate">{picDocument?.name || "Pilih foto KTP atau PDF"}</span>
                  <span className="px-3 py-1.5 text-xs font-semibold text-white rounded-lg bg-[#132238] shrink-0">Pilih File</span>
                  <input id="reg-pic-ktp" type="file" accept="image/jpeg,image/png,application/pdf" className="sr-only" onChange={(e) => setPicDocument(e.target.files?.[0] ?? null)} />
                </label>
              </div>
              </div>

              <div>
                <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-on-surface-variant">
                  <input
                    className="mt-0.5 h-4 w-4 shrink-0 rounded text-[#132238] focus:ring-[#132238]/30"
                    type="checkbox"
                    checked={agreement}
                    onChange={(e) => setAgreement(e.target.checked)}
                  />
                  <span>
                    Saya menyatakan data perusahaan yang saya masukkan adalah benar dan menyetujui{" "}
                    <Link href="/syarat-ketentuan" className="font-bold text-[#132238] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238] rounded-sm">
                      Syarat & Ketentuan
                    </Link>{" "}
                    dan{" "}
                    <Link href="/kebijakan-privasi" className="font-bold text-[#132238] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238] rounded-sm">
                      Kebijakan Privasi
                    </Link>
                    .
                  </span>
                </label>
              </div>

              {formError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700" role="alert">
                  {formError}
                </div>
              )}

              {/* Primary CTA: Submit Button */}
              <button
                className={`w-full flex items-center justify-center space-x-2 bg-[#132238] hover:bg-[#000b1f] text-white py-2.5 px-5 rounded-lg text-sm font-medium shadow-md hover:shadow-lg active:scale-[0.99] transition-all duration-200 mt-2 group ${isSubmitting ? "opacity-70 cursor-not-allowed" : ""}`}
                id="submit-register-btn"
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <CheckCircle className="w-5 h-5 animate-spin" />
                    <span>Memproses Pendaftaran...</span>
                  </>
                ) : (
                  <>
                    <span>Daftar Mitra</span>
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}
