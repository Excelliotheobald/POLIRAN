"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { ImagePlus, Trash2, ChevronLeft } from "lucide-react";
import { toast } from "sonner";
import {
  normalizeWebsiteUrl,
  type CompanyProfileDraft,
} from "./profile-data";

const SECTOR_OPTIONS = [
  "Teknologi Informasi & Digital",
  "Manufaktur & Produksi",
  "Pabrik & Industri Pengolahan",
  "Logistik & Transportasi",
  "Administrasi & Operasional",
  "Keuangan & Perbankan",
  "Retail & Perdagangan",
  "Kesehatan & Farmasi",
  "Pendidikan & Pelatihan",
  "Konstruksi & Properti",
  "Kreatif & Media",
  "Hospitality & Kuliner",
  "Makanan & Minuman (F&B)",
  "Kafe, Resto & Kedai Kopi",
  "Warung Angkringan",
  "Burjo & Warung Makan",
  "Toko & Retail Kecil",
  "Otomotif & Bengkel",
  "Jasa & Layanan Umum",
  "Keamanan & Kebersihan",
  "Pertanian, Perkebunan & Peternakan",
  "Perikanan & Kelautan",
  "Energi & Sumber Daya",
  "Pertambangan",
  "Lainnya",
];

const LEGAL_ENTITY_OPTIONS = [
  "PT",
  "PT Perorangan",
  "CV",
  "UD",
  "Firma",
  "Koperasi",
  "Yayasan",
  "BUMN / BUMD",
  "Instansi Pemerintah / Lembaga",
  "Organisasi Non-Profit",
  "Perusahaan Perseorangan",
  "UMKM / Usaha Perorangan",
  "Warung / Kedai Kaki Lima",
  "Lainnya",
];

const EMPLOYEE_COUNT_OPTIONS = [
  "1 orang (pemilik sendiri)",
  "2–5 karyawan",
  "1–10 karyawan",
  "11–50 karyawan",
  "51–200 karyawan",
  "201–500 karyawan",
  "501–1.000 karyawan",
  "Lebih dari 1.000 karyawan",
];

const inputClass =
  "h-11 w-full rounded-lg border border-slate-200 bg-white px-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/15 disabled:bg-slate-50 disabled:text-slate-500";

const selectClass = `${inputClass} appearance-none pr-10 bg-[url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")] bg-[right_0.75rem_center] bg-no-repeat`;

const labelClass = "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600";

const textareaClass =
  "w-full resize-y rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/15";

