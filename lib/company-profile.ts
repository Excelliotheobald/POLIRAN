export type CompanyProfileRecord = {
  displayName: string;
  officialName: string;
  legalEntity: string | null;
  sector: string | null;
  employeeCount: string | null;
  foundedYear: string | null;
  city: string | null;
  province: string | null;
  fullAddress: string;
  websiteUrl: string | null;
  companyDescription: string | null;
  cultureDescription: string | null;
  cultureValues: string[];
  logoImage: string | null;
  coverImage: string | null;
  updatedAt: Date;
};

export function resolveCompanyDisplayName(
  profile: { displayName?: string | null; officialName?: string | null } | null | undefined,
  fallback: string,
): string {
  return profile?.displayName?.trim() || profile?.officialName?.trim() || fallback;
}

// Required for completeness: identitas perusahaan (nama tampilan, nama resmi,
// sektor), lokasi (kota, provinsi, alamat lengkap), serta cerita & budaya
// kerja (deskripsi perusahaan dan budaya kerja). Tautan resmi, nilai kerja,
// dan visual merek bersifat opsional.
export function isCompanyProfileComplete(profile: CompanyProfileRecord | null | undefined) {
  return Boolean(
    profile &&
      profile.displayName.trim() &&
      profile.officialName.trim() &&
      profile.sector?.trim() &&
      profile.city?.trim() &&
      profile.province?.trim() &&
      profile.fullAddress.trim() &&
      (profile.companyDescription?.trim().length ?? 0) >= 80 &&
      profile.cultureDescription?.trim(),
  );
}
