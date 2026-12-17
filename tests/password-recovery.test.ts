import assert from "node:assert/strict";
import { describe, it, beforeEach, afterEach } from "node:test";
import { randomBytes } from "node:crypto";
import { buildPasswordResetEmailContent } from "@/lib/email";
import { verifyPassword } from "@/lib/password";
import {
  PASSWORD_RESET_OTP_TTL_MS,
  PASSWORD_RESET_TTL_MS,
  evaluatePasswordStrength,
  hashPasswordOtp,
  hashResetToken,
  isValidResetTokenFormat,
  maskEmail,
  resolveTrustedAppOrigin,
  validateEmailInput,
  validatePasswordPolicy,
  verifySameOriginRequest,
} from "@/lib/password-recovery";
import {
  GENERIC_FORGOT_PASSWORD_MESSAGE,
  handleForgotPassword,
  handleResetPassword,
} from "@/lib/password-reset-handlers";
import { inspectResetToken } from "@/lib/password-reset-service";
import { resetInMemoryRateLimitsForTest } from "@/lib/rate-limit";

type MockUser = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  isActive: boolean;
};

type MockToken = {
  id: string;
  tokenHash: string;
  userId: string;
  expiresAt: Date;
  usedAt: Date | null;
  createdAt: Date;
};

type MockSession = {
  id: string;
  userId: string;
  revokedAt: Date | null;
};

type MockOtp = {
  id: string;
  userId: string;
  otpHash: string;
  attempts: number;
  expiresAt: Date;
  consumedAt: Date | null;
  createdAt: Date;
};

