const PROVINCE_CODES = new Set([
  "11", "12", "13", "14", "15", "16", "17", "18", "19", "21",
  "31", "32", "33", "34", "35", "36",
  "51", "52", "53",
  "61", "62", "63", "64", "65",
  "71", "72", "73", "74", "75", "76",
  "81", "82",
  "91", "92", "93", "94", "95", "96",
]);

export type NikValidation =
  | { valid: true; provinceCode: string; birthDate: Date; gender: "male" | "female" }
  | { valid: false; error: string };

/**
 * Validates a 16-digit NIK structurally: province/regency/district codes,
 * birth date (including the female +40 day encoding and 1900s/2000s year
 * pivot), without checking against any external registry.
 */
export function validateNik(raw: string, now: Date = new Date()): NikValidation {
  const nik = raw.replace(/\D/g, "");
  if (nik.length !== 16) {
    return { valid: false, error: "NIK harus 16 digit." };
  }

  // Obvious placeholder patterns (1111111111111111, 12121212…, dst.) are
  // structurally plausible but never real issued numbers.
  for (const period of [1, 2, 4, 8]) {
    if (nik.slice(0, period).repeat(16 / period) === nik) {
      return { valid: false, error: "NIK terdeteksi sebagai nomor contoh. Masukkan NIK asli Anda." };
    }
  }
  if (nik.slice(12) === "0000") {
    return { valid: false, error: "Nomor urut pada NIK tidak valid." };
  }

  const provinceCode = nik.slice(0, 2);
  if (!PROVINCE_CODES.has(provinceCode)) {
    return { valid: false, error: "Kode provinsi pada NIK tidak valid." };
  }

  const regencyCode = nik.slice(2, 4);
  const districtCode = nik.slice(4, 6);
  if (regencyCode === "00" || districtCode === "00") {
    return { valid: false, error: "Kode wilayah NIK tidak valid." };
  }

  const rawDay = Number.parseInt(nik.slice(6, 8), 10);
  const month = Number.parseInt(nik.slice(8, 10), 10);
  const twoDigitYear = Number.parseInt(nik.slice(10, 12), 10);
  const female = rawDay > 40;
  const day = female ? rawDay - 40 : rawDay;

  if (day < 1 || day > 31 || month < 1 || month > 12) {
    return { valid: false, error: "Format tanggal lahir NIK tidak valid." };
  }

  const pivot = now.getFullYear() % 100;
  const fullYear = twoDigitYear <= pivot ? 2000 + twoDigitYear : 1900 + twoDigitYear;
  const birthDate = new Date(Date.UTC(fullYear, month - 1, day));
  if (
    birthDate.getUTCFullYear() !== fullYear ||
    birthDate.getUTCMonth() !== month - 1 ||
    birthDate.getUTCDate() !== day
  ) {
    return { valid: false, error: "Format tanggal lahir NIK tidak valid." };
  }

  if (birthDate.getTime() > now.getTime()) {
    return { valid: false, error: "Tanggal lahir pada NIK berada di masa depan." };
  }

  return { valid: true, provinceCode, birthDate, gender: female ? "female" : "male" };
}
