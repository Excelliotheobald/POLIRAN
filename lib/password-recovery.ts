import { createHash, randomInt, timingSafeEqual } from "node:crypto";

export const PASSWORD_RESET_TTL_MINUTES = 30;
export const PASSWORD_RESET_TTL_MS = PASSWORD_RESET_TTL_MINUTES * 60 * 1000;
export const FORGOT_PASSWORD_COOLDOWN_SECONDS = 60;
export const FORGOT_PASSWORD_COOLDOWN_MS =
  FORGOT_PASSWORD_COOLDOWN_SECONDS * 1000;
export const RESET_TOKEN_BYTES = 32;
export const PASSWORD_RESET_OTP_TTL_MINUTES = 10;
export const PASSWORD_RESET_OTP_TTL_MS = PASSWORD_RESET_OTP_TTL_MINUTES * 60 * 1000;
export const PASSWORD_RESET_OTP_MAX_ATTEMPTS = 5;
export const RESET_TOKEN_HEX_LENGTH = RESET_TOKEN_BYTES * 2;
export const MAX_EMAIL_LENGTH = 254;
export const MAX_PASSWORD_LENGTH = 128;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const HEX_TOKEN_REGEX = /^[a-f0-9]{64}$/i;

export type PasswordRule = {
  id: string;
  label: string;
  test: (value: string) => boolean;
};

export const PASSWORD_RULES: readonly PasswordRule[] = [
  {
    id: "min-length",
    label: "Minimal 8 karakter",
    test: (value) => value.length >= 8,
  },
  {
    id: "uppercase",
    label: "Mengandung minimal 1 huruf kapital",
    test: (value) => /[A-Z]/.test(value),
  },
  {
    id: "number",
    label: "Mengandung minimal 1 angka",
    test: (value) => /[0-9]/.test(value),
  },
];

export type PasswordStrengthResult = {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
  barColor: string;
  textColor: string;
};

const STRENGTH_META: readonly Omit<PasswordStrengthResult, "score">[] = [
  {
    label: "Belum diisi",
    barColor: "bg-slate-200",
    textColor: "text-slate-600",
  },
  {
    label: "Lemah",
    barColor: "bg-red-600",
    textColor: "text-red-700",
  },
  {
    label: "Sedang",
    barColor: "bg-orange-500",
    textColor: "text-orange-700",
  },
  {
    label: "Kuat",
    barColor: "bg-emerald-500",
    textColor: "text-emerald-700",
  },
  {
    label: "Sangat kuat",
    barColor: "bg-emerald-700",
    textColor: "text-emerald-800",
  },
];

export function evaluatePasswordStrength(
  password: string,
): PasswordStrengthResult {
  if (!password) {
    return { score: 0, ...STRENGTH_META[0] };
  }

  let points = 0;
  if (password.length >= 8) points++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) points++;
  if (/[0-9]/.test(password)) points++;
  if (password.length >= 12 || /[^A-Za-z0-9]/.test(password)) points++;

  const score = Math.min(4, Math.max(1, points)) as 1 | 2 | 3 | 4;
  return { score, ...STRENGTH_META[score] };
}

export function hashResetToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function generatePasswordOtp(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}

export function hashPasswordOtp(otp: string, email: string): string {
  return createHash("sha256").update(`${normalizeEmail(email)}:${otp}`).digest("hex");
}

export function isValidPasswordOtpFormat(value: string): boolean {
  return /^\d{6}$/.test(value);
}

export function passwordOtpMatches(candidateHash: string, storedHash: string): boolean {
  const candidate = Buffer.from(candidateHash, "hex");
  const stored = Buffer.from(storedHash, "hex");
  if (candidate.length !== stored.length || candidate.length === 0) return false;
  return timingSafeEqual(candidate, stored);
}

export function isValidResetTokenFormat(token: string): boolean {
  return HEX_TOKEN_REGEX.test(token);
}

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function validateEmailInput(email: string): string | null {
  if (!email) {
    return "Email wajib diisi";
  }
  if (email.length > MAX_EMAIL_LENGTH || /[\r\n]/.test(email)) {
    return "Format email tidak valid";
  }
  if (!EMAIL_REGEX.test(email)) {
    return "Format email tidak valid";
  }
  return null;
}