function createMockPrisma(seed?: {
  users?: MockUser[];
  tokens?: MockToken[];
  sessions?: MockSession[];
  otps?: MockOtp[];
}) {
  const users: MockUser[] = [...(seed?.users ?? [])];
  const tokens: MockToken[] = [...(seed?.tokens ?? [])];
  const sessions: MockSession[] = [...(seed?.sessions ?? [])];
  const otps: MockOtp[] = [...(seed?.otps ?? [])];
  let seq = 1;

  const txClient = {
    $executeRaw: async () => 1,
    passwordResetToken: {
      findFirst: async ({
        where,
        orderBy,
      }: {
        where: { userId?: string };
        orderBy?: { createdAt: "desc" | "asc" };
      }) => {
        const list = tokens.filter((t) =>
          where.userId ? t.userId === where.userId : true,
        );
        list.sort((a, b) =>
          orderBy?.createdAt === "desc"
            ? b.createdAt.getTime() - a.createdAt.getTime()
            : a.createdAt.getTime() - b.createdAt.getTime(),
        );
        return list[0] ? { ...list[0] } : null;
      },
      deleteMany: async ({
        where,
      }: {
        where: { userId?: string; tokenHash?: string };
      }) => {
        let count = 0;
        for (let i = tokens.length - 1; i >= 0; i--) {
          const item = tokens[i];
          const matchUser =
            where.userId === undefined || item.userId === where.userId;
          const matchHash =
            where.tokenHash === undefined || item.tokenHash === where.tokenHash;
          if (matchUser && matchHash) {
            tokens.splice(i, 1);
            count++;
          }
        }
        return { count };
      },
      create: async ({
        data,
      }: {
        data: { tokenHash: string; userId: string; expiresAt: Date };
      }) => {
        const created: MockToken = {
          id: `tok_${seq++}`,
          tokenHash: data.tokenHash,
          userId: data.userId,
          expiresAt: data.expiresAt,
          usedAt: null,
          createdAt: new Date(),
        };
        tokens.push(created);
        return { ...created };
      },
      updateMany: async ({
        where,
        data,
      }: {
        where: {
          id?: string;
          userId?: string;
          usedAt?: null;
          expiresAt?: { gt: Date };
        };
        data: { usedAt: Date };
      }) => {
        let count = 0;
        for (const t of tokens) {
          if (where.id !== undefined && t.id !== where.id) continue;
          if (where.userId !== undefined && t.userId !== where.userId) continue;
          if (where.usedAt === null && t.usedAt !== null) continue;
          if (
            where.expiresAt?.gt &&
            !(t.expiresAt.getTime() > where.expiresAt.gt.getTime())
          ) {
            continue;
          }
          t.usedAt = data.usedAt;
          count++;
        }
        return { count };
      },
    },
    passwordResetOtp: {
      findFirst: async ({
        where,
      }: {
        where: { userId?: string; consumedAt?: null };
        orderBy?: { createdAt: "desc" | "asc" };
      }) => {
        const list = otps.filter((o) => {
          if (where.userId !== undefined && o.userId !== where.userId) return false;
          if (where.consumedAt === null && o.consumedAt !== null) return false;
          return true;
        });
        list.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        return list[0] ? { ...list[0] } : null;
      },
      deleteMany: async ({
        where,
      }: {
        where: { userId?: string; consumedAt?: null; otpHash?: string };
      }) => {
        let count = 0;
        for (let i = otps.length - 1; i >= 0; i--) {
          const item = otps[i];
          if (where.userId !== undefined && item.userId !== where.userId) continue;
          if (where.consumedAt === null && item.consumedAt !== null) continue;
          if (where.otpHash !== undefined && item.otpHash !== where.otpHash) continue;
          otps.splice(i, 1);
          count++;
        }
        return { count };
      },
      create: async ({
        data,
      }: {
        data: { userId: string; otpHash: string; expiresAt: Date };
      }) => {
        const created: MockOtp = {
          id: `otp_${seq++}`,
          userId: data.userId,
          otpHash: data.otpHash,
          attempts: 0,
          expiresAt: data.expiresAt,
          consumedAt: null,
          createdAt: new Date(),
        };
        otps.push(created);
        return { ...created };
      },
      update: async ({
        where,
        data,
      }: {
        where: { id: string };
        data: { attempts?: number; consumedAt?: Date | null };
      }) => {
        const found = otps.find((o) => o.id === where.id);
        if (!found) throw new Error("OTP not found");
        Object.assign(found, data);
        return { ...found };
      },
      updateMany: async ({
        where,
        data,
      }: {
        where: {
          id?: string;
          userId?: string;
          consumedAt?: null;
          expiresAt?: { gt: Date };
        };
        data: { consumedAt: Date };
      }) => {
        let count = 0;
        for (const o of otps) {
          if (where.id !== undefined && o.id !== where.id) continue;
          if (where.userId !== undefined && o.userId !== where.userId) continue;
          if (where.consumedAt === null && o.consumedAt !== null) continue;
          if (where.expiresAt?.gt && !(o.expiresAt.getTime() > where.expiresAt.gt.getTime())) continue;
          o.consumedAt = data.consumedAt;
          count++;
        }
        return { count };
      },
    },
    user: {
      updateMany: async ({
        where,
        data,
      }: {
        where: { id: string; isActive: boolean };
        data: { passwordHash: string };
      }) => {
        let count = 0;
        for (const u of users) {
          if (u.id === where.id && u.isActive === where.isActive) {
            u.passwordHash = data.passwordHash;
            count++;
          }
        }
        return { count };
      },
    },
    session: {
      updateMany: async ({
        where,
        data,
      }: {
        where: { userId: string; revokedAt: null };
        data: { revokedAt: Date };
      }) => {
        let count = 0;
        for (const s of sessions) {
          if (s.userId === where.userId && s.revokedAt === null) {
            s.revokedAt = data.revokedAt;
            count++;
          }
        }
        return { count };
      },
    },
  };

  const prismaMock = {
    user: {
      findFirst: async ({
        where,
      }: {
        where: {
          email?: string | { equals: string; mode?: string };
          isActive?: boolean;
        };
      }) => {
        const targetEmail =
          typeof where.email === "string"
            ? where.email.toLowerCase()
            : where.email?.equals.toLowerCase();
        const found = users.find((u) => {
          const emailOk = targetEmail
            ? u.email.toLowerCase() === targetEmail
            : true;
          const activeOk =
            where.isActive === undefined ? true : u.isActive === where.isActive;
          return emailOk && activeOk;
        });
        return found ? { ...found } : null;
      },
    },
    passwordResetToken: {
      ...txClient.passwordResetToken,
      findUnique: async ({
        where,
      }: {
        where: { tokenHash: string };
      }) => {
        const found = tokens.find((t) => t.tokenHash === where.tokenHash);
        if (!found) return null;
        const owner = users.find((u) => u.id === found.userId);
        return {
          ...found,
          user: { isActive: owner?.isActive ?? false },
        };
      },
    },
    passwordResetOtp: txClient.passwordResetOtp,
    $transaction: async <T>(
      fn: (tx: typeof txClient) => Promise<T>,
    ): Promise<T> => {
      return fn(txClient);
    },
  };

  return {
    prismaMock: prismaMock as unknown as Parameters<
      typeof handleForgotPassword
    >[1] extends { prismaClient?: infer P }
      ? NonNullable<P>
      : never,
    users,
    tokens,
    sessions,
    otps,
  };
}

