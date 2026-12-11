import type { Metadata } from "next";
import DashboardLayout from "@/app/dashboard/layout";

export const metadata: Metadata = {
  title: "Profil Perusahaan | POLIRAN",
};

export default function CompanyProfileLayout({ children }: { children: React.ReactNode }) {
  return <DashboardLayout>{children}</DashboardLayout>;
}
