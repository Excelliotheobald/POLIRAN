"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function DashboardRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        const data = await res.json();

        if (data.user) {
          if (data.user.role === "JOB_SEEKER") {
            if (data.user.profileComplete) {
              router.replace("/dashboard/pelamar");
            } else {
              router.replace("/lengkapi-profil");
            }
          } else if (data.user.role === "COMPANY") {
            router.replace("/dashboard/perusahaan");
          } else {
            router.replace("/login");
          }
        } else {
          router.replace("/login");
        }
      } catch {
        router.replace("/login");
      }
    };

    checkAuth();
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f8fafc]">
      <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}
