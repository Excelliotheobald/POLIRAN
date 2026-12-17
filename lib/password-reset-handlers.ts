import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import { isEmailConfigured, sendPasswordResetEmail } from "@/lib/email";
import {
  FORGOT_PASSWORD_COOLDOWN_MS,
  FORGOT_PASSWORD_COOLDOWN_SECONDS,
  PASSWORD_RESET_OTP_MAX_ATTEMPTS,
  PASSWORD_RESET_OTP_TTL_MINUTES,
  PASSWORD_RESET_OTP_TTL_MS,
  PASSWORD_RESET_TTL_MINUTES,
  PASSWORD_RESET_TTL_MS,
  RESET_TOKEN_BYTES,
  generatePasswordOtp,
  hashPasswordOtp,
  hashResetToken,
  isValidPasswordOtpFormat,
  isValidResetTokenFormat,
  normalizeEmail,
  passwordOtpMatches,
  resolveTrustedAppOrigin,
  validateEmailInput,
  validatePasswordPolicy,
  verifySameOriginRequest,
} from "@/lib/password-recovery";
import {
  checkRateLimit,
  getClientIp,
  hashRateLimitKey,
  type RateLimitOptions,
  type RateLimitResult,
} from "@/lib/rate-limit";

const FORGOT_IP_LIMIT = 10;
const FORGOT_IP_WINDOW_MS = 15 * 60 * 1000;
const FORGOT_EMAIL_HOURLY_LIMIT = 5;
const FORGOT_EMAIL_HOURLY_WINDOW_MS = 60 * 60 * 1000;

const RESET_IP_LIMIT = 15;
const RESET_IP_WINDOW_MS = 15 * 60 * 1000;
const RESET_TOKEN_LIMIT = 5;
const RESET_TOKEN_WINDOW_MS = 15 * 60 * 1000;

export const GENERIC_FORGOT_PASSWORD_MESSAGE =
  "Jika email terdaftar di POLIRAN, kode OTP untuk mengatur ulang kata sandi telah dikirim. Kode berlaku selama 10 menit.";

type ForgotPasswordBody = {
  email?: string;
};

type ResetPasswordBody = {
  token?: string;
  email?: string;
  otp?: string;
  password?: string;
  passwordConfirm?: string;
};

function clearAuthCookies(response: NextResponse, env: string | undefined): NextResponse {
  const isProd = env === "production";
  response.cookies.set("poliran_session", "", {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    maxAge: 0,
    path: "/",
  });
  response.cookies.set("poliran_session_hash", "", {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    maxAge: 0,
    path: "/",
  });
  return response;
}

function isForgotPasswordBody(value: unknown): value is ForgotPasswordBody {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const body = value as Record<string, unknown>;
  return body.email === undefined || typeof body.email === "string";
}

function isResetPasswordBody(value: unknown): value is ResetPasswordBody {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const body = value as Record<string, unknown>;
  return (
    (body.token === undefined || typeof body.token === "string") &&
    (body.email === undefined || typeof body.email === "string") &&
    (body.otp === undefined || typeof body.otp === "string") &&
    (body.password === undefined || typeof body.password === "string") &&
    (body.passwordConfirm === undefined ||
      typeof body.passwordConfirm === "string")
  );
}

export type ForgotPasswordDeps = {
  prismaClient?: typeof prisma;
  checkLimit?: (options: RateLimitOptions) => Promise<RateLimitResult>;
  emailConfigured?: () => boolean;
  sendEmail?: typeof sendPasswordResetEmail;
  now?: () => number;
  nodeEnv?: string;
};

