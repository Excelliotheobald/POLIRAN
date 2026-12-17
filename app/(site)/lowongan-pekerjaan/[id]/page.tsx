export const instant = false;

import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import JobDetailClient from "./_components/JobDetailClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  try {
    const job = await prisma.jobVacancy.findFirst({
      where: { id },
      select: {
        title: true,
        city: true,
        category: true,
        description: true,
        company: { select: { displayName: true } },
      },
    });
    if (!job) {
      return { title: "Lowongan Tidak Ditemukan | POLIRAN" };
    }
    return {
      title: `${job.title} di ${job.company.displayName} | POLIRAN`,
      description: `Lowongan ${job.title} (${job.category}) di ${job.city} oleh ${job.company.displayName}. ${job.description.slice(0, 140)}`,
    };
  } catch {
    return { title: "Detail Lowongan | POLIRAN" };
  }
}

export default async function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <JobDetailClient id={id} />;
}
