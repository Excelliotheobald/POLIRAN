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

// Completeness requires identitas perusahaan and lokasi only; cerita &
// budaya kerja, tautan resmi, nilai kerja, and visual merek are optional.
export function isCompanyProfileComplete(
  profile:
    | {
        displayName: string;
        officialName: string;
        fullAddress: string;
        sector?: string | null;
        city?: string | null;
        province?: string | null;
      }
    | null
    | undefined,
) {
  return Boolean(
    profile &&
      profile.displayName.trim() &&
      profile.officialName.trim() &&
      profile.sector?.trim() &&
      profile.city?.trim() &&
      profile.province?.trim() &&
      profile.fullAddress.trim(),
  );
}
