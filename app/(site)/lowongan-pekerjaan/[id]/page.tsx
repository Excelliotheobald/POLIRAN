export const instant = false;

import JobDetailClient from "./_components/JobDetailClient";

export default async function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <JobDetailClient id={id} />;
}
