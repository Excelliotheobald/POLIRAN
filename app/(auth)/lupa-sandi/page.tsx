import type { Metadata } from "next";
import AuthRecoveryShell from "@/components/AuthRecoveryShell";
import ForgotPasswordFlow from "./forgot-password-flow";

export const metadata: Metadata = {
  title: "Lupa Kata Sandi | POLIRAN",
  description:
    "Pulihkan akses akun Pelamar atau Perusahaan POLIRAN melalui tautan reset kata sandi.",
  referrer: "no-referrer",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  return (
    <AuthRecoveryShell backHref="/login" backLabel="Kembali ke masuk">
      <ForgotPasswordFlow />
    </AuthRecoveryShell>
  );
}
