import { prisma } from "@/lib/prisma";
import {
  hashResetToken,
  isValidResetTokenFormat,
} from "@/lib/password-recovery";

export type ResetTokenInspection =
  | { status: "valid"; expiresAtIso: string }
  | { status: "invalid" }
  | { status: "unavailable" }
  | { status: "used" }
  | { status: "expired" }
  | { status: "server_error" };

type TokenLookupClient = {
  passwordResetToken: {
    findUnique: (args: {
      where: { tokenHash: string };
      select: {
        id: true;
        expiresAt: true;
        usedAt: true;
        user: { select: { isActive: true } };
      };
    }) => Promise<{
      id: string;
      expiresAt: Date;
      usedAt: Date | null;
      user: { isActive: boolean };
    } | null>;
  };
};

export async function inspectResetToken(
  rawToken: string | undefined,
  db: TokenLookupClient = prisma,
  now: Date = new Date(),
): Promise<ResetTokenInspection> {
  const token = rawToken?.trim() ?? "";
  if (!token || !isValidResetTokenFormat(token)) {
    return { status: "invalid" };
  }

  try {
    const record = await db.passwordResetToken.findUnique({
      where: { tokenHash: hashResetToken(token) },
      select: {
        id: true,
        expiresAt: true,
        usedAt: true,
        user: { select: { isActive: true } },
      },
    });

    if (!record || !record.user.isActive) {
      return { status: "unavailable" };
    }

    if (record.usedAt !== null) {
      return { status: "used" };
    }

    if (record.expiresAt.getTime() <= now.getTime()) {
      return { status: "expired" };
    }

    return {
      status: "valid",
      expiresAtIso: record.expiresAt.toISOString(),
    };
  } catch (error) {
    console.error(
      "Inspect reset token error:",
      error instanceof Error ? error.message : "Unknown error",
    );
    return { status: "server_error" };
  }
}
