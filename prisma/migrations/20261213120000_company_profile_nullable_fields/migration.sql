-- Profil perusahaan dibuat sebagian saat register (nama + alamat).
-- Kolom berikut baru diisi saat profil dilengkapi, jadi dibuat nullable
-- dan nilai placeholder lama dinormalkan menjadi NULL.

ALTER TABLE "company_profiles" ALTER COLUMN "sector" DROP NOT NULL;
ALTER TABLE "company_profiles" ALTER COLUMN "city" DROP NOT NULL;
ALTER TABLE "company_profiles" ALTER COLUMN "province" DROP NOT NULL;
ALTER TABLE "company_profiles" ALTER COLUMN "companyDescription" DROP NOT NULL;

UPDATE "company_profiles"
SET "sector" = NULL
WHERE "sector" = 'Belum ditentukan';

UPDATE "company_profiles"
SET "city" = NULL
WHERE "city" = 'Belum ditentukan';

UPDATE "company_profiles"
SET "province" = NULL
WHERE "province" = 'Belum ditentukan';

UPDATE "company_profiles"
SET "companyDescription" = NULL
WHERE "companyDescription" LIKE 'Profil perusahaan belum dilengkapi%';
