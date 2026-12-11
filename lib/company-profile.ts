export type CompanyProfileRecord = {
  displayName: string;
  officialName: string;
  legalEntity: string | null;
  sector: string;
  employeeCount: string | null;
  foundedYear: string | null;
  city: string;
  province: string;
  fullAddress: string;
  websiteUrl: string | null;
  companyDescription: string;
  cultureDescription: string | null;
  cultureValues: string[];
  logoImage: string | null;
  coverImage: string | null;
  updatedAt: Date;
};

export function isCompanyProfileComplete(profile: CompanyProfileRecord | null | undefined) {
  return Boolean(
    profile &&
      profile.displayName.trim() &&
      profile.officialName.trim() &&
      profile.sector.trim() &&
      profile.city.trim() &&
      profile.province.trim() &&
      profile.fullAddress.trim() &&
      profile.companyDescription.trim().length >= 80,
  );
}