function jsonRequest(
  url: string,
  body: unknown,
  headers: Record<string, string> = {},
): Request {
  return new Request(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      origin: new URL(url).origin,
      "x-real-ip": headers["x-real-ip"] ?? "127.0.0.10",
      ...headers,
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

describe("Password recovery helpers & security primitives", () => {
  it("masks emails without exposing local-part characters", () => {
    assert.equal(maskEmail("budi.santoso@gmail.com"), "b***o@gmail.com");
    assert.equal(maskEmail("ab@polri.go.id"), "a***@polri.go.id");
    assert.equal(maskEmail("a@polri.go.id"), "a***@polri.go.id");
  });

  it("validates emails and rejects header injection / overly long values", () => {
    assert.equal(validateEmailInput("user@example.com"), null);
    assert.ok(validateEmailInput(""));
    assert.ok(validateEmailInput("not-an-email"));
    assert.ok(validateEmailInput("user@example.com\r\nBcc:evil@x.com"));
  });

  it("validates password policy and evaluates strength meaningfully", () => {
    assert.ok(validatePasswordPolicy("short1A", "short1A"));
    assert.ok(validatePasswordPolicy("lowercase123", "lowercase123"));
    assert.ok(validatePasswordPolicy("UPPERCASEONLY", "UPPERCASEONLY"));
    assert.ok(validatePasswordPolicy("ValidPass1", "DifferentPass1"));
    assert.equal(validatePasswordPolicy("ValidPass1", "ValidPass1"), null);

    assert.equal(evaluatePasswordStrength("").score, 0);
    assert.equal(evaluatePasswordStrength("abc").score, 1);
    assert.equal(evaluatePasswordStrength("ValidPass1").score, 3);
    assert.equal(evaluatePasswordStrength("ValidPass1!@#").score, 4);
  });

  it("ignores X-Forwarded-Host / Host spoofing and fails closed in production when APP_URL is unset", () => {
    const prevAppUrl = process.env.APP_URL;
    const prevPublicUrl = process.env.NEXT_PUBLIC_APP_URL;
    const prevEnv = process.env.NODE_ENV;
    try {
      delete process.env.APP_URL;
      delete process.env.NEXT_PUBLIC_APP_URL;
      (process.env as Record<string, string | undefined>).NODE_ENV =
        "production";

      const spoofedReq = new Request("https://evil.attacker/api/auth/forgot-password", {
        method: "POST",
        headers: {
          host: "evil.attacker",
          "x-forwarded-host": "evil.attacker",
        },
      });
      const prodBlocked = resolveTrustedAppOrigin(spoofedReq);
      assert.equal(prodBlocked.ok, false);

      process.env.APP_URL = "https://poliran.polri.go.id/some-ignored-path";
      const prodAllowed = resolveTrustedAppOrigin(spoofedReq);
      assert.deepEqual(prodAllowed, {
        ok: true,
        origin: "https://poliran.polri.go.id",
      });
    } finally {
      process.env.APP_URL = prevAppUrl;
      process.env.NEXT_PUBLIC_APP_URL = prevPublicUrl;
      (process.env as Record<string, string | undefined>).NODE_ENV = prevEnv;
    }
  });

  it("enforces same-origin and JSON content type against CSRF", () => {
    const crossSiteReq = new Request(
      "https://poliran.polri.go.id/api/auth/forgot-password",
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "sec-fetch-site": "cross-site",
          origin: "https://evil.example",
        },
      },
    );
    assert.equal(verifySameOriginRequest(crossSiteReq), false);

    const formContentTypeReq = new Request(
      "http://localhost:3000/api/auth/forgot-password",
      {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
      },
    );
    assert.equal(verifySameOriginRequest(formContentTypeReq), false);
  });

  it("renders responsive HTML and plain-text email without XSS or leaked secrets", () => {
    const resetUrl = "https://poliran.polri.go.id/reset-sandi?token=abc123";
    const { subject, text, html } = buildPasswordResetEmailContent({
      name: `<script>alert("xss")</script>Budi`,
      resetUrl,
      expiresInMinutes: 30,
    });

    assert.match(subject, /POLIRAN/);
    assert.ok(text.includes(resetUrl));
    assert.ok(text.includes("30 menit"));
    assert.ok(!html.includes("<script>"));
    assert.ok(html.includes("&lt;script&gt;"));
    assert.ok(html.includes('role="presentation"'));
  });
});

