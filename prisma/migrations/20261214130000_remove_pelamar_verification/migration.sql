-- DropIndex
DROP INDEX "job_seeker_profiles_verificationStatus_idx";

-- AlterTable
ALTER TABLE "job_seeker_profiles" DROP COLUMN "verificationStatus",
DROP COLUMN "verificationNote",
DROP COLUMN "verifiedAt";

-- DropEnum
DROP TYPE "VerificationStatus";
