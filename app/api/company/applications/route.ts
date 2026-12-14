import { NextResponse } from "next/server";
import type { ApplicationStatus } from "@prisma/client";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const VALID_STATUSES: ApplicationStatus[] = [
  "SUBMITTED",
  "REVIEWED",
  "SHORTLISTED",
  "INTERVIEW",
  "ACCEPTED",
  "HIRED",
  "REJECTED",
];

export async function GET(request: Request) {
  const user = await getSessionUser(request);
  if (!user || user.role !== "COMPANY") {
    return NextResponse.json({ error: "Akses perusahaan diperlukan." }, { status: 403 });
  }

  const profile = await prisma.companyProfile.findUnique({ where: { userId: user.id }, select: { id: true } });
  if (!profile) return NextResponse.json({ applications: [], total: 0 }, { headers: { "Cache-Control": "no-store" } });

  const params = new URL(request.url).searchParams;
  const statusParam = params.get("status");
  const jobId = params.get("jobId");
  const status = statusParam && VALID_STATUSES.includes(statusParam as ApplicationStatus)
    ? (statusParam as ApplicationStatus)
    : undefined;

  const applications = await prisma.jobApplication.findMany({
    where: {
      job: { companyId: profile.id },
      ...(status ? { status } : {}),
      ...(jobId ? { jobId } : {}),
    },
    orderBy: { createdAt: "desc" },
    include: {
      applicant: {
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          jobSeekerProfile: {
            select: {
              provinsi: true,
              kota: true,
              educationLevel: true,
              educationMajor: true,
              skills: true,
              interests: true,
              desiredWorkField: true,
              employmentStatus: true,
            },
          },
        },
      },
      job: { select: { id: true, title: true, city: true, status: true } },
    },
  });

  return NextResponse.json(
    { applications, total: applications.length },
    { headers: { "Cache-Control": "no-store" } },
  );
}
