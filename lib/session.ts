import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

/**
 * Resolves the logged-in user from the session cookies, using the same
 * lookup as /api/auth/me. Returns null when there is no active session.
 */
export async function getSessionUser() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("poliran_session")?.value;
  const sessionHash = cookieStore.get("poliran_session_hash")?.value;
  if (!sessionToken || !sessionHash) return null;

  const session = await prisma.session.findFirst({
    where: {
      tokenHash: sessionHash,
      expiresAt: { gt: new Date() },
      revokedAt: null,
    },
    select: {
      user: {
        select: { id: true, name: true, role: true, isActive: true },
      },
    },
  });

  if (!session || !session.user.isActive) return null;
  return session.user;
}