export function maskEmail(email: string): string {
  const normalized = normalizeEmail(email);
  const atIndex = normalized.indexOf("@");
  if (atIndex <= 0) return "***";

  const local = normalized.slice(0, atIndex);
  const domain = normalized.slice(atIndex + 1);
  if (!domain) return "***";

  if (local.length === 1) {
    return `${local}***@${domain}`;
  }
  if (local.length === 2) {
    return `${local[0]}***@${domain}`;
  }
  return `${local[0]}***${local[local.length - 1]}@${domain}`;
}

export function validatePasswordPolicy(
  password: string,
  passwordConfirm?: string,
): string | null {
  if (!password) {
    return "Kata sandi baru wajib diisi";
  }
  if (password.length > MAX_PASSWORD_LENGTH) {
    return `Kata sandi maksimal ${MAX_PASSWORD_LENGTH} karakter`;
  }
  if (password.length < 8) {
    return "Kata sandi minimal 8 karakter";
  }
  if (!/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
    return "Kata sandi harus mengandung minimal 1 huruf kapital dan 1 angka";
  }
  if (passwordConfirm !== undefined) {
    if (!passwordConfirm) {
      return "Konfirmasi kata sandi wajib diisi";
    }
    if (password !== passwordConfirm) {
      return "Kata sandi tidak cocok";
    }
  }
  return null;
}

function parseOrigin(raw: string | undefined): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    if (parsed.username || parsed.password) {
      return null;
    }
    return parsed.origin;
  } catch {
    return null;
  }
}

export function getAllowedAppOrigins(): string[] {
  const origins = new Set<string>();
  const primary =
    parseOrigin(process.env.APP_URL) ??
    parseOrigin(process.env.NEXT_PUBLIC_APP_URL);
  if (primary) origins.add(primary);

  const extra = process.env.ALLOWED_APP_ORIGINS;
  if (extra) {
    for (const candidate of extra.split(",")) {
      const parsed = parseOrigin(candidate);
      if (parsed) origins.add(parsed);
    }
  }
  return [...origins];
}

export function resolveTrustedAppOrigin(
  request: Request,
  nodeEnv: string | undefined = process.env.NODE_ENV,
): { ok: true; origin: string } | { ok: false; reason: string } {
  const configuredOrigin =
    parseOrigin(process.env.APP_URL) ??
    parseOrigin(process.env.NEXT_PUBLIC_APP_URL);

  if (configuredOrigin) {
    return { ok: true, origin: configuredOrigin };
  }

  // Never trust Host or X-Forwarded-Host outside local development.
  if (nodeEnv !== "development") {
    return { ok: false, reason: "APP_URL_NOT_CONFIGURED" };
  }

  try {
    const url = new URL(request.url);
    if (
      (url.protocol === "http:" || url.protocol === "https:") &&
      (url.hostname === "localhost" || url.hostname === "127.0.0.1")
    ) {
      return { ok: true, origin: url.origin };
    }
  } catch {
    // Fall through to safe local default.
  }

  return { ok: true, origin: "http://localhost:3000" };
}

export function verifySameOriginRequest(
  request: Request,
  nodeEnv: string | undefined = process.env.NODE_ENV,
): boolean {
  const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
  if (!contentType.includes("application/json")) {
    return false;
  }

  const fetchSite = request.headers.get("sec-fetch-site")?.toLowerCase();
  if (fetchSite === "cross-site") {
    return false;
  }

  const originHeader = request.headers.get("origin");
  if (!originHeader) {
    return true;
  }

  const requestOrigin = parseOrigin(originHeader);
  if (!requestOrigin) {
    return false;
  }

  const allowedOrigins = getAllowedAppOrigins();
  if (allowedOrigins.includes(requestOrigin)) {
    return true;
  }

  if (nodeEnv === "development") {
    try {
      const parsed = new URL(requestOrigin);
      if (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1") {
        return true;
      }
    } catch {
      return false;
    }
  }

  // Fallback when no explicit APP_URL allowlist is configured: still blocks
  // cross-origin browser CSRF because JS cannot forge Origin or Host.
  if (allowedOrigins.length === 0) {
    try {
      const url = new URL(request.url);
      if (requestOrigin === url.origin) {
        return true;
      }
    } catch {
      return false;
    }
  }

  return false;
}
