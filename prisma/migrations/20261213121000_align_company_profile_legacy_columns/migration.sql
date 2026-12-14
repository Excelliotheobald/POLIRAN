-- Selaraskan kolom legacy company_profiles yang sudah ada di database
-- dengan Prisma schema (companyName NOT NULL, address, npwp).

ALTER TABLE "company_profiles" ADD COLUMN IF NOT EXISTS "companyName" TEXT;
ALTER TABLE "company_profiles" ADD COLUMN IF NOT EXISTS "address" TEXT;
ALTER TABLE "company_profiles" ADD COLUMN IF NOT EXISTS "npwp" TEXT;

UPDATE "company_profiles"
SET "companyName" = "displayName"
WHERE "companyName" IS NULL;

ALTER TABLE "company_profiles" ALTER COLUMN "companyName" SET NOT NULL;
