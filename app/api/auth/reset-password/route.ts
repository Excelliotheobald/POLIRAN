import { handleResetPassword } from "@/lib/password-reset-handlers";

export async function POST(request: Request) {
  return handleResetPassword(request);
}
