import { NextResponse } from "next/server";
import type { DashboardData } from "@/types/dashboard";

export async function GET() {
  const data: DashboardData = {
    company: {
      name: process.env.NEXT_PUBLIC_COMPANY_NAME ?? "Perusahaan",
      shortName: process.env.NEXT_PUBLIC_COMPANY_SHORT_NAME ?? "Perusahaan",
      tagline:
        process.env.NEXT_PUBLIC_COMPANY_TAGLINE ??
        "Kelola rekrutmen dan talenta Anda bersama POLIRAN.",
      industry: process.env.NEXT_PUBLIC_COMPANY_INDUSTRY ?? "Industri belum diatur",
      location: process.env.NEXT_PUBLIC_COMPANY_LOCATION ?? "Lokasi belum diatur",
      logo: process.env.NEXT_PUBLIC_COMPANY_LOGO ?? "",
    },
    notificationCount: 0,
    navCounts: { lowongan: 0, pelamar: 0, notifikasi: 0 },
    stats: [],
    quickActions: [],
    jobs: [],
    applicants: [],
    candidates: [],
    activities: [],
    events: [],
    performance: [],
    achievements: [],
    team: [],
    resources: [],
    analytics: {
      "7 Bulan": [],
      "30 Hari": [],
      "12 Bulan": [],
    },
  };

  return NextResponse.json(data);
}
