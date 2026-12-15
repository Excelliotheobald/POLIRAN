import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { isCompanyProfileComplete } from "@/lib/company-profile";
import { prisma } from "@/lib/prisma";

function unauthorized() {
  return NextResponse.json({ error: "Sesi perusahaan tidak ditemukan." }, { status: 401 });
}

export async function GET(request: Request) {
  const sessionUser = await getSessionUser(request);
  if (!sessionUser || sessionUser.role !== "COMPANY") return unauthorized();

  const profile = await prisma.companyProfile.findUnique({ where: { userId: sessionUser.id } });
  return NextResponse.json({ profile, isComplete: isCompanyProfileComplete(profile) }, { headers: { "Cache-Control": "no-store" } });
}

export async function PATCH(request: Request) {
  const sessionUser = await getSessionUser(request);
  if (!sessionUser || sessionUser.role !== "COMPANY") return unauthorized();

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }

  if ("displayName" in body && (typeof body.displayName !== "string" || !body.displayName.trim())) {
    return NextResponse.json({ error: "Nama tampilan perusahaan wajib diisi." }, { status: 400 });
  }

  const current = await prisma.companyProfile.findUnique({ where: { userId: sessionUser.id } });
  // A key present in the body wins even when null/empty (so clearing a field
  // or removing the logo actually sticks); only absent keys keep the stored value.
  const text = (key: string) => {
    if (key in body) return typeof body[key] === "string" ? body[key]!.trim() : "";
    const stored = current?.[key as keyof typeof current];
    return typeof stored === "string" ? stored : "";
  };
  const array = Array.isArray(body.cultureValues) ? body.cultureValues.filter((value): value is string => typeof value === "string").map((value) => value.trim()).filter(Boolean).slice(0, 6) : current?.cultureValues ?? [];

  try {
    const profile = await prisma.companyProfile.upsert({
    where: { userId: sessionUser.id },
    create: {
      userId: sessionUser.id, companyName: text("displayName"), address: text("fullAddress") || null, npwp: text("npwp") || null,
      displayName: text("displayName"), officialName: text("officialName"),
      legalEntity: text("legalEntity") || null, sector: text("sector") || null, employeeCount: text("employeeCount") || null,
      foundedYear: text("foundedYear") || null, city: text("city") || null, province: text("province") || null, fullAddress: text("fullAddress"),
      websiteUrl: text("websiteUrl") || null, companyDescription: text("companyDescription") || null, cultureDescription: text("cultureDescription") || null,
      cultureValues: array, logoImage: text("logoImage") || null, coverImage: text("coverImage") || null,
    },
    update: {
      companyName: text("displayName"), address: text("fullAddress") || null, npwp: text("npwp") || null,
      displayName: text("displayName"), officialName: text("officialName"), legalEntity: text("legalEntity") || null,
      sector: text("sector") || null, employeeCount: text("employeeCount") || null, foundedYear: text("foundedYear") || null,
      city: text("city") || null, province: text("province") || null, fullAddress: text("fullAddress"), websiteUrl: text("websiteUrl") || null,
      companyDescription: text("companyDescription") || null, cultureDescription: text("cultureDescription") || null,
      cultureValues: array, logoImage: text("logoImage") || null, coverImage: text("coverImage") || null,
    },
    });

    return NextResponse.json({ profile }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Company profile save error:", error);
    return NextResponse.json({ error: "Profil perusahaan gagal disimpan. Silakan coba lagi." }, { status: 500 });
  }
}
