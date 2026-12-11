import { cookies } from "next/headers";
import { getSessionUserFromCookieValues } from "@/lib/auth";

/**
 * Resolves the logged-in user from the session cookies, using the same
 * lookup as /api/auth/me. Returns null when there is no active session.
 */
export async function getSessionUser() {
  const cookieStore = await cookies();
  return getSessionUserFromCookieValues({
    token: cookieStore.get("poliran_session")?.value ?? null,
    legacyHash: cookieStore.get("poliran_session_hash")?.value ?? null,
  });
}