function SectionTitle({ title, description }: { title: string; description: string }) {
  return (
    <div className="mb-6 pb-4 border-b border-slate-100">
      <h3 className="text-base font-bold text-slate-900 tracking-tight">{title}</h3>
      <p className="mt-1 text-sm text-slate-500">{description}</p>
    </div>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1.5 text-sm text-rose-600" role="alert">{message}</p>;
}

function ImageField({
  id,
  label,
  hint,
  value,
  onPick,
  onRemove,
  aspect,
  contain = false,
}: {
  id: string;
  label: string;
  hint: string;
  value: string | null;
  onPick: (event: ChangeEvent<HTMLInputElement>) => void;
  onRemove: () => void;
  aspect: string;
  contain?: boolean;
}) {
  return (
    <div>
      <label className={labelClass} htmlFor={id}>
        {label}
      </label>
      <div
        className={`relative overflow-hidden rounded-lg border border-slate-200 bg-white transition focus-within:ring-2 focus-within:ring-amber-500/15 focus-within:ring-offset-2 ${aspect}`}
      >
        {value ? (
          <>
            <Image
              src={value}
              alt=""
              fill
              unoptimized
              className={contain ? "object-contain p-3" : "object-cover"}
            />
            <div className="absolute inset-x-0 bottom-0 flex justify-between bg-slate-900/80 p-2">
              <label
                htmlFor={id}
                className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded px-3 text-xs font-medium text-white transition hover:bg-white/10"
              >
                <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                Ganti
              </label>
              <button
                type="button"
                onClick={onRemove}
                className="inline-flex min-h-9 items-center gap-1.5 rounded px-3 text-xs font-medium text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Hapus
              </button>
            </div>
          </>
        ) : (
          <label
            htmlFor={id}
            className="flex h-full min-h-[120px] cursor-pointer flex-col items-center justify-center gap-2 px-4 text-center transition hover:bg-slate-50"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
              <ImagePlus className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-sm font-medium text-slate-700">Pilih gambar</span>
            <span className="text-xs text-slate-400">{hint}</span>
          </label>
        )}
        <input
          id={id}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          aria-label={`${label}: pilih gambar`}
          className="sr-only"
          onChange={onPick}
        />
      </div>
    </div>
  );
}

export default function EditProfileSheet({
  initialProfile,
  accountName,
  accountEmail,
  accountPhone,
  onClose,
  onSave,
}: {
  initialProfile: CompanyProfileDraft;
  accountName: string;
  accountEmail: string;
  accountPhone: string;
  onClose: () => void;
  onSave: (profile: CompanyProfileDraft) => boolean | Promise<boolean>;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const [draft, setDraft] = useState<CompanyProfileDraft>(initialProfile);
  const [legalEntityCustom, setLegalEntityCustom] = useState(() =>
    initialProfile.legalEntity && !LEGAL_ENTITY_OPTIONS.includes(initialProfile.legalEntity) ? initialProfile.legalEntity : ""
  );
  const [sectorCustom, setSectorCustom] = useState(() =>
    initialProfile.sector && !SECTOR_OPTIONS.includes(initialProfile.sector) ? initialProfile.sector : ""
  );
  const [formError, setFormError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const focusFrame = window.requestAnimationFrame(() => closeButtonRef.current?.focus());

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab" || !panelRef.current) return;

      const focusable = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.offsetParent !== null);

      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [onClose]);

  const updateField = <Key extends keyof CompanyProfileDraft>(
    key: Key,
    value: CompanyProfileDraft[Key],
  ) => {
    setDraft((current) => ({ ...current, [key]: value }));
    if (fieldErrors[key as string]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key as string];
        return next;
      });
    }
  };

  const readImage = (file: File, maxBytes: number, key: "logoImage" | "coverImage") => {
    if (!file.type.startsWith("image/")) {
      toast.error("Pilih file gambar yang valid.");
      return;
    }

    if (file.size > maxBytes) {
      toast.error(
        key === "logoImage"
          ? "Ukuran logo maksimal 800 KB."
          : "Ukuran cover maksimal 2 MB.",
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      updateField(key, reader.result);
      toast.success(key === "logoImage" ? "Logo siap digunakan." : "Cover siap digunakan.");
    };
    reader.onerror = () => toast.error("Gambar belum bisa dibaca. Coba file lain.");
    reader.readAsDataURL(file);
  };

  const handleLogoPick = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) readImage(file, 800 * 1024, "logoImage");
  };

  const handleCoverPick = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) readImage(file, 2 * 1024 * 1024, "coverImage");
  };

  const markInvalid = (message: string, fieldId: string, fieldKey?: string) => {
    setFormError(message);
    if (fieldKey) {
      setFieldErrors((prev) => ({ ...prev, [fieldKey]: message }));
    }
    window.requestAnimationFrame(() => {
      const field = document.getElementById(fieldId);
      if (!(field instanceof HTMLElement)) return;
      field.scrollIntoView({ block: "center" });
      field.focus();
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");
    setFieldErrors({});

    const displayName = draft.displayName.trim();
    if (!displayName) {
      markInvalid("Nama tampilan perusahaan wajib diisi.", "company-display-name", "displayName");
      return;
    }

    const website = draft.websiteUrl.trim();
    if (website && !normalizeWebsiteUrl(website)) {
      markInvalid("Alamat website belum valid. Contoh: www.perusahaan.co.id", "company-website", "websiteUrl");
      return;
    }

    const foundedYear = draft.foundedYear.trim();
    if (foundedYear) {
      const year = Number(foundedYear);
      const currentYear = new Date().getFullYear();
      if (!Number.isInteger(year) || year < 1900 || year > currentYear) {
        markInvalid(`Tahun berdiri harus di antara 1900 dan ${currentYear}.`, "company-founded-year", "foundedYear");
        return;
      }
    }

    if (draft.companyDescription.trim().length > 1600) {
      markInvalid("Deskripsi perusahaan maksimal 1.600 karakter.", "company-description", "companyDescription");
      return;
    }

    const cultureValues = draft.cultureValues
      .map((value) => value.trim())
      .filter(Boolean)
      .slice(0, 6);

    const saved = await onSave({
      ...draft,
      displayName,
      officialName: draft.officialName.trim(),
      legalEntity: draft.legalEntity.trim() === "Lainnya" ? legalEntityCustom.trim() || "Lainnya" : draft.legalEntity.trim(),
      sector: draft.sector.trim() === "Lainnya" ? sectorCustom.trim() || "Lainnya" : draft.sector.trim(),
      employeeCount: draft.employeeCount.trim(),
      foundedYear,
      city: draft.city.trim(),
      province: draft.province.trim(),
      fullAddress: draft.fullAddress.trim(),
      websiteUrl: website,
      companyDescription: draft.companyDescription.trim(),
      cultureDescription: draft.cultureDescription.trim(),
      cultureValues,
      updatedAt: new Date().toISOString(),
    });

    if (!saved) {
      setFormError("Profil belum bisa disimpan di perangkat ini. Coba hapus gambar yang terlalu besar.");
    }
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] overflow-hidden" role="presentation">
      <button
        type="button"
        aria-label="Tutup panel edit profil"
        className="animate-poliran-fade absolute inset-0 cursor-default bg-slate-900/60 backdrop-blur-sm"
        onClick={onClose}
        tabIndex={-1}
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-profile-title"
        aria-describedby="edit-profile-description"
        className="animate-company-sheet absolute inset-y-0 right-0 flex w-full max-w-2xl flex-col bg-white shadow-[-30px_0_80px_-40px_rgba(4,12,24,0.75)]"
      >
        <header className="flex items-center justify-between gap-4 border-b border-slate-100 bg-white px-5 py-4 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            aria-label="Kembali"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <div className="flex-1 min-w-0">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-amber-600">Profil mitra / Editor</p>
            <h2 id="edit-profile-title" className="mt-0.5 text-xl font-bold tracking-tight text-slate-900">
              Edit Profil Perusahaan
            </h2>
            <p id="edit-profile-description" className="mt-1 max-w-sm text-sm text-slate-500">
              Susun identitas yang akan dikenali pencari kerja saat melihat perusahaan Anda.
            </p>
          </div>
        </header>

        <form id="edit-company-profile-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
          <div className="space-y-8 px-5 py-6 sm:px-6">
            <section>
              <SectionTitle
                title="Identitas Perusahaan"
                description="Nama, sektor, skala, dan tahun berdiri yang ditampilkan di halaman profil."
              />
              <div className="space-y-5">
                <div>
                  <label className={labelClass} htmlFor="company-display-name">
                    Nama Tampilan <span className="text-rose-500 ml-1">*</span>
                  </label>
                  <input
                    id="company-display-name"
                    value={draft.displayName}
                    onChange={(event) => updateField("displayName", event.target.value)}
                    placeholder="Contoh: PT Nusantara Digital Teknologi"
                    maxLength={90}
                    aria-required="true"
                    className={`${inputClass} ${fieldErrors.displayName ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/15" : ""}`}
                    aria-invalid={!!fieldErrors.displayName}
                    aria-describedby={fieldErrors.displayName ? "display-name-error" : undefined}
                  />
                  <FieldError message={fieldErrors.displayName} />
                  <p className="mt-1.5 text-xs text-slate-400">Gunakan nama yang paling dikenal pencari kerja.</p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className={labelClass} htmlFor="company-official-name">
                      Nama Resmi <span className="text-rose-500 ml-1">*</span>
                    </label>
                    <input
                      id="company-official-name"
                      value={draft.officialName}
                      onChange={(event) => updateField("officialName", event.target.value)}
                      placeholder="Sesuai dokumen perusahaan"
                      maxLength={120}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass} htmlFor="company-legal-entity">
                      Bentuk Badan Usaha
                    </label>
                    <select
                      id="company-legal-entity"
                      value={draft.legalEntity === "Lainnya" || legalEntityCustom ? "Lainnya" : draft.legalEntity}
                      onChange={(event) => {
                        const value = event.target.value;
                        if (value === "Lainnya") {
                          setLegalEntityCustom(draft.legalEntity === "Lainnya" ? legalEntityCustom : draft.legalEntity);
                          updateField("legalEntity", "Lainnya");
                        } else {
                          setLegalEntityCustom("");
                          updateField("legalEntity", value);
                        }
                      }}
                      className={selectClass}
                    >
                      <option value="">Pilih bentuk usaha</option>
                      {LEGAL_ENTITY_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                    {(draft.legalEntity === "Lainnya" || legalEntityCustom) && (
                      <input
                        aria-label="Bentuk badan usaha lainnya"
                        value={legalEntityCustom}
                        onChange={(event) => setLegalEntityCustom(event.target.value)}
                        placeholder="Tulis bentuk badan usaha lainnya"
                        maxLength={80}
                        className={`${inputClass} mt-2`}
                      />
                    )}
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className={labelClass} htmlFor="company-sector">
                      Sektor Industri <span className="text-rose-500 ml-1">*</span>
                    </label>
                    <select
                      id="company-sector"
                      value={draft.sector === "Lainnya" || sectorCustom ? "Lainnya" : draft.sector}
                      onChange={(event) => {
                        const value = event.target.value;
                        if (value === "Lainnya") {
                          setSectorCustom(draft.sector === "Lainnya" ? sectorCustom : draft.sector);
                          updateField("sector", "Lainnya");
                        } else {
                          setSectorCustom("");
                          updateField("sector", value);
                        }
                      }}
                      className={selectClass}
                    >
                      <option value="">Pilih sektor</option>
                      {SECTOR_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                    {(draft.sector === "Lainnya" || sectorCustom) && (
                      <input
                        aria-label="Sektor industri lainnya"
                        value={sectorCustom}
                        onChange={(event) => setSectorCustom(event.target.value)}
                        placeholder="Tulis sektor industri lainnya"
                        maxLength={80}
                        className={`${inputClass} mt-2`}
                      />
                    )}
                  </div>
                  <div>
                    <label className={labelClass} htmlFor="company-employee-count">
                      Skala Karyawan
                    </label>
                    <select
                      id="company-employee-count"
                      value={draft.employeeCount}
                      onChange={(event) => updateField("employeeCount", event.target.value)}
                      className={selectClass}
                    >
                      <option value="">Pilih skala</option>
                      {EMPLOYEE_COUNT_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="sm:max-w-[200px]">
                  <label className={labelClass} htmlFor="company-founded-year">
                    Tahun Berdiri
                  </label>
                  <input
                    id="company-founded-year"
                    value={draft.foundedYear}
                    onChange={(event) => updateField("foundedYear", event.target.value.replace(/\D/g, ""))}
                    placeholder="Contoh: 2014"
                    inputMode="numeric"
                    maxLength={4}
                    className={`${inputClass} ${fieldErrors.foundedYear ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/15" : ""}`}
                    aria-invalid={!!fieldErrors.foundedYear}
                    aria-describedby={fieldErrors.foundedYear ? "founded-year-error" : undefined}
                  />
                  <FieldError message={fieldErrors.foundedYear} />
                </div>
              </div>
            </section>

            <section>
              <SectionTitle
                title="Lokasi & Tautan Resmi"
                description="Alamat kantor dan website yang dapat dihubungi pencari kerja."
              />
              <div className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className={labelClass} htmlFor="company-city">
                      Kota / Kabupaten <span className="text-rose-500 ml-1">*</span>
                    </label>
                    <input
                      id="company-city"
                      value={draft.city}
                      onChange={(event) => updateField("city", event.target.value)}
                      placeholder="Contoh: Semarang"
                      maxLength={60}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass} htmlFor="company-province">
                      Provinsi <span className="text-rose-500 ml-1">*</span>
                    </label>
                    <input
                      id="company-province"
                      value={draft.province}
                      onChange={(event) => updateField("province", event.target.value)}
                      placeholder="Contoh: Jawa Tengah"
                      maxLength={60}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass} htmlFor="company-address">
                    Alamat Lengkap <span className="text-rose-500 ml-1">*</span>
                  </label>
                  <textarea
                    id="company-address"
                    value={draft.fullAddress}
                    onChange={(event) => updateField("fullAddress", event.target.value)}
                    rows={2}
                    maxLength={300}
                    placeholder="Nama jalan, nomor, kelurahan, kecamatan"
                    className={textareaClass}
                  />
                </div>

                <div>
                  <label className={labelClass} htmlFor="company-website">
                    Website Resmi <span className="ml-1.5 font-normal normal-case tracking-normal text-slate-400">(Opsional)</span>
                  </label>
                  <input
                    id="company-website"
                    value={draft.websiteUrl}
                    onChange={(event) => updateField("websiteUrl", event.target.value)}
                    placeholder="www.perusahaan.co.id"
                    maxLength={160}
                    inputMode="url"
                    className={`${inputClass} ${fieldErrors.websiteUrl ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/15" : ""}`}
                    aria-invalid={!!fieldErrors.websiteUrl}
                    aria-describedby={fieldErrors.websiteUrl ? "website-error" : undefined}
                  />
                  <FieldError message={fieldErrors.websiteUrl} />
                  <p className="mt-1.5 text-xs text-slate-400">Tautan akan ditampilkan pada bagian kontak resmi.</p>
                </div>
              </div>
            </section>

            <section>
              <SectionTitle
                title="Cerita & Budaya Kerja"
                description="Opsional: ceritakan arah perusahaan dan suasana kerja yang Anda bangun."
              />
              <div className="space-y-5">
                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-3">
                    <label className={labelClass} htmlFor="company-description">
                      Tentang Perusahaan <span className="ml-1.5 font-normal normal-case tracking-normal text-slate-400">(Opsional)</span>
                    </label>
                    <span className="text-xs tabular-nums text-slate-400">
                      {draft.companyDescription.length}/1.600
                    </span>
                  </div>
                  <textarea
                    id="company-description"
                    value={draft.companyDescription}
                    onChange={(event) => updateField("companyDescription", event.target.value)}
                    rows={5}
                    maxLength={1600}
                    placeholder="Apa yang perusahaan Anda bangun, siapa yang dilayani, dan keahlian apa yang tumbuh di dalamnya?"
                    className={`${textareaClass} ${fieldErrors.companyDescription ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/15" : ""}`}
                    aria-invalid={!!fieldErrors.companyDescription}
                    aria-describedby={fieldErrors.companyDescription ? "description-error" : undefined}
                  />
                  <FieldError message={fieldErrors.companyDescription} />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-3">
                    <label className={labelClass} htmlFor="company-culture">
                      Budaya Kerja <span className="ml-1.5 font-normal normal-case tracking-normal text-slate-400">(Opsional)</span>
                    </label>
                    <span className="text-xs tabular-nums text-slate-400">
                      {draft.cultureDescription.length}/800
                    </span>
                  </div>
                  <textarea
                    id="company-culture"
                    value={draft.cultureDescription}
                    onChange={(event) => updateField("cultureDescription", event.target.value)}
                    rows={3}
                    maxLength={800}
                    placeholder="Contoh: ruang belajar terbuka, kolaborasi lintas tim, dan umpan balik yang rutin."
                    className={textareaClass}
                  />
                </div>

                <div>
                  <label className={labelClass} htmlFor="company-culture-values">
                    Nilai Kerja <span className="ml-1.5 font-normal normal-case tracking-normal text-slate-400">(Opsional)</span>
                  </label>
                  <input
                    id="company-culture-values"
                    value={draft.cultureValues.join(", ")}
                    onChange={(event) =>
                      updateField(
                        "cultureValues",
                        event.target.value
                          .split(",")
                          .map((value) => value.trim())
                          .slice(0, 6),
                      )
                    }
                    placeholder="Kolaboratif, terbuka, berorientasi dampak"
                    className={inputClass}
                  />
                  <p className="mt-1.5 text-xs text-slate-400">Pisahkan dengan koma, maksimal 6 nilai.</p>
                </div>
              </div>
            </section>

            <section>
              <SectionTitle
                title="Visual Merek"
                description="Opsional: logo dan cover untuk memenuhi identitas visual halaman profil."
              />
              <div className="grid gap-5 sm:grid-cols-2">
                <ImageField
                  id="company-logo"
                  label="Logo Perusahaan (Opsional)"
                  hint="JPG, PNG, atau WebP. Maks. 800 KB."
                  value={draft.logoImage}
                  onPick={handleLogoPick}
                  onRemove={() => updateField("logoImage", null)}
                  aspect="aspect-square"
                  contain
                />
                <ImageField
                  id="company-cover"
                  label="Foto Cover / Kantor (Opsional)"
                  hint="JPG, PNG, atau WebP. Maks. 2 MB."
                  value={draft.coverImage}
                  onPick={handleCoverPick}
                  onRemove={() => updateField("coverImage", null)}
                  aspect="aspect-[4/3]"
                />
              </div>
            </section>

            <section className="rounded-lg border border-slate-100 bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">Kontak Akun</p>
              <p className="mt-2 text-sm text-slate-500">
                Email dan telepon mengikuti data akun mitra. Hubungi admin POLIRAN jika data akun perlu diubah.
              </p>
              <dl className="mt-3 space-y-1.5 text-sm">
                <div className="flex gap-3">
                  <dt className="w-20 shrink-0 text-slate-400">Nama akun</dt>
                  <dd className="min-w-0 truncate font-medium text-slate-700">{accountName}</dd>
                </div>
                <div className="flex gap-3">
                  <dt className="w-20 shrink-0 text-slate-400">Email</dt>
                  <dd className="min-w-0 truncate font-medium text-slate-700">{accountEmail}</dd>
                </div>
                <div className="flex gap-3">
                  <dt className="w-20 shrink-0 text-slate-400">Telepon</dt>
                  <dd className="min-w-0 truncate font-medium text-slate-700">{accountPhone}</dd>
                </div>
              </dl>
            </section>
          </div>
        </form>

        <footer className="border-t border-slate-100 bg-white px-5 py-4 sm:px-6">
          {formError ? (
            <p
              role="alert"
              className="mb-3 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700"
            >
              {formError}
            </p>
          ) : null}
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300"
            >
              Batal
            </button>
            <button
              type="submit"
              form="edit-company-profile-form"
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-amber-500 px-6 text-sm font-bold text-slate-900 transition hover:bg-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2"
            >
              Simpan Perubahan
            </button>
          </div>
          <p className="mt-3 text-center text-xs text-slate-400 sm:text-right">
            Draf profil disimpan di perangkat ini dan langsung diterapkan ke halaman.
          </p>
        </footer>
      </div>
    </div>,
    document.body,
  );
}