export async function handleForgotPassword(
  request: Request,
  deps: ForgotPasswordDeps = {},
): Promise<NextResponse> {
  const db = deps.prismaClient ?? prisma;
  const limitFn = deps.checkLimit ?? checkRateLimit;
  const isSmtpReady = deps.emailConfigured ?? isEmailConfigured;
  const sendMailFn = deps.sendEmail ?? sendPasswordResetEmail;
  const nowMs = deps.now ?? Date.now;
  const env = deps.nodeEnv ?? process.env.NODE_ENV;

  if (!verifySameOriginRequest(request, env)) {
    return NextResponse.json(
      { error: "Permintaan tidak diizinkan." },
      { status: 403 },
    );
  }

  let body: ForgotPasswordBody;
  try {
    const parsedBody: unknown = await request.json();
    if (!isForgotPasswordBody(parsedBody)) {
      return NextResponse.json(
        { error: "Format permintaan tidak valid." },
        { status: 400 },
      );
    }
    body = parsedBody;
  } catch {
    return NextResponse.json(
      { error: "Format permintaan tidak valid." },
      { status: 400 },
    );
  }

  const email = normalizeEmail(body.email ?? "");
  const emailError = validateEmailInput(email);
  if (emailError) {
    return NextResponse.json({ error: emailError }, { status: 400 });
  }

  const clientIp = getClientIp(request);

  // Enforce IP, cooldown, and hourly limits uniformly before looking up the user
  // so registered and unregistered emails exhibit identical rate-limit behavior.
  const ipLimit = await limitFn({
    key: hashRateLimitKey("forgot-ip", clientIp),
    limit: FORGOT_IP_LIMIT,
    windowMs: FORGOT_IP_WINDOW_MS,
  });
  if (!ipLimit.allowed) {
    return NextResponse.json(
      {
        error: `Terlalu banyak permintaan dari perangkat ini. Coba lagi dalam ${ipLimit.retryAfterSeconds} detik.`,
        retryAfterSeconds: ipLimit.retryAfterSeconds,
      },
      {
        status: 429,
        headers: { "Retry-After": String(ipLimit.retryAfterSeconds) },
      },
    );
  }

  const cooldownLimit = await limitFn({
    key: hashRateLimitKey("forgot-email-cooldown", email),
    limit: 1,
    windowMs: FORGOT_PASSWORD_COOLDOWN_MS,
  });
  if (!cooldownLimit.allowed) {
    return NextResponse.json(
      {
        error: `Harap tunggu ${cooldownLimit.retryAfterSeconds} detik sebelum mengirim ulang kode OTP.`,
        retryAfterSeconds: cooldownLimit.retryAfterSeconds,
      },
      {
        status: 429,
        headers: { "Retry-After": String(cooldownLimit.retryAfterSeconds) },
      },
    );
  }

  const hourlyEmailLimit = await limitFn({
    key: hashRateLimitKey("forgot-email-hour", email),
    limit: FORGOT_EMAIL_HOURLY_LIMIT,
    windowMs: FORGOT_EMAIL_HOURLY_WINDOW_MS,
  });
  if (!hourlyEmailLimit.allowed) {
    return NextResponse.json(
      {
        error:
          "Batas permintaan untuk alamat email ini tercapai. Silakan coba lagi nanti.",
        retryAfterSeconds: hourlyEmailLimit.retryAfterSeconds,
      },
      {
        status: 429,
        headers: { "Retry-After": String(hourlyEmailLimit.retryAfterSeconds) },
      },
    );
  }

  const smtpConfigured = isSmtpReady();
  const isDev = env === "development";

  if (!smtpConfigured && !isDev) {
    return NextResponse.json(
      {
        error:
          "Layanan pengiriman email belum tersedia saat ini. Silakan hubungi admin POLIRAN.",
      },
      { status: 503 },
    );
  }

  const originResult = resolveTrustedAppOrigin(request, env);
  if (!originResult.ok) {
    console.error("Forgot password blocked: trusted app origin not configured");
    return NextResponse.json(
      {
        error:
          "Konfigurasi alamat aplikasi belum lengkap. Silakan hubungi admin POLIRAN.",
      },
      { status: 503 },
    );
  }

  try {
    const user = await db.user.findFirst({
      where: {
        email: { equals: email, mode: "insensitive" },
        isActive: true,
      },
      select: { id: true, name: true, email: true },
    });

    if (!user) {
      return NextResponse.json({
        message: GENERIC_FORGOT_PASSWORD_MESSAGE,
        cooldownSeconds: FORGOT_PASSWORD_COOLDOWN_SECONDS,
      });
    }

    const rawToken = randomBytes(RESET_TOKEN_BYTES).toString("hex");
    const tokenHash = hashResetToken(rawToken);
    const issuedAt = nowMs();
    const expiresAt = new Date(issuedAt + PASSWORD_RESET_TTL_MS);

    const tokenCreated = await db.$transaction(async (tx) => {
      if (typeof tx.$executeRaw === "function") {
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${user.id}))`;
      }

      const latest = await tx.passwordResetToken.findFirst({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        select: { createdAt: true },
      });

      if (
        latest &&
        issuedAt - latest.createdAt.getTime() < FORGOT_PASSWORD_COOLDOWN_MS
      ) {
        return false;
      }

      await tx.passwordResetToken.deleteMany({ where: { userId: user.id } });
      await tx.passwordResetToken.create({
        data: {
          tokenHash,
          userId: user.id,
          expiresAt,
        },
      });
      return true;
    });

    if (!tokenCreated) {
      return NextResponse.json({
        message: GENERIC_FORGOT_PASSWORD_MESSAGE,
        cooldownSeconds: FORGOT_PASSWORD_COOLDOWN_SECONDS,
      });
    }

    // OTP companion code sent in the same email; guarded so older injected
    // clients without the OTP model simply skip it (link flow still works).
    const otpClient = (
      db as unknown as {
        passwordResetOtp?: {
          deleteMany: (args: unknown) => Promise<unknown>;
          create: (args: unknown) => Promise<unknown>;
        };
      }
    ).passwordResetOtp;
    let otpCode: string | null = null;
    if (otpClient && typeof otpClient.create === "function") {
      otpCode = generatePasswordOtp();
      await otpClient.deleteMany({ where: { userId: user.id, consumedAt: null } });
      await otpClient.create({
        data: {
          userId: user.id,
          otpHash: hashPasswordOtp(otpCode, user.email),
          expiresAt: new Date(issuedAt + PASSWORD_RESET_OTP_TTL_MS),
        },
      });
    }

    const resetUrl = `${originResult.origin}/reset-sandi?token=${rawToken}`;

    if (smtpConfigured) {
      try {
        await sendMailFn({
          to: user.email,
          name: user.name,
          resetUrl,
          expiresInMinutes: PASSWORD_RESET_TTL_MINUTES,
          ...(otpCode
            ? { otpCode, otpExpiresInMinutes: PASSWORD_RESET_OTP_TTL_MINUTES }
            : {}),
        });
      } catch (err) {
        const errCode =
          typeof err === "object" &&
          err !== null &&
          "code" in err &&
          typeof (err as { code?: unknown }).code === "string"
            ? (err as { code: string }).code
            : "SMTP_ERROR";
        console.error(`Send password reset email failed (${errCode})`);
        await db.passwordResetToken.deleteMany({
          where: { tokenHash },
        });
        if (otpCode && otpClient) {
          await otpClient.deleteMany({
            where: { otpHash: hashPasswordOtp(otpCode, user.email) },
          });
        }

        return NextResponse.json(
          {
            error:
              "Kode reset gagal dikirim saat ini. Silakan coba lagi beberapa saat lagi.",
          },
          { status: 502 },
        );
      }
    } else if (isDev) {
      console.info(
        `[dev] Tautan reset kata sandi dibuat untuk user ${user.id}: ${resetUrl}`,
      );
    }

    return NextResponse.json({
      message: GENERIC_FORGOT_PASSWORD_MESSAGE,
      cooldownSeconds: FORGOT_PASSWORD_COOLDOWN_SECONDS,
      ...(isDev && !smtpConfigured
        ? { devResetUrl: resetUrl, ...(otpCode ? { devOtpCode: otpCode } : {}) }
        : {}),
    });
  } catch (error) {
    console.error(
      "Forgot password error:",
      error instanceof Error ? error.message : "Unknown error",
    );
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server. Silakan coba lagi." },
      { status: 500 },
    );
  }
}

export type ResetPasswordDeps = {
  prismaClient?: typeof prisma;
  checkLimit?: (options: RateLimitOptions) => Promise<RateLimitResult>;
  hashPasswordFn?: typeof hashPassword;
  now?: () => number;
  nodeEnv?: string;
};

async function handleResetPasswordWithOtp(
  db: typeof prisma,
  hashFn: typeof hashPassword,
  nowMs: () => number,
  env: string | undefined,
  body: ResetPasswordBody,
  password: string,
  passwordConfirm: string,
): Promise<NextResponse> {
  const email = normalizeEmail(body.email ?? "");
  const otp = body.otp?.trim() ?? "";

  const emailError = validateEmailInput(email);
  if (emailError) {
    return NextResponse.json({ error: emailError, code: "OTP_INVALID" }, { status: 400 });
  }

  if (!isValidPasswordOtpFormat(otp)) {
    return NextResponse.json(
      { error: "Kode OTP harus berupa 6 digit.", code: "OTP_INVALID" },
      { status: 400 },
    );
  }

  const passwordError = validatePasswordPolicy(password, passwordConfirm);
  if (passwordError) {
    return NextResponse.json({ error: passwordError, code: "VALIDATION_ERROR" }, { status: 400 });
  }

  try {
    const user = await db.user.findFirst({
      where: { email: { equals: email, mode: "insensitive" }, isActive: true },
      select: { id: true, email: true },
    });
    if (!user) {
      return NextResponse.json(
        { error: "Kode OTP tidak valid atau sudah kedaluwarsa. Silakan minta kode baru.", code: "OTP_INVALID" },
        { status: 400 },
      );
    }

    const now = new Date(nowMs());
    const record = await db.passwordResetOtp.findFirst({
      where: { userId: user.id, consumedAt: null },
      orderBy: { createdAt: "desc" },
      select: { id: true, otpHash: true, attempts: true, expiresAt: true },
    });
    if (!record) {
      return NextResponse.json(
        { error: "Kode OTP tidak valid atau sudah kedaluwarsa. Silakan minta kode baru.", code: "OTP_INVALID" },
        { status: 400 },
      );
    }

    if (record.expiresAt.getTime() <= now.getTime()) {
      await db.passwordResetOtp.update({ where: { id: record.id }, data: { consumedAt: now } });
      return NextResponse.json(
        { error: "Kode OTP sudah kedaluwarsa. Silakan minta kode baru.", code: "OTP_EXPIRED" },
        { status: 400 },
      );
    }

    if (record.attempts >= PASSWORD_RESET_OTP_MAX_ATTEMPTS) {
      await db.passwordResetOtp.update({ where: { id: record.id }, data: { consumedAt: now } });
      return NextResponse.json(
        { error: "Kode OTP sudah tidak dapat dipakai karena terlalu banyak percobaan. Silakan minta kode baru.", code: "OTP_TOO_MANY_ATTEMPTS" },
        { status: 400 },
      );
    }

    if (!passwordOtpMatches(hashPasswordOtp(otp, user.email), record.otpHash)) {
      const attempts = record.attempts + 1;
      const exhausted = attempts >= PASSWORD_RESET_OTP_MAX_ATTEMPTS;
      await db.passwordResetOtp.update({
        where: { id: record.id },
        data: { attempts, ...(exhausted ? { consumedAt: now } : {}) },
      });
      return NextResponse.json(
        {
          error: exhausted
            ? "Kode OTP sudah tidak dapat dipakai karena terlalu banyak percobaan. Silakan minta kode baru."
            : `Kode OTP salah. Sisa percobaan: ${PASSWORD_RESET_OTP_MAX_ATTEMPTS - attempts}.`,
          code: exhausted ? "OTP_TOO_MANY_ATTEMPTS" : "OTP_INVALID",
        },
        { status: 400 },
      );
    }

    const passwordHash = await hashFn(password);

    const txOutcome = await db.$transaction(async (tx) => {
      const claimed = await tx.passwordResetOtp.updateMany({
        where: { id: record.id, consumedAt: null, expiresAt: { gt: now } },
        data: { consumedAt: now },
      });
      if (claimed.count === 0) return "CONFLICT" as const;

      const updatedUsers = await tx.user.updateMany({
        where: { id: user.id, isActive: true },
        data: { passwordHash },
      });
      if (updatedUsers.count === 0) return "USER_INACTIVE" as const;

      await tx.passwordResetOtp.updateMany({
        where: { userId: user.id, consumedAt: null },
        data: { consumedAt: now },
      });

      await tx.passwordResetToken.updateMany({
        where: { userId: user.id, usedAt: null },
        data: { usedAt: now },
      });

      await tx.session.updateMany({
        where: { userId: user.id, revokedAt: null },
        data: { revokedAt: now },
      });

      return "OK" as const;
    });

    if (txOutcome !== "OK") {
      return NextResponse.json(
        {
          error:
            txOutcome === "USER_INACTIVE"
              ? "Kode OTP tidak lagi tersedia. Silakan minta kode baru."
              : "Kode OTP tidak valid atau sudah kedaluwarsa. Silakan minta kode baru.",
          code: txOutcome === "USER_INACTIVE" ? "OTP_UNAVAILABLE" : "OTP_INVALID",
        },
        { status: 400 },
      );
    }

    const response = NextResponse.json({
      message:
        "Kata sandi berhasil diperbarui. Seluruh sesi masuk sebelumnya telah keluar. Silakan masuk dengan kata sandi baru Anda.",
    });
    return clearAuthCookies(response, env);
  } catch (error) {
    console.error(
      "Reset password OTP error:",
      error instanceof Error ? error.message : "Unknown error",
    );
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server. Silakan coba lagi.", code: "SERVER_ERROR" },
      { status: 500 },
    );
  }
}

export async function handleResetPassword(
  request: Request,
  deps: ResetPasswordDeps = {},
): Promise<NextResponse> {
  const db = deps.prismaClient ?? prisma;
  const limitFn = deps.checkLimit ?? checkRateLimit;
  const hashFn = deps.hashPasswordFn ?? hashPassword;
  const nowMs = deps.now ?? Date.now;
  const env = deps.nodeEnv ?? process.env.NODE_ENV;

  if (!verifySameOriginRequest(request, env)) {
    return NextResponse.json(
      { error: "Permintaan tidak diizinkan.", code: "FORBIDDEN" },
      { status: 403 },
    );
  }

  const clientIp = getClientIp(request);
  const ipLimit = await limitFn({
    key: hashRateLimitKey("reset-ip", clientIp),
    limit: RESET_IP_LIMIT,
    windowMs: RESET_IP_WINDOW_MS,
  });
  if (!ipLimit.allowed) {
    return NextResponse.json(
      {
        error: `Terlalu banyak percobaan reset. Silakan coba lagi dalam ${ipLimit.retryAfterSeconds} detik.`,
        code: "RATE_LIMITED",
        retryAfterSeconds: ipLimit.retryAfterSeconds,
      },
      {
        status: 429,
        headers: { "Retry-After": String(ipLimit.retryAfterSeconds) },
      },
    );
  }

  let body: ResetPasswordBody;
  try {
    const parsedBody: unknown = await request.json();
    if (!isResetPasswordBody(parsedBody)) {
      return NextResponse.json(
        { error: "Format permintaan tidak valid.", code: "VALIDATION_ERROR" },
        { status: 400 },
      );
    }
    body = parsedBody;
  } catch {
    return NextResponse.json(
      { error: "Format permintaan tidak valid.", code: "VALIDATION_ERROR" },
      { status: 400 },
    );
  }

  const token = body.token?.trim() ?? "";
  const password = body.password ?? "";
  const passwordConfirm = body.passwordConfirm ?? "";

  if (body.otp !== undefined || body.email !== undefined) {
    return handleResetPasswordWithOtp(db, hashFn, nowMs, env, body, password, passwordConfirm);
  }

  if (!token || !isValidResetTokenFormat(token)) {
    return NextResponse.json(
      {
        error: "Tautan reset tidak valid. Silakan minta tautan baru.",
        code: "TOKEN_INVALID",
      },
      { status: 400 },
    );
  }

  const tokenHash = hashResetToken(token);
  const tokenLimit = await limitFn({
    key: hashRateLimitKey("reset-token", tokenHash),
    limit: RESET_TOKEN_LIMIT,
    windowMs: RESET_TOKEN_WINDOW_MS,
  });
  if (!tokenLimit.allowed) {
    return NextResponse.json(
      {
        error:
          "Terlalu banyak percobaan pada tautan ini. Silakan minta tautan baru atau coba lagi nanti.",
        code: "RATE_LIMITED",
        retryAfterSeconds: tokenLimit.retryAfterSeconds,
      },
      {
        status: 429,
        headers: { "Retry-After": String(tokenLimit.retryAfterSeconds) },
      },
    );
  }

  const passwordError = validatePasswordPolicy(password, passwordConfirm);
  if (passwordError) {
    return NextResponse.json(
      { error: passwordError, code: "VALIDATION_ERROR" },
      { status: 400 },
    );
  }

  try {
    const resetToken = await db.passwordResetToken.findUnique({
      where: { tokenHash },
      select: {
        id: true,
        userId: true,
        expiresAt: true,
        usedAt: true,
        user: { select: { isActive: true } },
      },
    });

    if (!resetToken || !resetToken.user.isActive) {
      return NextResponse.json(
        {
          error:
            "Tautan reset tidak lagi tersedia. Silakan minta tautan reset baru.",
          code: "TOKEN_UNAVAILABLE",
        },
        { status: 400 },
      );
    }

    if (resetToken.usedAt !== null) {
      return NextResponse.json(
        {
          error:
            "Tautan reset ini sudah pernah digunakan. Silakan minta tautan baru.",
          code: "TOKEN_USED",
        },
        { status: 400 },
      );
    }

    if (resetToken.expiresAt.getTime() <= nowMs()) {
      return NextResponse.json(
        {
          error:
            "Tautan reset sudah kedaluwarsa. Silakan minta tautan reset baru.",
          code: "TOKEN_EXPIRED",
        },
        { status: 400 },
      );
    }

    const passwordHash = await hashFn(password);
    const now = new Date(nowMs());

    const txOutcome = await db.$transaction(async (tx) => {
      const claimed = await tx.passwordResetToken.updateMany({
        where: {
          id: resetToken.id,
          usedAt: null,
          expiresAt: { gt: now },
        },
        data: { usedAt: now },
      });

      if (claimed.count === 0) {
        return "CONFLICT" as const;
      }

      const updatedUsers = await tx.user.updateMany({
        where: { id: resetToken.userId, isActive: true },
        data: { passwordHash },
      });

      if (updatedUsers.count === 0) {
        return "USER_INACTIVE" as const;
      }

      await tx.passwordResetToken.updateMany({
        where: { userId: resetToken.userId, usedAt: null },
        data: { usedAt: now },
      });

      await tx.session.updateMany({
        where: { userId: resetToken.userId, revokedAt: null },
        data: { revokedAt: now },
      });

      return "OK" as const;
    });

    if (txOutcome !== "OK") {
      return NextResponse.json(
        {
          error:
            txOutcome === "USER_INACTIVE"
              ? "Tautan reset tidak lagi tersedia. Silakan minta tautan baru."
              : "Tautan reset sudah digunakan atau kedaluwarsa. Silakan minta tautan baru.",
          code: txOutcome === "USER_INACTIVE" ? "TOKEN_UNAVAILABLE" : "TOKEN_USED",
        },
        { status: 400 },
      );
    }

    const response = NextResponse.json({
      message:
        "Kata sandi berhasil diperbarui. Seluruh sesi masuk sebelumnya telah keluar. Silakan masuk dengan kata sandi baru Anda.",
    });

    return clearAuthCookies(response, env);
  } catch (error) {
    console.error(
      "Reset password error:",
      error instanceof Error ? error.message : "Unknown error",
    );
    return NextResponse.json(
      {
        error: "Terjadi kesalahan pada server. Silakan coba lagi.",
        code: "SERVER_ERROR",
      },
      { status: 500 },
    );
  }
}
