DO $$
BEGIN
    CREATE TYPE "JobStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'CLOSED', 'EXPIRED');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS "company_profiles" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "officialName" TEXT NOT NULL,
    "legalEntity" TEXT,
    "sector" TEXT NOT NULL,
    "employeeCount" TEXT,
    "foundedYear" TEXT,
    "city" TEXT NOT NULL,
    "province" TEXT NOT NULL,
    "fullAddress" TEXT NOT NULL,
    "websiteUrl" TEXT,
    "companyDescription" TEXT NOT NULL,
    "cultureDescription" TEXT,
    "cultureValues" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "logoImage" TEXT,
    "coverImage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "company_profiles_pkey" PRIMARY KEY ("id")
);

-- Branch lowongan sebelumnya sudah membuat company_profiles dengan kolom
-- yang lebih sedikit. Tambahkan struktur profil baru tanpa menghapus datanya.
ALTER TABLE "company_profiles"
    ADD COLUMN IF NOT EXISTS "displayName" TEXT,
    ADD COLUMN IF NOT EXISTS "officialName" TEXT,
    ADD COLUMN IF NOT EXISTS "legalEntity" TEXT,
    ADD COLUMN IF NOT EXISTS "sector" TEXT,
    ADD COLUMN IF NOT EXISTS "employeeCount" TEXT,
    ADD COLUMN IF NOT EXISTS "foundedYear" TEXT,
    ADD COLUMN IF NOT EXISTS "province" TEXT,
    ADD COLUMN IF NOT EXISTS "fullAddress" TEXT,
    ADD COLUMN IF NOT EXISTS "websiteUrl" TEXT,
    ADD COLUMN IF NOT EXISTS "companyDescription" TEXT,
    ADD COLUMN IF NOT EXISTS "cultureDescription" TEXT,
    ADD COLUMN IF NOT EXISTS "cultureValues" TEXT[] DEFAULT ARRAY[]::TEXT[],
    ADD COLUMN IF NOT EXISTS "logoImage" TEXT,
    ADD COLUMN IF NOT EXISTS "coverImage" TEXT;

UPDATE "company_profiles"
SET
    "displayName" = COALESCE(NULLIF("displayName", ''), NULLIF(to_jsonb("company_profiles")->>'companyName', ''), 'Perusahaan'),
    "officialName" = COALESCE(NULLIF("officialName", ''), NULLIF(to_jsonb("company_profiles")->>'companyName', ''), 'Perusahaan'),
    "sector" = COALESCE(NULLIF("sector", ''), 'Belum ditentukan'),
    "city" = COALESCE(NULLIF("city", ''), 'Belum ditentukan'),
    "province" = COALESCE(NULLIF("province", ''), 'Belum ditentukan'),
    "fullAddress" = COALESCE(NULLIF("fullAddress", ''), NULLIF(to_jsonb("company_profiles")->>'address', ''), 'Belum ditentukan'),
    "companyDescription" = COALESCE(NULLIF("companyDescription", ''), 'Profil perusahaan belum dilengkapi.');

ALTER TABLE "company_profiles"
    ALTER COLUMN "displayName" SET NOT NULL,
    ALTER COLUMN "officialName" SET NOT NULL,
    ALTER COLUMN "sector" SET NOT NULL,
    ALTER COLUMN "city" SET NOT NULL,
    ALTER COLUMN "province" SET NOT NULL,
    ALTER COLUMN "fullAddress" SET NOT NULL,
    ALTER COLUMN "companyDescription" SET NOT NULL;

CREATE TABLE IF NOT EXISTS "job_vacancies" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "subcategory" TEXT,
    "quota" INTEGER NOT NULL,
    "employmentType" TEXT NOT NULL,
    "experienceLevel" TEXT,
    "workSystem" TEXT NOT NULL,
    "province" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "responsibilities" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "education" TEXT,
    "studyField" TEXT,
    "experience" TEXT,
    "documents" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "skills" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "mandatoryRequirements" TEXT,
    "optionalRequirements" TEXT,
    "salaryMode" TEXT NOT NULL,
    "minimumSalary" INTEGER,
    "maximumSalary" INTEGER,
    "fixedSalary" INTEGER,
    "salaryPeriod" TEXT,
    "benefits" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "extraBenefits" TEXT,
    "selectionStages" JSONB NOT NULL DEFAULT '[]'::JSONB,
    "deadline" TIMESTAMP(3),
    "status" "JobStatus" NOT NULL DEFAULT 'DRAFT',
    "publishedAt" TIMESTAMP(3),
    "closedAt" TIMESTAMP(3),
    "viewsCount" INTEGER NOT NULL DEFAULT 0,
    "applicantsCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "job_vacancies_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "job_vacancies"
    ADD COLUMN IF NOT EXISTS "selectionStages" JSONB NOT NULL DEFAULT '[]'::JSONB;

CREATE UNIQUE INDEX IF NOT EXISTS "company_profiles_userId_key" ON "company_profiles"("userId");
CREATE INDEX IF NOT EXISTS "job_vacancies_companyId_status_idx" ON "job_vacancies"("companyId", "status");
CREATE INDEX IF NOT EXISTS "job_vacancies_status_deadline_idx" ON "job_vacancies"("status", "deadline");

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'company_profiles_userId_fkey') THEN
        ALTER TABLE "company_profiles" ADD CONSTRAINT "company_profiles_userId_fkey"
            FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'job_vacancies_companyId_fkey') THEN
        ALTER TABLE "job_vacancies" ADD CONSTRAINT "job_vacancies_companyId_fkey"
            FOREIGN KEY ("companyId") REFERENCES "company_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;
