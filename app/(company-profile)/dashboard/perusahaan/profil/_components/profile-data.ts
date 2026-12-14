export interface CompanyProfileDraft {
  displayName: string;
  officialName: string;
  legalEntity: string;
  sector: string;
  employeeCount: string;
  foundedYear: string;
  city: string;
  province: string;
  fullAddress: string;
  websiteUrl: string;
  companyDescription: string;
  cultureDescription: string;
  cultureValues: string[];
  logoImage: string | null;
  coverImage: string | null;
  updatedAt: string | null;
}

export interface CompletenessItem {
  label: string;
  hint: string;
  done: boolean;
  required?: boolean;
}

export const EMPTY_COMPANY_PROFILE: CompanyProfileDraft = {
  displayName: "",
  officialName: "",
  legalEntity: "",
  sector: "",
  employeeCount: "",
  foundedYear: "",
  city: "",
  province: "",
  fullAddress: "",
  websiteUrl: "",
  companyDescription: "",
  cultureDescription: "",
  cultureValues: [],
  logoImage: null,
  coverImage: null,
  updatedAt: null,
};

export function normalizeCompanyProfile(value: Partial<CompanyProfileDraft> | null | undefined): CompanyProfileDraft {
  return {
    ...EMPTY_COMPANY_PROFILE,
    ...value,
    legalEntity: value?.legalEntity ?? "",
    displayName: value?.displayName ?? "",
    officialName: value?.officialName ?? "",
    fullAddress: value?.fullAddress ?? "",
    sector: value?.sector ?? "",
    city: value?.city ?? "",
    province: value?.province ?? "",
    companyDescription: value?.companyDescription ?? "",
    employeeCount: value?.employeeCount ?? "",
    foundedYear: value?.foundedYear ?? "",
    websiteUrl: value?.websiteUrl ?? "",
    cultureDescription: value?.cultureDescription ?? "",
    cultureValues: value?.cultureValues ?? [],
    logoImage: value?.logoImage ?? null,
    coverImage: value?.coverImage ?? null,
    updatedAt: value?.updatedAt ?? null,
  };
}

const STORAGE_PREFIX = "poliran-company-profile-";

function storageKey(userId: string) {
  return `${STORAGE_PREFIX}${userId}`;
}

function readString(data: Record<string, unknown>, key: string) {
  const value = data[key];
  return typeof value === "string" ? value : "";
}

function readImage(data: Record<string, unknown>, key: string) {
  const value = data[key];
  return typeof value === "string" && value.startsWith("data:image/") ? value : null;
}

export function readCompanyProfile(userId: string): CompanyProfileDraft {
  if (typeof window === "undefined") return EMPTY_COMPANY_PROFILE;

  try {
    const raw = window.localStorage.getItem(storageKey(userId));
    if (!raw) return EMPTY_COMPANY_PROFILE;

    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const cultureValues = Array.isArray(parsed.cultureValues)
      ? parsed.cultureValues
          .filter((value): value is string => typeof value === "string")
          .map((value) => value.trim())
          .filter(Boolean)
          .slice(0, 6)
      : [];

    return {
      displayName: readString(parsed, "displayName"),
      officialName: readString(parsed, "officialName"),
      legalEntity: readString(parsed, "legalEntity"),
      sector: readString(parsed, "sector"),
      employeeCount: readString(parsed, "employeeCount"),
      foundedYear: readString(parsed, "foundedYear"),
      city: readString(parsed, "city"),
      province: readString(parsed, "province"),
      fullAddress: readString(parsed, "fullAddress"),
      websiteUrl: readString(parsed, "websiteUrl"),
      companyDescription: readString(parsed, "companyDescription"),
      cultureDescription: readString(parsed, "cultureDescription"),
      cultureValues,
      logoImage: readImage(parsed, "logoImage"),
      coverImage: readImage(parsed, "coverImage"),
      updatedAt: readString(parsed, "updatedAt") || null,
    };
  } catch {
    return EMPTY_COMPANY_PROFILE;
  }
}

export function writeCompanyProfile(userId: string, profile: CompanyProfileDraft) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(storageKey(userId), JSON.stringify(profile));
}

export function getCompanyInitials(name: string) {
  const prefixes = new Set(["pt", "cv", "ud", "tbk", "pd", "fa", "yayasan", "koperasi"]);
  const words = name
    .split(/\s+/)
    .map((word) => word.replace(/[^a-zA-Z0-9]/g, ""))
    .filter((word) => word.length > 0 && !prefixes.has(word.toLowerCase()));

  if (words.length === 0) return "PR";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export function normalizeWebsiteUrl(value: string | null | undefined) {
  const trimmed = value?.trim() ?? "";
  if (!trimmed) return "";

  try {
    const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const url = new URL(candidate);
    if (!url.hostname.includes(".")) return "";
    return url.toString().replace(/\/$/, "");
  } catch {
    return "";
  }
}

export function formatPhoneNumber(value: string) {
  const digits = value.replace(/\D/g, "");
  if (!digits) return "";

  const local = digits.startsWith("62")
    ? digits.slice(2)
    : digits.startsWith("0")
      ? digits.slice(1)
      : digits;

  const groups = local.match(/\d{1,4}/g);
  return `+62 ${groups ? groups.join(" ") : local}`.trim();
}

export function formatProfileDate(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function getProfileCompleteness(profile: CompanyProfileDraft) {
  const items: CompletenessItem[] = [
    {
      label: "Identitas perusahaan",
      hint: "Nama tampilan, nama resmi, dan sektor industri",
      required: true,
      done: Boolean(profile.displayName.trim() && profile.officialName.trim() && profile.sector.trim()),
    },
    {
      label: "Lokasi",
      hint: "Kota, provinsi, dan alamat kantor lengkap",
      required: true,
      done: Boolean(profile.city.trim() && profile.province.trim() && profile.fullAddress.trim()),
    },
    {
      label: "Tautan resmi",
      hint: "Opsional: website resmi perusahaan",
      required: false,
      done: Boolean(normalizeWebsiteUrl(profile.websiteUrl)),
    },
    {
      label: "Cerita & budaya kerja",
      hint: "Opsional: deskripsi perusahaan minimal 80 karakter dan budaya kerja terisi",
      required: false,
      done: profile.companyDescription.trim().length >= 80 && Boolean(profile.cultureDescription.trim()),
    },
    {
      label: "Nilai kerja",
      hint: "Opsional: hingga 6 nilai perusahaan",
      required: false,
      done: profile.cultureValues.filter(Boolean).length > 0,
    },
    {
      label: "Visual merek",
      hint: "Opsional: logo atau foto cover",
      required: false,
      done: Boolean(profile.logoImage || profile.coverImage),
    },
  ];

  const requiredItems = items.filter((item) => item.required !== false);
  const completed = requiredItems.filter((item) => item.done).length;
  return {
    items,
    completed,
    total: requiredItems.length,
    percent: Math.round((completed / requiredItems.length) * 100),
  };
}
