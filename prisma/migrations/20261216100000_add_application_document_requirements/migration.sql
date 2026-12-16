DO $$
BEGIN
    CREATE TYPE "DocumentRequirement" AS ENUM ('OPTIONAL', 'REQUIRED');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE "job_vacancies"
    ADD COLUMN IF NOT EXISTS "cvRequirement" "DocumentRequirement" NOT NULL DEFAULT 'REQUIRED',
    ADD COLUMN IF NOT EXISTS "portfolioRequirement" "DocumentRequirement" NOT NULL DEFAULT 'REQUIRED';

ALTER TABLE "job_applications"
    ADD COLUMN IF NOT EXISTS "cvFileName" TEXT,
    ADD COLUMN IF NOT EXISTS "cvFileUrl" TEXT,
    ADD COLUMN IF NOT EXISTS "portfolioFileName" TEXT,
    ADD COLUMN IF NOT EXISTS "portfolioFileUrl" TEXT;
