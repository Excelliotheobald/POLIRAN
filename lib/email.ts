import nodemailer from "nodemailer";

export type PasswordResetEmailPayload = {
  to: string;
  name: string;
  resetUrl: string;
  expiresInMinutes: number;
  otpCode?: string;
  otpExpiresInMinutes?: number;
};

export function isEmailConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS,
  );
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

export function buildPasswordResetEmailContent({
  name,
  resetUrl,
  expiresInMinutes,
  otpCode,
  otpExpiresInMinutes = 10,
}: Omit<PasswordResetEmailPayload, "to">): {
  subject: string;
  text: string;
  html: string;
} {
  const safeRecipientName = sanitizeHeaderValue(name) || "Pengguna POLIRAN";
  const escapedName = escapeHtml(safeRecipientName);
  const escapedResetUrl = escapeHtml(resetUrl);
  const escapedOtpCode = otpCode ? escapeHtml(otpCode) : "";

  const subject = "Atur ulang kata sandi akun POLIRAN Anda";

  const text = [
    `Halo ${safeRecipientName},`,
    "",
    "Kami menerima permintaan untuk mengatur ulang kata sandi akun POLIRAN Anda.",
    "",
    "Buka tautan berikut untuk membuat kata sandi baru:",
    resetUrl,
    "",
    ...(otpCode
      ? [
          "Atau masukkan kode OTP berikut di halaman Lupa Kata Sandi:",
          otpCode,
          "",
          `Kode OTP berlaku selama ${otpExpiresInMinutes} menit dan hanya dapat digunakan satu kali. Jangan bagikan kode ini kepada siapa pun.`,
          "",
        ]
      : []),
    `Penting: Tautan ini berlaku selama ${expiresInMinutes} menit dan hanya dapat digunakan satu kali.`,
    "Setelah kata sandi baru disimpan, seluruh sesi masuk Anda sebelumnya akan otomatis keluar.",
    "",
    "Jika Anda tidak pernah meminta pengaturan ulang kata sandi, abaikan email ini. Kata sandi akun Anda tidak berubah.",
    "POLIRAN tidak pernah meminta kata sandi atau kredensial Anda melalui email.",
    "",
    "Salam,",
    "Tim POLIRAN (Polisi Peduli Pengangguran)",
  ].join("\n");

  const html = `<!doctype html>
<html lang="id">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(subject)}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#f1f5f9;font-family:'Plus Jakarta Sans',Arial,Helvetica,sans-serif;color:#132238;-webkit-font-smoothing:antialiased;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">
      Tautan atur ulang kata sandi akun POLIRAN Anda berlaku selama ${expiresInMinutes} menit.
    </div>
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#f1f5f9;padding:28px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:560px;background-color:#ffffff;border:1px solid #e2e8f0;border-radius:14px;overflow:hidden;">
            <tr>
              <td style="height:4px;background-color:#ea580c;font-size:0;line-height:0;">&nbsp;</td>
            </tr>
            <tr>
              <td style="background-color:#0f1f38;padding:22px 28px;color:#ffffff;">
                <div style="font-size:18px;font-weight:800;letter-spacing:0.08em;color:#ffffff;">POLIRAN</div>
                <div style="font-size:12px;color:#cbd5e1;margin-top:4px;">Polisi Peduli Pengangguran</div>
              </td>
            </tr>
            <tr>
              <td style="padding:28px 28px 24px 28px;">
                <h1 style="margin:0 0 14px 0;font-size:20px;line-height:1.35;font-weight:700;color:#132238;">
                  Permintaan atur ulang kata sandi
                </h1>
                <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">
                  Halo ${escapedName},
                </p>
                <p style="margin:0 0 22px 0;font-size:15px;line-height:1.6;color:#334155;">
                  Kami menerima permintaan untuk mengatur ulang kata sandi akun POLIRAN Anda. Klik tombol di bawah ini untuk membuat kata sandi baru.
                </p>
                <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 22px 0;">
                  <tr>
                    <td align="center" bgcolor="#132238" style="border-radius:8px;">
                      <a href="${escapedResetUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:14px 24px;font-size:15px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:8px;background-color:#132238;">
                        Buat Kata Sandi Baru
                      </a>
                    </td>
                  </tr>
                </table>
                ${otpCode ? `
                <p style="margin:0 0 10px 0;font-size:13px;line-height:1.55;color:#475569;">
                  Atau masukkan kode OTP berikut di halaman Lupa Kata Sandi:
                </p>
                <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 12px 0;">
                  <tr>
                    <td align="center" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:14px 28px;">
                      <span style="font-size:28px;font-weight:800;letter-spacing:0.35em;color:#132238;">${escapedOtpCode}</span>
                    </td>
                  </tr>
                </table>
                <p style="margin:0 0 20px 0;font-size:13px;line-height:1.55;color:#475569;">
                  Kode OTP berlaku selama <strong>${otpExpiresInMinutes} menit</strong> dan hanya dapat digunakan satu kali. Jangan bagikan kode ini kepada siapa pun.
                </p>` : ""}
                <div style="margin:0 0 20px 0;padding:12px 14px;background-color:#fff7ed;border:1px solid #fed7aa;border-radius:8px;font-size:13px;line-height:1.55;color:#9a3412;">
                  Tautan ini berlaku selama <strong>${expiresInMinutes} menit</strong> dan hanya dapat digunakan satu kali. Setelah kata sandi diperbarui, seluruh sesi masuk sebelumnya akan keluar otomatis.
                </div>
                <p style="margin:0 0 8px 0;font-size:13px;line-height:1.55;color:#475569;">
                  Jika tombol di atas tidak berfungsi, salin dan tempel tautan berikut ke peramban Anda:
                </p>
                <p style="margin:0 0 20px 0;padding:10px 12px;background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;font-size:12px;line-height:1.5;color:#132238;word-break:break-all;">
                  <a href="${escapedResetUrl}" style="color:#132238;text-decoration:underline;">${escapedResetUrl}</a>
                </p>
                <p style="margin:0;font-size:13px;line-height:1.6;color:#475569;">
                  Jika Anda tidak meminta pengaturan ulang kata sandi, abaikan email ini. Kata sandi akun Anda tidak berubah, dan POLIRAN tidak pernah meminta kata sandi Anda melalui email.
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:16px 28px;background-color:#f8fafc;border-top:1px solid #e2e8f0;font-size:12px;line-height:1.5;color:#64748b;">
                Email ini dikirim secara otomatis oleh sistem POLIRAN. Mohon jangan membalas pesan ini jika tidak diperlukan.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { subject, text, html };
}

export async function sendPasswordResetEmail({
  to,
  name,
  resetUrl,
  expiresInMinutes,
  otpCode,
  otpExpiresInMinutes,
}: PasswordResetEmailPayload): Promise<void> {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    throw new Error("SMTP belum dikonfigurasi");
  }

  const port = Number(process.env.SMTP_PORT ?? 587);
  const secure = process.env.SMTP_SECURE === "true" || port === 465;
  const from = sanitizeHeaderValue(
    process.env.SMTP_FROM ?? `POLIRAN <${user}>`,
  );
  const replyTo = process.env.SMTP_REPLY_TO
    ? sanitizeHeaderValue(process.env.SMTP_REPLY_TO)
    : undefined;

  const transporter = nodemailer.createTransport({
    host,
    port: Number.isFinite(port) && port > 0 ? port : 587,
    secure,
    auth: { user, pass },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });

  const { subject, text, html } = buildPasswordResetEmailContent({
    name,
    resetUrl,
    expiresInMinutes,
    otpCode,
    otpExpiresInMinutes,
  });

  await transporter.sendMail({
    from,
    to: sanitizeHeaderValue(to),
    ...(replyTo ? { replyTo } : {}),
    subject,
    text,
    html,
  });
}
