"use client";

import { useState, FormEvent, useCallback, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
  Phone,
} from "lucide-react";
import { toast } from "sonner";
import PoliranStrip from "@/components/PoliranStrip";
import HelpPopup from "@/components/HelpPopup";

const SLIDES = [
  {
    id: "pic",
    title: "Identitas PIC",
    subtitle: "Data penanggung jawab perusahaan.",
  },
  {
    id: "company",
    title: "Identitas Perusahaan",
    subtitle: "Nama, lokasi, jumlah karyawan, dan kredensial akun.",
  },
  {
    id: "npwp",
    title: "NPWP & Ajukan",
    subtitle: "NPWP (opsional) dan tinjauan sebelum dikirim.",
  },
] as const;

export default function RegisterCompanyPage() {
  const router = useRouter();
  const slideRef = useRef<HTMLDivElement>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  /* Form state (all slides) */
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [employeeCount, setEmployeeCount] = useState("");
  const [npwp, setNpwp] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const isLast = stepIndex === SLIDES.length - 1;

  /* Animate slide entry when index changes */
  useEffect(() => {
    slideRef.current?.classList.remove("slide-enter");
    void slideRef.current?.offsetWidth; // force reflow
    slideRef.current?.classList.add("slide-enter");
  }, [stepIndex]);

  const handleSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      setFormError(null);

      if (!fullName || !email || !phone || !companyName || !city || !address || !employeeCount || !password || !passwordConfirm) {
        setFormError("Semua field wajib diisi, kecuali NPWP.");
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
            city: city.trim(),
            employeeCount: parseInt(employeeCount, 10),
            password,
            passwordConfirm,
            npwp: npwp.trim() || null,
          }),
        });

        const data = await res.json();

        if (!res.ok) {
          setIsSubmitting(false);
          setFormError(data.error || "Gagal mendaftar. Silakan coba lagi.");
          return;
        }

        toast.success("Pendaftaran berhasil. Akun perusahaan telah dibuat.");
        router.push("/login/perusahaan");
      } catch {
        setIsSubmitting(false);
        setFormError("Terjadi kesalahan jaringan. Silakan coba lagi.");
      }
    },
    [fullName, email, phone, companyName, city, address, employeeCount, password, passwordConfirm, npwp, router],
  );

  const goNext = () => {
    if (isLast) return;
    setStepIndex((i) => i + 1);
  };

  const goPrev = () => {
    if (stepIndex === 0) return;
    setStepIndex((i) => i - 1);
  };

  return (
    <main className={`min-h-screen flex flex-col bg-[#F7F8FA] relative overflow-x-hidden`}>
      <PoliranStrip />

      {/* Back button pinned to top-left below strip */}
      <div className="w-full px-3 pt-2 pb-0">
        <Link
          className="inline-flex items-center gap-1.5 mt-1 text-xs text-[#102B50] hover:text-white hover:bg-[#102B50] border border-[#102B50]/30 hover:border-[#102B50] pr-2 pl-1 py-1.5 rounded-lg transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#102B50]/20"
          href="/register"
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          <span>Kembali</span>
        </Link>
      </div>

      <div className="flex-1 px-3 sm:px-6 lg:px-8 py-6 sm:py-10 w-full">
        <div className="mx-auto max-w-6xl">
          {/* Desktop: indikator langkah kiri, form kanan */}
          <section className="hidden lg:flex lg:items-start lg:gap-12">
            {/* Kiri: indikator langkah */}
            <div className="flex-1 flex flex-col items-start pt-2">
              <StepIndicator steps={SLIDES} currentStep={stepIndex} />
            </div>

            {/* Kanan: form */}
            <div className="flex-1 w-full">
              <CompanyRegisterForm
                stepIndex={stepIndex}
                goNext={goNext}
                goPrev={goPrev}
                isLast={isLast}
                isSubmitting={isSubmitting}
                formError={formError}
                fullName={fullName}
                setFullName={setFullName}
                email={email}
                setEmail={setEmail}
                phone={phone}
                setPhone={setPhone}
                password={password}
                setPassword={setPassword}
                passwordConfirm={passwordConfirm}
                setPasswordConfirm={setPasswordConfirm}
                companyName={companyName}
                setCompanyName={setCompanyName}
                city={city}
                setCity={setCity}
                address={address}
                setAddress={setAddress}
                employeeCount={employeeCount}
                setEmployeeCount={setEmployeeCount}
                npwp={npwp}
                setNpwp={setNpwp}
                showPassword={showPassword}
                setShowPassword={setShowPassword}
                showConfirm={showConfirm}
                setShowConfirm={setShowConfirm}
                onSubmit={handleSubmit}
                slideRef={slideRef}
              />
            </div>
          </section>

          {/* Mobile: single column */}
          <section className="lg:hidden">
            <CompanyRegisterForm
              stepIndex={stepIndex}
              goNext={goNext}
              goPrev={goPrev}
              isLast={isLast}
              isSubmitting={isSubmitting}
              formError={formError}
              fullName={fullName}
              setFullName={setFullName}
              email={email}
              setEmail={setEmail}
              phone={phone}
              setPhone={setPhone}
              password={password}
              setPassword={setPassword}
              passwordConfirm={passwordConfirm}
              setPasswordConfirm={setPasswordConfirm}
              companyName={companyName}
              setCompanyName={setCompanyName}
              city={city}
              setCity={setCity}
              address={address}
              setAddress={setAddress}
              employeeCount={employeeCount}
              setEmployeeCount={setEmployeeCount}
              npwp={npwp}
              setNpwp={setNpwp}
              showPassword={showPassword}
              setShowPassword={setShowPassword}
              showConfirm={showConfirm}
              setShowConfirm={setShowConfirm}
              onSubmit={handleSubmit}
              slideRef={slideRef}
            />
          </section>
        </div>
      </div>

      <footer className="border-t border-[#E2E8F0] bg-white px-3 py-4 sm:px-6 sm:py-6">
        <div className="mx-auto max-w-6xl flex flex-col items-center justify-between gap-3 sm:flex-row sm:text-left sm:items-baseline">
          <p className="text-xs text-[#64748B]">
            Pendaftaran mitra tidak dipungut biaya.
          </p>
          <div className="flex items-center gap-2 text-xs text-[#102B50] font-semibold transition hover:text-[#c16a1e]">
            <Phone className="w-3.5 h-3.5" aria-hidden="true" />
            <a href="tel:110">Call Center Polri 110</a>
          </div>
          <Link
            href="/login/perusahaan"
            className="text-xs font-bold text-[#102B50] transition hover:text-[#c16a1e]"
          >
            Sudah memiliki akun? Masuk
            <ArrowRight className="w-3 h-3 ml-0.5" />
          </Link>
        </div>
      </footer>

      <HelpPopup />
    </main>
  );
}

