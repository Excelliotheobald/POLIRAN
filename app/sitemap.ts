import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

function baseUrl() {
  const raw = process.env.APP_URL?.trim() || "http://localhost:3000";
  return raw.replace(/\/$/, "");
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = baseUrl();
  const staticRoutes = [
    "/",
    "/lowongan-pekerjaan",
    "/tentang",
    "/faq",
    "/data-ketenagakerjaan",
    "/syarat-ketentuan",
    "/kebijakan-privasi",
    "/login",
    "/register",
  ].map((path) => ({ url: `${base}${path}` }));

  try {
    const jobs = await prisma.jobVacancy.findMany({
      where: {
        status: "PUBLISHED",
        OR: [{ deadline: null }, { deadline: { gte: new Date() } }],
      },
      select: { id: true, updatedAt: true },
      orderBy: { publishedAt: "desc" },
      take: 1000,
    });
    return [
      ...staticRoutes,
      ...jobs.map((job) => ({
        url: `${base}/lowongan-pekerjaan/${job.id}`,
        lastModified: job.updatedAt,
      })),
    ];
  } catch {
    return staticRoutes;
  }
}