describe("Forgot password & reset password API handlers", () => {
  let prevEnv: Record<string, string | undefined> = {};

  beforeEach(() => {
    resetInMemoryRateLimitsForTest();
    // Hermetic origin env: these cases assume no configured allowlist, while
    // the developer's real .env may define APP_URL for local serving.
    prevEnv = {
      APP_URL: process.env.APP_URL,
      NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
      ALLOWED_APP_ORIGINS: process.env.ALLOWED_APP_ORIGINS,
    };
    delete process.env.APP_URL;
    delete process.env.NEXT_PUBLIC_APP_URL;
    delete process.env.ALLOWED_APP_ORIGINS;
  });

  afterEach(() => {
    for (const [key, value] of Object.entries(prevEnv)) {
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
  });

  it("returns identical public response for registered and unregistered emails in production", async () => {
    const prevAppUrl = process.env.APP_URL;
    process.env.APP_URL = "https://poliran.polri.go.id";
    try {
      const sentEmails: Array<{ to: string; resetUrl: string }> = [];
      const { prismaMock, tokens } = createMockPrisma({
        users: [
          {
            id: "u1",
            name: "Budi",
            email: "budi@example.com",
            passwordHash: "scrypt:old",
            isActive: true,
          },
        ],
      });

      const resRegistered = await handleForgotPassword(
        jsonRequest(
          "https://poliran.polri.go.id/api/auth/forgot-password",
          { email: "budi@example.com" },
          { "x-real-ip": "198.51.100.1" },
        ),
        {
          prismaClient: prismaMock,
          emailConfigured: () => true,
          sendEmail: async (payload) => {
            sentEmails.push({ to: payload.to, resetUrl: payload.resetUrl });
          },
          nodeEnv: "production",
        },
      );

      const resUnregistered = await handleForgotPassword(
        jsonRequest(
          "https://poliran.polri.go.id/api/auth/forgot-password",
          { email: "tidakada@example.com" },
          { "x-real-ip": "198.51.100.2" },
        ),
        {
          prismaClient: prismaMock,
          emailConfigured: () => true,
          sendEmail: async () => {
            throw new Error("Should not send email for unknown user");
          },
          nodeEnv: "production",
        },
      );

      assert.equal(resRegistered.status, 200);
      assert.equal(resUnregistered.status, 200);
      const bodyReg = await resRegistered.json();
      const bodyUnreg = await resUnregistered.json();
      assert.deepEqual(bodyReg, bodyUnreg);
      assert.equal(bodyReg.message, GENERIC_FORGOT_PASSWORD_MESSAGE);
      assert.equal("devResetUrl" in bodyReg, false);

      assert.equal(sentEmails.length, 1);
      assert.equal(tokens.length, 1);
      const rawToken = new URL(sentEmails[0].resetUrl).searchParams.get("token");
      assert.ok(rawToken && isValidResetTokenFormat(rawToken));
      assert.notEqual(tokens[0].tokenHash, rawToken);
      assert.equal(tokens[0].tokenHash, hashResetToken(rawToken));
      assert.equal(
        tokens[0].expiresAt.getTime() - tokens[0].createdAt.getTime() >=
          PASSWORD_RESET_TTL_MS - 1000,
        true,
      );
    } finally {
      process.env.APP_URL = prevAppUrl;
    }
  });

  it("enforces server-side cooldown rate limit uniformly for unregistered emails too", async () => {
    const prevAppUrl = process.env.APP_URL;
    process.env.APP_URL = "https://poliran.polri.go.id";
    try {
      const { prismaMock } = createMockPrisma();
      const req1 = jsonRequest(
        "https://poliran.polri.go.id/api/auth/forgot-password",
        { email: "unknown@example.com" },
      );
      const res1 = await handleForgotPassword(req1, {
        prismaClient: prismaMock,
        emailConfigured: () => true,
        nodeEnv: "production",
      });
      assert.equal(res1.status, 200);

      const req2 = jsonRequest(
        "https://poliran.polri.go.id/api/auth/forgot-password",
        { email: "unknown@example.com" },
      );
      const res2 = await handleForgotPassword(req2, {
        prismaClient: prismaMock,
        emailConfigured: () => true,
        nodeEnv: "production",
      });
      assert.equal(res2.status, 429);
      assert.ok(Number(res2.headers.get("Retry-After")) > 0);
    } finally {
      process.env.APP_URL = prevAppUrl;
    }
  });

  it("deletes token and returns safe 502 error when SMTP fails", async () => {
    const prevAppUrl = process.env.APP_URL;
    process.env.APP_URL = "https://poliran.polri.go.id";
    try {
      const { prismaMock, tokens } = createMockPrisma({
        users: [
          {
            id: "u1",
            name: "Budi",
            email: "budi@example.com",
            passwordHash: "scrypt:old",
            isActive: true,
          },
        ],
      });

      const res = await handleForgotPassword(
        jsonRequest("https://poliran.polri.go.id/api/auth/forgot-password", {
          email: "budi@example.com",
        }),
        {
          prismaClient: prismaMock,
          emailConfigured: () => true,
          sendEmail: async () => {
            throw new Error("ECONNREFUSED smtp.internal:587 secret-password");
          },
          nodeEnv: "production",
        },
      );

      assert.equal(res.status, 502);
      const body = await res.json();
      assert.ok(!body.error.includes("smtp.internal"));
      assert.ok(!body.error.includes("secret-password"));
      assert.equal(tokens.length, 0);
    } finally {
      process.env.APP_URL = prevAppUrl;
    }
  });

  it("inspects valid, expired, used, invalid, and unavailable reset tokens accurately", async () => {
    const validRaw = randomBytes(32).toString("hex");
    const expiredRaw = randomBytes(32).toString("hex");
    const usedRaw = randomBytes(32).toString("hex");
    const missingRaw = randomBytes(32).toString("hex");
    const now = new Date("2026-11-30T12:00:00Z");

    const { prismaMock } = createMockPrisma({
      users: [
        {
          id: "u1",
          name: "Budi",
          email: "budi@example.com",
          passwordHash: "scrypt:old",
          isActive: true,
        },
      ],
      tokens: [
        {
          id: "t-valid",
          tokenHash: hashResetToken(validRaw),
          userId: "u1",
          createdAt: new Date(now.getTime() - 5 * 60_000),
          expiresAt: new Date(now.getTime() + 25 * 60_000),
          usedAt: null,
        },
        {
          id: "t-expired",
          tokenHash: hashResetToken(expiredRaw),
          userId: "u1",
          createdAt: new Date(now.getTime() - 40 * 60_000),
          expiresAt: new Date(now.getTime() - 10 * 60_000),
          usedAt: null,
        },
        {
          id: "t-used",
          tokenHash: hashResetToken(usedRaw),
          userId: "u1",
          createdAt: new Date(now.getTime() - 10 * 60_000),
          expiresAt: new Date(now.getTime() + 20 * 60_000),
          usedAt: new Date(now.getTime() - 2 * 60_000),
        },
      ],
    });

    assert.equal((await inspectResetToken("", prismaMock, now)).status, "invalid");
    assert.equal(
      (await inspectResetToken("not-hex", prismaMock, now)).status,
      "invalid",
    );
    assert.equal(
      (await inspectResetToken(missingRaw, prismaMock, now)).status,
      "unavailable",
    );
    assert.equal(
      (await inspectResetToken(expiredRaw, prismaMock, now)).status,
      "expired",
    );
    assert.equal(
      (await inspectResetToken(usedRaw, prismaMock, now)).status,
      "used",
    );
    assert.equal(
      (await inspectResetToken(validRaw, prismaMock, now)).status,
      "valid",
    );
  });

  it("resets password, revokes all old sessions, clears cookies, and blocks token reuse", async () => {
    const rawToken = randomBytes(32).toString("hex");
    const now = Date.now();
    const { prismaMock, users, tokens, sessions } = createMockPrisma({
      users: [
        {
          id: "u1",
          name: "Budi",
          email: "budi@example.com",
          passwordHash: "scrypt:oldhash",
          isActive: true,
        },
      ],
      tokens: [
        {
          id: "t1",
          tokenHash: hashResetToken(rawToken),
          userId: "u1",
          createdAt: new Date(now - 60_000),
          expiresAt: new Date(now + 20 * 60_000),
          usedAt: null,
        },
      ],
      sessions: [
        { id: "s1", userId: "u1", revokedAt: null },
        { id: "s2", userId: "u1", revokedAt: null },
      ],
    });

    const res = await handleResetPassword(
      jsonRequest("https://poliran.polri.go.id/api/auth/reset-password", {
        token: rawToken,
        password: "NewPassword123",
        passwordConfirm: "NewPassword123",
      }),
      {
        prismaClient: prismaMock,
        now: () => now,
        nodeEnv: "production",
      },
    );

    assert.equal(res.status, 200);
    assert.equal(
      await verifyPassword("NewPassword123", users[0].passwordHash),
      true,
    );
    assert.ok(tokens[0].usedAt instanceof Date);
    assert.ok(sessions.every((s) => s.revokedAt instanceof Date));

    const setCookies = res.headers.getSetCookie();
    assert.ok(setCookies.some((c) => c.startsWith("poliran_session=;")));
    assert.ok(setCookies.some((c) => c.startsWith("poliran_session_hash=;")));

    const replay = await handleResetPassword(
      jsonRequest("https://poliran.polri.go.id/api/auth/reset-password", {
        token: rawToken,
        password: "AnotherPassword123",
        passwordConfirm: "AnotherPassword123",
      }),
      {
        prismaClient: prismaMock,
        now: () => now,
        nodeEnv: "production",
      },
    );
    assert.equal(replay.status, 400);
    const replayBody = await replay.json();
    assert.equal(replayBody.code, "TOKEN_USED");
  });

  it("allows only one concurrent reset request to claim the same token", async () => {
    const rawToken = randomBytes(32).toString("hex");
    const now = Date.now();
    const { prismaMock } = createMockPrisma({
      users: [
        {
          id: "u1",
          name: "Budi",
          email: "budi@example.com",
          passwordHash: "scrypt:oldhash",
          isActive: true,
        },
      ],
      tokens: [
        {
          id: "t1",
          tokenHash: hashResetToken(rawToken),
          userId: "u1",
          createdAt: new Date(now - 60_000),
          expiresAt: new Date(now + 20 * 60_000),
          usedAt: null,
        },
      ],
    });

    const [resA, resB] = await Promise.all([
      handleResetPassword(
        jsonRequest(
          "https://poliran.polri.go.id/api/auth/reset-password",
          {
            token: rawToken,
            password: "FirstPassword123",
            passwordConfirm: "FirstPassword123",
          },
          { "x-real-ip": "198.51.100.10" },
        ),
        { prismaClient: prismaMock, now: () => now, nodeEnv: "production" },
      ),
      handleResetPassword(
        jsonRequest(
          "https://poliran.polri.go.id/api/auth/reset-password",
          {
            token: rawToken,
            password: "SecondPassword123",
            passwordConfirm: "SecondPassword123",
          },
          { "x-real-ip": "198.51.100.11" },
        ),
        { prismaClient: prismaMock, now: () => now, nodeEnv: "production" },
      ),
    ]);

    const statuses = [resA.status, resB.status].sort((a, b) => a - b);
    assert.deepEqual(statuses, [200, 400]);
  });

  it("rejects expired tokens, invalid passwords, and excessive reset attempts", async () => {
    const expiredRaw = randomBytes(32).toString("hex");
    const validRaw = randomBytes(32).toString("hex");
    const now = Date.now();
    const { prismaMock } = createMockPrisma({
      users: [
        {
          id: "u1",
          name: "Budi",
          email: "budi@example.com",
          passwordHash: "scrypt:oldhash",
          isActive: true,
        },
      ],
      tokens: [
        {
          id: "t-exp",
          tokenHash: hashResetToken(expiredRaw),
          userId: "u1",
          createdAt: new Date(now - 40 * 60_000),
          expiresAt: new Date(now - 10 * 60_000),
          usedAt: null,
        },
        {
          id: "t-val",
          tokenHash: hashResetToken(validRaw),
          userId: "u1",
          createdAt: new Date(now - 60_000),
          expiresAt: new Date(now + 20 * 60_000),
          usedAt: null,
        },
      ],
    });

    const expiredRes = await handleResetPassword(
      jsonRequest("https://poliran.polri.go.id/api/auth/reset-password", {
        token: expiredRaw,
        password: "NewPassword123",
        passwordConfirm: "NewPassword123",
      }),
      { prismaClient: prismaMock, now: () => now, nodeEnv: "production" },
    );
    assert.equal(expiredRes.status, 400);
    assert.equal((await expiredRes.json()).code, "TOKEN_EXPIRED");

    const weakRes = await handleResetPassword(
      jsonRequest("https://poliran.polri.go.id/api/auth/reset-password", {
        token: validRaw,
        password: "weak",
        passwordConfirm: "weak",
      }),
      { prismaClient: prismaMock, now: () => now, nodeEnv: "production" },
    );
    assert.equal(weakRes.status, 400);
    assert.equal((await weakRes.json()).code, "VALIDATION_ERROR");

    for (let i = 0; i < 5; i++) {
      const r = await handleResetPassword(
        jsonRequest("https://poliran.polri.go.id/api/auth/reset-password", {
          token: validRaw,
          password: "weak",
          passwordConfirm: "weak",
        }),
        { prismaClient: prismaMock, now: () => now, nodeEnv: "production" },
      );
      if (i < 4) assert.equal(r.status, 400);
      else assert.equal(r.status, 429);
    }
  });

  it("blocks dev fallback in production when SMTP is unset and enables it only in development", async () => {
    const { prismaMock } = createMockPrisma({
      users: [
        {
          id: "u1",
          name: "Budi",
          email: "budi@example.com",
          passwordHash: "scrypt:old",
          isActive: true,
        },
      ],
    });

    const prodRes = await handleForgotPassword(
      jsonRequest("https://poliran.polri.go.id/api/auth/forgot-password", {
        email: "budi@example.com",
      }),
      {
        prismaClient: prismaMock,
        emailConfigured: () => false,
        nodeEnv: "production",
      },
    );
    assert.equal(prodRes.status, 503);

    resetInMemoryRateLimitsForTest();
    const devRes = await handleForgotPassword(
      jsonRequest("http://localhost:3000/api/auth/forgot-password", {
        email: "budi@example.com",
      }),
      {
        prismaClient: prismaMock,
        emailConfigured: () => false,
        nodeEnv: "development",
      },
    );
    assert.equal(devRes.status, 200);
    const devBody = await devRes.json();
    assert.match(devBody.devResetUrl, /^http:\/\/localhost:3000\/reset-sandi\?token=[a-f0-9]{64}$/);
  });
});

describe("Password reset OTP", () => {
  let prevAppUrl: string | undefined;

  beforeEach(() => {
    resetInMemoryRateLimitsForTest();
    prevAppUrl = process.env.APP_URL;
    process.env.APP_URL = "https://poliran.polri.go.id";
  });

  afterEach(() => {
    if (prevAppUrl === undefined) {
      delete process.env.APP_URL;
    } else {
      process.env.APP_URL = prevAppUrl;
    }
  });

  it("mengirim OTP 6 digit lewat email dan menyimpannya sebagai hash", async () => {
    const { prismaMock, otps } = createMockPrisma({
      users: [
        {
          id: "u1",
          name: "Budi",
          email: "budi@example.com",
          passwordHash: "scrypt:old",
          isActive: true,
        },
      ],
    });
    const sent: { to: string; otpCode?: string }[] = [];

    const res = await handleForgotPassword(
      jsonRequest(
        "https://poliran.polri.go.id/api/auth/forgot-password",
        { email: "budi@example.com" },
        { "x-real-ip": "198.51.100.10" },
      ),
      {
        prismaClient: prismaMock,
        emailConfigured: () => true,
        sendEmail: async (payload) => {
          sent.push({ to: payload.to, otpCode: payload.otpCode });
        },
        nodeEnv: "production",
      },
    );

    assert.equal(res.status, 200);
    assert.equal(sent.length, 1);
    assert.match(sent[0].otpCode ?? "", /^\d{6}$/);
    assert.equal(otps.length, 1);
    assert.equal(otps[0].otpHash, hashPasswordOtp(sent[0].otpCode ?? "", "budi@example.com"));
    assert.notEqual(otps[0].otpHash, sent[0].otpCode);
    assert.ok(
      otps[0].expiresAt.getTime() - otps[0].createdAt.getTime() >= PASSWORD_RESET_OTP_TTL_MS - 1000,
    );
  });

  it("menolak OTP salah (attempt naik) lalu menerima OTP benar, menghanguskan sesi, dan menolak replay", async () => {
    const { prismaMock, users, sessions, otps } = createMockPrisma({
      users: [
        {
          id: "u1",
          name: "Budi",
          email: "budi@example.com",
          passwordHash: "scrypt:old",
          isActive: true,
        },
      ],
      sessions: [{ id: "s1", userId: "u1", revokedAt: null }],
      otps: [
        {
          id: "otp1",
          userId: "u1",
          otpHash: hashPasswordOtp("123456", "budi@example.com"),
          attempts: 0,
          expiresAt: new Date(Date.now() + 10 * 60_000),
          consumedAt: null,
          createdAt: new Date(),
        },
      ],
    });

    const wrong = await handleResetPassword(
      jsonRequest("https://poliran.polri.go.id/api/auth/reset-password", {
        email: "budi@example.com",
        otp: "654321",
        password: "BaruPassword123",
        passwordConfirm: "BaruPassword123",
      }),
      { prismaClient: prismaMock, nodeEnv: "production" },
    );
    assert.equal(wrong.status, 400);
    const wrongBody = await wrong.json();
    assert.equal(wrongBody.code, "OTP_INVALID");
    assert.match(wrongBody.error, /Sisa percobaan: 4/);
    assert.equal(otps[0].attempts, 1);
    assert.equal(users[0].passwordHash, "scrypt:old");

    const ok = await handleResetPassword(
      jsonRequest("https://poliran.polri.go.id/api/auth/reset-password", {
        email: "budi@example.com",
        otp: "123456",
        password: "BaruPassword123",
        passwordConfirm: "BaruPassword123",
      }),
      { prismaClient: prismaMock, nodeEnv: "production" },
    );
    assert.equal(ok.status, 200);
    assert.equal(await verifyPassword("BaruPassword123", users[0].passwordHash), true);
    assert.ok(otps[0].consumedAt instanceof Date);
    assert.ok(sessions.every((s) => s.revokedAt instanceof Date));

    const replay = await handleResetPassword(
      jsonRequest("https://poliran.polri.go.id/api/auth/reset-password", {
        email: "budi@example.com",
        otp: "123456",
        password: "PasswordLain123",
        passwordConfirm: "PasswordLain123",
      }),
      { prismaClient: prismaMock, nodeEnv: "production" },
    );
    assert.equal(replay.status, 400);
    assert.equal((await replay.json()).code, "OTP_INVALID");
  });

  it("menolak OTP kedaluwarsa", async () => {
    const { prismaMock } = createMockPrisma({
      users: [
        {
          id: "u1",
          name: "Budi",
          email: "budi@example.com",
          passwordHash: "scrypt:old",
          isActive: true,
        },
      ],
      otps: [
        {
          id: "otp1",
          userId: "u1",
          otpHash: hashPasswordOtp("123456", "budi@example.com"),
          attempts: 0,
          expiresAt: new Date(Date.now() - 60_000),
          consumedAt: null,
          createdAt: new Date(Date.now() - 11 * 60_000),
        },
      ],
    });

    const res = await handleResetPassword(
      jsonRequest("https://poliran.polri.go.id/api/auth/reset-password", {
        email: "budi@example.com",
        otp: "123456",
        password: "BaruPassword123",
        passwordConfirm: "BaruPassword123",
      }),
      { prismaClient: prismaMock, nodeEnv: "production" },
    );
    assert.equal(res.status, 400);
    assert.equal((await res.json()).code, "OTP_EXPIRED");
  });

  it("mode dev tanpa SMTP mengembalikan devOtpCode yang cocok dengan hash tersimpan", async () => {
    const { prismaMock, otps } = createMockPrisma({
      users: [
        {
          id: "u1",
          name: "Budi",
          email: "budi@example.com",
          passwordHash: "scrypt:old",
          isActive: true,
        },
      ],
    });

    const res = await handleForgotPassword(
      jsonRequest("http://localhost:3000/api/auth/forgot-password", {
        email: "budi@example.com",
      }),
      {
        prismaClient: prismaMock,
        emailConfigured: () => false,
        nodeEnv: "development",
      },
    );
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.match(body.devOtpCode, /^\d{6}$/);
    assert.equal(otps.length, 1);
    assert.equal(otps[0].otpHash, hashPasswordOtp(body.devOtpCode, "budi@example.com"));
  });
});
