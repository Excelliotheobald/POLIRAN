CREATE TYPE "JobStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'CLOSED', 'EXPIRED');

CREATE TABLE "company_profiles" (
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

CREATE TABLE "job_vacancies" (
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

CREATE UNIQUE INDEX "company_profiles_userId_key" ON "company_profiles"("userId");
CREATE INDEX "job_vacancies_companyId_status_idx" ON "job_vacancies"("companyId", "status");
CREATE INDEX "job_vacancies_status_deadline_idx" ON "job_vacancies"("status", "deadline");

ALTER TABLE "company_profiles" ADD CONSTRAINT "company_profiles_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "job_vacancies" ADD CONSTRAINT "job_vacancies_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "company_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
