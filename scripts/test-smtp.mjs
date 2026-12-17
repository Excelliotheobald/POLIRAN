// Uji pengiriman SMTP untuk email OTP POLIRAN.
// Pakai: node scripts/test-smtp.mjs alamat@tujuan.com
// Membaca SMTP_* dari .env (dotenv). Tanpa argumen, email uji dikirim ke SMTP_USER sendiri.
import "dotenv/config";
import nodemailer from "nodemailer";

const host = process.env.SMTP_HOST?.trim();
const user = process.env.SMTP_USER?.trim();
const pass = process.env.SMTP_PASS;

if (!host || !user || !pass) {
  console.error(
    "SMTP belum lengkap. Isi SMTP_HOST, SMTP_USER, dan SMTP_PASS di .env dulu (lihat .env.example).",
  );
  process.exit(1);
}

const port = Number(process.env.SMTP_PORT ?? 587);
const secure = process.env.SMTP_SECURE === "true" || port === 465;
const from = (process.env.SMTP_FROM ?? `POLIRAN <${user}>`).replace(/[\r\n]+/g, " ").trim() || `POLIRAN <${user}>`;
const to = (process.argv[2] ?? user).replace(/[\r\n]+/g, " ").trim();

const transporter = nodemailer.createTransport({
  host,
  port: Number.isFinite(port) && port > 0 ? port : 587,
  secure,
  auth: { user, pass },
  connectionTimeout: 10_000,
  greetingTimeout: 10_000,
  socketTimeout: 15_000,
});

try {
  await transporter.verify();
  console.log(`Koneksi SMTP ${host}:${port} OK sebagai ${user}`);
} catch (error) {
  console.error("Verifikasi SMTP gagal:", error instanceof Error ? error.message : error);
  process.exit(1);
}

const info = await transporter.sendMail({
  from,
  to,
  subject: "Tes SMTP POLIRAN — OTP reset kata sandi",
  text: [
    "Halo,",
    "",
    "Ini email uji konfigurasi SMTP POLIRAN.",
    "Jika Anda menerima pesan ini, pengiriman OTP reset kata sandi sudah siap dipakai.",
    "",
    "Contoh kode OTP: 253096 (hanya contoh, tidak berlaku).",
  ].join("\n"),
  html: "<p>Halo,</p><p>Ini email uji konfigurasi SMTP POLIRAN.</p><p>Jika Anda menerima pesan ini, pengiriman OTP reset kata sandi sudah siap dipakai.</p>",
});

console.log(`Email uji terkirim ke ${to} (messageId: ${info.messageId})`);
const preview = nodemailer.getTestMessageUrl(info);
if (preview) console.log(`Pratinjau: ${preview}`);
