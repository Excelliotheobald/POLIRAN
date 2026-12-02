import { Suspense } from "react";
import type { Metadata } from "next";
import AuthRecoveryShell from "@/components/AuthRecoveryShell";
import { inspectResetToken } from "@/lib/password-reset-service";
import ResetPasswordForm, {
  ResetTokenErrorState,
} from "./reset-password-form";

export const metadata: Metadata = {
  title: "Reset Kata Sandi | POLIRAN",
  description: "Buat kata sandi baru untuk akun POLIRAN Anda.",
  referrer: "no-referrer",
  robots: { index: false, follow: false },
};

type ResetPasswordPageProps = {
  searchParams: Promise<{ token?: string | string[] }>;
};

export default function ResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  return (
    <AuthRecoveryShell backHref="/login" backLabel="Kembali ke masuk">
      <Suspense fallback={<CheckingLink />}>
        <ResetLinkContent searchParams={searchParams} />
      </Suspense>
    </AuthRecoveryShell>
  );
}

async function ResetLinkContent({ searchParams }: ResetPasswordPageProps) {
  const params = await searchParams;
  const rawToken = params.token;
  const token = (Array.isArray(rawToken) ? rawToken[0] : rawToken)?.trim() ?? "";

  if (!token) {
    return <ResetTokenErrorState status="invalid" />;
  }

  const inspection = await inspectResetToken(token);
  if (inspection.status !== "valid") {
    return <ResetTokenErrorState status={inspection.status} />;
  }

  return <ResetPasswordForm token={token} />;
}

function CheckingLink() {
  return (
    <div
      className="flex flex-col items-center text-center py-8"
      role="status"
    >
      <div className="w-8 h-8 border-4 border-[#132238] border-t-transparent rounded-full animate-spin" />
      <p className="mt-4 text-sm text-slate-600">Memeriksa tautan reset...</p>
    </div>
  );
}
