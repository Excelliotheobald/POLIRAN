import { createHash } from "node:crypto";
import { prisma } from "@/lib/prisma";

export const SESSION_COOKIE = "poliran_session";
export const LEGACY_SESSION_HASH_COOKIE = "poliran_session_hash";

function readCookie(request: Request, name: string) {
  const header = request.headers.get("cookie");
  if (!header) return null;
  const item = header.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${name}=`));
  return item ? decodeURIComponent(item.slice(name.length + 1)) : null;
}

export function hashSessionToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function getSessionCookie(request: Request) {
  return { token: readCookie(request, SESSION_COOKIE), legacyHash: readCookie(request, LEGACY_SESSION_HASH_COOKIE) };
}

export async function getSessionUserFromCookieValues({ token, legacyHash }: { token: string | null; legacyHash: string | null }) {
  const tokenHash = token ? hashSessionToken(token) : legacyHash;
  if (!tokenHash) return null;

  const session = await prisma.session.findFirst({
    where: { tokenHash, expiresAt: { gt: new Date() }, revokedAt: null, user: { isActive: true } },
    include: { user: { select: {
      id: true, name: true, email: true, phone: true, role: true, isActive: true,
      jobSeekerProfile: { select: {
        id: true, nik: true, provinsi: true, kota: true, district: true, village: true,
        rt: true, rw: true, address: true, educationLevel: true, educationMajor: true,
        skills: true, interests: true, desiredWorkField: true, employmentStatus: true,
        jobSeekingStatus: true, photoUrl: true, ktpFileName: true, ktpFileUrl: true, updatedAt: true,
      } },
      companyProfile: { select: { displayName: true, officialName: true, logoImage: true } },
    } } },
  });

  if (!session) return null;
  await prisma.session.update({ where: { id: session.id }, data: { lastUsedAt: new Date() } });
  return session.user;
}

export async function getSessionUser(request: Request) {
  return getSessionUserFromCookieValues(getSessionCookie(request));
}
