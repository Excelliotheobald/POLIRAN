import { handleForgotPassword } from "@/lib/password-reset-handlers";

export async function POST(request: Request) {
  return handleForgotPassword(request);
}