/* --------------------------------- Form Component ----------------------------------- */

function CompanyRegisterForm({
  stepIndex,
  goNext,
  goPrev,
  isLast,
  isSubmitting,
  formError,
  fullName,
  setFullName,
  email,
  setEmail,
  phone,
  setPhone,
  password,
  setPassword,
  passwordConfirm,
  setPasswordConfirm,
  companyName,
  setCompanyName,
  city,
  setCity,
  address,
  setAddress,
  npwp,
  setNpwp,
  showPassword,
  setShowPassword,
  showConfirm,
  setShowConfirm,
  employeeCount,
  setEmployeeCount,
  onSubmit,
  slideRef,
}: {
  stepIndex: number;
  goNext: () => void;
  goPrev: () => void;
  isLast: boolean;
  isSubmitting: boolean;
  formError: string | null;
  fullName: string;
  setFullName: (v: string) => void;
  email: string;
  setEmail: (v: string) => void;
  phone: string;
  setPhone: (v: string) => void;
  password: string;
  setPassword: (v: string) => void;
  passwordConfirm: string;
  setPasswordConfirm: (v: string) => void;
  companyName: string;
  setCompanyName: (v: string) => void;
  city: string;
  setCity: (v: string) => void;
  address: string;
  setAddress: (v: string) => void;
  employeeCount: string;
  setEmployeeCount: (v: string) => void;
  npwp: string;
  setNpwp: (v: string) => void;
  showPassword: boolean;
  setShowPassword: (v: boolean) => void;
  showConfirm: boolean;
  setShowConfirm: (v: boolean) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  slideRef: React.RefObject<HTMLDivElement | null>;
}) {
  const current = SLIDES[stepIndex];

  return (
    <form
      onSubmit={onSubmit}
      className="relative flex flex-col min-h-0"
      style={{ transition: "opacity 0.35s ease, transform 0.35s ease" }}
    >
      {/* Slide navigation header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8">
        <div className="flex flex-col gap-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
            {current.title}
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#172033] leading-tight">
            {current.subtitle}
          </h2>
        </div>

        {/* Step indicator (top-right on mobile) */}
        <div className="lg:hidden">
          <MobileStepIndicator steps={SLIDES} currentStep={stepIndex} />
        </div>
      </div>

      {formError && (
        <div
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          role="alert"
        >
          {formError}
        </div>
      )}

      {/* Slide content */}
      <div className="relative min-h-[420px] lg:min-h-[520px]" ref={slideRef}>
        {stepIndex === 0 && (
          <PicSlide
            fullName={fullName}
            setFullName={setFullName}
            email={email}
            setEmail={setEmail}
          />
        )}
        {stepIndex === 1 && (
          <CompanyCredentialsSlide
            phone={phone}
            setPhone={setPhone}
            password={password}
            setPassword={setPassword}
            passwordConfirm={passwordConfirm}
            setPasswordConfirm={setPasswordConfirm}
            showPassword={showPassword}
            setShowPassword={setShowPassword}
            showConfirm={showConfirm}
            setShowConfirm={setShowConfirm}
            companyName={companyName}
            setCompanyName={setCompanyName}
            city={city}
            setCity={setCity}
            address={address}
            setAddress={setAddress}
            employeeCount={employeeCount}
            setEmployeeCount={setEmployeeCount}
          />
        )}
        {stepIndex === 2 && (
          <NpwpSlide
            npwp={npwp}
            setNpwp={setNpwp}
          />
        )}
      </div>

      {/* Navigation buttons */}
      <div className="mt-10 flex flex-col-reverse gap-3 sm:flex-row sm:items-end sm:justify-between">
        {stepIndex > 0 ? (
          <button
            type="button"
            onClick={goPrev}
            className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-5 py-3 text-sm font-medium text-[#172033] transition hover:bg-[#F1F5F9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#102B50]/20 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" /> Kembali
          </button>
        ) : null}
        {isLast ? (
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#102B50] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#183B63] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#102B50]/20 active:scale-[0.99] disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:shadow-none"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <CheckCircle2 className="w-4 h-4 animate-spin" /> Memproses...
              </>
            ) : (
              <>
                Daftar sebagai Perusahaan<ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        ) : (
          <button
            type="button"
            onClick={goNext}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#102B50] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#183B63] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#102B50]/20 active:scale-[0.99]"
          >
            Lanjut<ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <p className="mt-6 text-center text-xs text-[#64748B] lg:text-left">
        Sudah memiliki akun?{" "}
        <Link
          href="/login/perusahaan"
          className="font-bold text-[#102B50] hover:text-[#c16a1e] transition-colors ml-1"
        >
          Masuk di sini
        </Link>
      </p>
    </form>
  );
}

/* --------------------------------- Slides ----------------------------------- */

function PicSlide({
  fullName,
  setFullName,
  email,
  setEmail,
}: {
  fullName: string;
  setFullName: (v: string) => void;
  email: string;
  setEmail: (v: string) => void;
}) {
  return (
    <div className="space-y-6 lg:space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
        <FieldGroup label="Nama Lengkap PIC" hint="Sesuai identitas resmi" required>
          <Input
            id="full-name"
            name="fullName"
            type="text"
            autoComplete="name"
            placeholder="Contoh: Budi Santoso"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            leftIcon={<UserIcon className="w-4 h-4 text-[#64748B]" />}
          />
        </FieldGroup>

        <FieldGroup label="Email Aktif" hint="Digunakan untuk login" required>
          <Input
            id="email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="nama@perusahaan.co.id"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            leftIcon={<MailIcon className="w-4 h-4 text-[#64748B]" />}
          />
        </FieldGroup>
      </div>
    </div>
  );
}

function CompanyCredentialsSlide({
  phone,
  setPhone,
  password,
  setPassword,
  passwordConfirm,
  setPasswordConfirm,
  showPassword,
  setShowPassword,
  showConfirm,
  setShowConfirm,
  companyName,
  setCompanyName,
  city,
  setCity,
  address,
  setAddress,
  employeeCount,
  setEmployeeCount,
}: {
  phone: string;
  setPhone: (v: string) => void;
  password: string;
  setPassword: (v: string) => void;
  passwordConfirm: string;
  setPasswordConfirm: (v: string) => void;
  showPassword: boolean;
  setShowPassword: (v: boolean) => void;
  showConfirm: boolean;
  setShowConfirm: (v: boolean) => void;
  companyName: string;
  setCompanyName: (v: string) => void;
  city: string;
  setCity: (v: string) => void;
  address: string;
  setAddress: (v: string) => void;
  employeeCount: string;
  setEmployeeCount: (v: string) => void;
}) {
  return (
    <div className="space-y-6 lg:space-y-8">
      {/* Company Identity */}
      <FieldGroup label="Nama Perusahaan" hint="Nama resmi badan usaha" required>
        <Input
          id="company-name"
          name="companyName"
          type="text"
          autoComplete="organization"
          placeholder="Contoh: PT Nusantara Perkasa"
          value={companyName}
          onChange={(e) => setCompanyName(e.target.value)}
          leftIcon={<BuildingIcon className="w-4 h-4 text-[#64748B]" />}
        />
      </FieldGroup>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
        <FieldGroup label="Kota / Kabupaten" hint="Lokasi operasional perusahaan" required>
          <Input
            id="city"
            name="city"
            type="text"
            autoComplete="address-level2"
            placeholder="Contoh: Jakarta Selatan"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            leftIcon={<MapPinIcon className="w-4 h-4 text-[#64748B]" />}
          />
        </FieldGroup>

        <FieldGroup label="Jumlah Karyawan" hint="Total karyawan perusahaan" required>
          <Input
            id="employee-count"
            name="employeeCount"
            type="number"
            inputMode="numeric"
            autoComplete="off"
            placeholder="Contoh: 50"
            value={employeeCount}
            onChange={(e) => setEmployeeCount(e.target.value.replace(/[^0-9]/g, ""))}
            leftIcon={<UsersIcon className="w-4 h-4 text-[#64748B]" />}
          />
        </FieldGroup>
      </div>

      <FieldGroup label="Alamat Lengkap" hint="Jalan, RT/RW, kelurahan" required>
        <Input
          id="address"
          name="address"
          type="text"
          autoComplete="street-address"
          placeholder="Contoh: Jl. Sudirman No. 12"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          leftIcon={<MapPinIcon className="w-4 h-4 text-[#64748B]" />}
        />
      </FieldGroup>

      {/* Credentials */}
      <div className="pt-4 border-t border-[#E2E8F0]">
        <h3 className="text-sm font-semibold text-[#172033] mb-4">Kredensial Akun</h3>
        <FieldGroup label="Nomor Telepon Aktif" hint="Untuk verifikasi dan notifikasi" required>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 z-10 text-xs text-[#64748B] bg-white px-1.5">+62</span>
            <Input
              id="phone"
              name="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              placeholder="81234567890"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, ""))}
              pl-14
              leftIcon={<PhoneIcon className="w-4 h-4 text-[#64748B]" />}
            />
          </div>
        </FieldGroup>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          <FieldGroup label="Kata Sandi" hint="Minimal 8 karakter" required>
            <PasswordInput
              id="password"
              name="password"
              placeholder="Min. 8 karakter"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              show={showPassword}
              toggleShow={(v) => setShowPassword(!!v)}
            />
          </FieldGroup>

          <FieldGroup label="Konfirmasi Kata Sandi" hint="Ulangi kata sandi" required>
            <PasswordInput
              id="password-confirm"
              name="passwordConfirm"
              placeholder="Ulangi kata sandi"
              value={passwordConfirm}
              onChange={(e) => setPasswordConfirm(e.target.value)}
              show={showConfirm}
              toggleShow={(v) => setShowConfirm(!!v)}
            />
          </FieldGroup>
        </div>
      </div>
    </div>
  );
}

function NpwpSlide({
  npwp,
  setNpwp,
}: {
  npwp: string;
  setNpwp: (v: string) => void;
}) {
  return (
    <div className="space-y-6 lg:space-y-8">
      <FieldGroup label="NPWP Perusahaan" hint="Opsional" required={false}>
        <Input
          id="npwp"
          name="npwp"
          type="text"
          placeholder="Contoh: 01.234.567.8-012.000"
          value={npwp}
          onChange={(e) => setNpwp(e.target.value)}
          leftIcon={<FileIcon className="w-4 h-4 text-[#64748B]" />}
        />
        <p className="mt-1 text-[11px] text-[#64748B]">
          Lengkapi jika tersedia untuk mendukung kelengkapan informasi perusahaan.
        </p>
      </FieldGroup>
    </div>
  );
}

/* --------------------------------- Sub-components ----------------------------------- */

function StepIndicator({
  steps,
  currentStep,
}: {
  steps: readonly { id: string; title: string; subtitle: string }[];
  currentStep: number;
}) {
  return (
    <div className="flex flex-col items-start gap-8">
      <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">Langkah</span>
      <div className="relative flex flex-col gap-8">
        {/* Connecting line */}
        <div className="absolute left-[28px] top-[28px] bottom-[28px] w-0.5 bg-[#E2E8F0]" aria-hidden="true" />
        {steps.map((step, index) => {
          const isActive = index === currentStep;
          const isCompleted = index < currentStep;

          return (
            <div key={step.id} className="relative flex items-start gap-5">
              <div className="relative flex-shrink-0">
                {/* Circle indicator */}
                <div
                  className={`
                    flex items-center justify-center w-14 h-14 rounded-full border-2 transition-all duration-300 ease-out
                    ${isActive
                      ? "bg-[#102B50] border-[#102B50] text-white shadow-[0_0_0_4px_rgba(16,43,80,0.15)]"
                      : isCompleted
                      ? "bg-[#F28C28] border-[#F28C28] text-white"
                      : "bg-white border-[#E2E8F0] text-[#94A3B8] hover:border-[#102B50]/50 hover:text-[#102B50]"
                    }
                  `}
                >
                  {isCompleted ? (
                    <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <span className="text-xl font-bold">{index + 1}</span>
                  )}
                </div>
                {/* Pulse ring for active step */}
                {isActive && (
                  <div className="absolute inset-0 rounded-full border-2 border-[#102B50] animate-pulse-ring" aria-hidden="true" />
                )}
              </div>
              <div className="flex-1 min-w-0 pt-1">
                <p className={`
                  text-base font-semibold leading-snug transition-colors duration-200
                  ${isActive
                    ? "text-[#102B50]"
                    : isCompleted
                    ? "text-[#172033]"
                    : "text-[#64748B]"
                  }
                `}>
                  {step.title}
                </p>
                <p className={`
                  text-sm leading-relaxed mt-0.5 transition-colors duration-200
                  ${isActive || isCompleted ? "text-[#64748B]" : "text-[#94A3B8]"}
                `}>
                  {step.subtitle}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MobileStepIndicator({
  steps,
  currentStep,
}: {
  steps: readonly { id: string; title: string; subtitle: string }[];
  currentStep: number;
}) {
  return (
    <div className="overflow-x-auto pb-2 -mx-3 px-3">
      <div className="flex items-center gap-2 min-w-max">
        {steps.map((step, index) => {
          const isActive = index === currentStep;
          const isCompleted = index < currentStep;
          const isLast = index === steps.length - 1;

          return (
            <div key={step.id} className="flex items-center gap-2">
              <div className="relative flex-shrink-0">
                <div
                  className={`
                    flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all duration-300 ease-out
                    ${isActive
                      ? "bg-[#102B50] border-[#102B50] text-white shadow-[0_0_0_3px_rgba(16,43,80,0.15)]"
                      : isCompleted
                      ? "bg-[#F28C28] border-[#F28C28] text-white"
                      : "bg-white border-[#E2E8F0] text-[#94A3B8]"
                    }
                  `}
                >
                  {isCompleted ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <span className="text-base font-bold">{index + 1}</span>
                  )}
                </div>
                {isActive && (
                  <div className="absolute inset-0 rounded-full border-2 border-[#102B50] animate-pulse-ring" aria-hidden="true" />
                )}
              </div>
              {!isLast && (
                <div
                  className={`
                    hidden sm:block w-12 h-0.5 transition-colors duration-300
                    ${isCompleted ? "bg-[#F28C28]" : "bg-[#E2E8F0]"}
                  `}
                  aria-hidden="true"
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function FieldGroup({
  label,
  hint,
  required,
  children,
}: {
  label: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="flex items-baseline gap-1 text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[#172033] mb-0.5" htmlFor={label.toLowerCase().replace(/\s+/g, "-")}>
        {label}
        {required && <span className="text-[#c16a1e]">*</span>}
      </label>
      {hint && (
        <p className="text-[11px] text-[#64748B]">{hint}</p>
      )}
      <div className="relative">{children}</div>
    </div>
  );
}

function Input({
  id,
  name,
  type,
  inputMode,
  autoComplete,
  placeholder,
  value,
  onChange,
  leftIcon,
  plExtra = "pl-10",
  disabled,
}: {
  id: string;
  name: string;
  type: string;
  inputMode?: React.InputHTMLAttributes<HTMLInputElement>["inputMode"];
  autoComplete?: string;
  placeholder: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  leftIcon?: React.ReactNode;
  plExtra?: string;
  disabled?: boolean;
}) {
  return (
    <div className="relative">
      {leftIcon && (
        <div className="absolute left-3 top-1/2 -translate-y-1/2 z-10 text-[#64748B]">
          {leftIcon}
        </div>
      )}
      <input
        id={id}
        name={name}
        type={type}
        inputMode={inputMode}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        disabled={disabled}
        className={`w-full h-11 rounded-xl border border-[#E2E8F0] bg-white text-[#172033] placeholder-[#94A3B8] text-sm ${plExtra} pr-3 py-3 outline-none transition-all focus:border-[#102B50] focus:ring-1 focus:ring-[#102B50] focus:bg-white disabled:bg-[#F1F5F9] disabled:text-[#64748B] disabled:cursor-not-allowed`}
      />
    </div>
  );
}

function PasswordInput({
  id,
  name,
  placeholder,
  value,
  onChange,
  show,
  toggleShow,
}: {
  id: string;
  name: string;
  placeholder: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  show: boolean;
  toggleShow: (show: boolean) => void;
}) {
  return (
    <div className="relative">
      <input
        id={id}
        name={name}
        type={show ? "text" : "password"}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        autoComplete="new-password"
        className="w-full h-11 rounded-xl border border-[#E2E8F0] bg-white text-[#172033] placeholder-[#94A3B8] pl-10 pr-10 py-3 text-sm outline-none transition-all focus:border-[#102B50] focus:ring-1 focus:ring-[#102B50] focus:bg-white"
      />
      <button
        aria-label={show ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
        onClick={() => toggleShow(!show)}
        type="button"
        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#64748B] hover:text-[#102B50] transition-colors"
      >
        {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
  );
}

/* Custom icons */
function UserIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
      />
    </svg>
  );
}

function MailIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
      />
    </svg>
  );
}

function PhoneIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M3 5a2 2 0 012-2h3.28a1 1 0 011.178.094l1.624 2.165a1 1 0 001.178.094l2.31.307a1 1 0 011.178.094l1.624 2.165a1 1 0 001.178.094l2.31.307a1 1 0 011.178.094L20.5 13a2 2 0 01-2 2v1a2 2 0 01-2 2h-2.5a2 2 0 01-2-2v-1a2 2 0 00-2-2h-2.5a2 2 0 00-2-2v-1a2 2 0 012-2h1.5a2 2 0 012 2v1a2 2 0 002 2h2.5a2 2 0 012 2v1a2 2 0 01-2 2h-2.5a2 2 0 01-2-2v-1a2 2 0 00-2-2h-2.5a2 2 0 00-2-2v-1a2 2 0 012-2h2.5a2 2 0 012 2z"
      />
    </svg>
  );
}

function BuildingIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 012-2h6a2 2 0 012 2v3a2 2 0 01-2 2H5a2 2 0 01-2-2V3a2 2 0 012-2h6a2 2 0 012 2v3a2 2 0 002 2h5a2 2 0 012 2v3a2 2 0 01-2 2H5a2 2 0 01-2-2V3a2 2 0 002-2h6a2 2 0 002-2H3a2 2 0 00-2 2v14a2 2 0 002 2z"
      />
    </svg>
  );
}

function MapPinIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.828 0l-4.244-4.243a8 8 0 1111.314 0z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
      />
    </svg>
  );
}

function FileIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
      />
    </svg>
  );
}

function UsersIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
      />
    </svg>
  );
}
