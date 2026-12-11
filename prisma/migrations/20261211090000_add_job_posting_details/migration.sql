-- AlterTable
ALTER TABLE "job_postings" ALTER COLUMN "level" DROP NOT NULL;

-- AlterTable
ALTER TABLE "job_postings"
    ADD COLUMN "education" TEXT,
    ADD COLUMN "studyField" TEXT,
    ADD COLUMN "experience" TEXT,
    ADD COLUMN "requiredDocuments" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    ADD COLUMN "requirements" TEXT,
    ADD COLUMN "preferredQualifications" TEXT,
    ADD COLUMN "extraBenefits" TEXT,
    ADD COLUMN "selectionStages" JSONB NOT NULL DEFAULT '[]'::JSONB;
