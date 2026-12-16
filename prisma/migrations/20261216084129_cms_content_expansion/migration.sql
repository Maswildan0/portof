/*
  Warnings:

  - Added the required column `altText` to the `GalleryItem` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "Project_publication_visibility_featured_displayOrder_idx";

-- DropIndex
DROP INDEX "Section_enabled_displayOrder_idx";

-- DropIndex
DROP INDEX "Technology_status_visibility_featured_displayOrder_idx";

-- AlterTable
ALTER TABLE "Achievement" ADD COLUMN     "recognitionLevel" TEXT,
ADD COLUMN     "supportingDocuments" JSONB;

-- AlterTable
ALTER TABLE "Certification" ADD COLUMN     "certificatePdfUrl" TEXT,
ADD COLUMN     "neverExpires" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "organizationLogoUrl" TEXT;

-- AlterTable
ALTER TABLE "Education" ADD COLUMN     "achievements" TEXT,
ADD COLUMN     "faculty" TEXT,
ADD COLUMN     "graduationDate" TIMESTAMP(3),
ADD COLUMN     "maximumGpa" TEXT,
ADD COLUMN     "quote" TEXT,
ADD COLUMN     "startDate" TIMESTAMP(3),
ADD COLUMN     "studyProgram" TEXT;

-- AlterTable
ALTER TABLE "Experience" ADD COLUMN     "achievements" TEXT,
ADD COLUMN     "description" TEXT,
ADD COLUMN     "documentationUrl" TEXT,
ADD COLUMN     "location" TEXT;

-- AlterTable
ALTER TABLE "ExpertiseCategory" ADD COLUMN     "iconSlug" TEXT;

-- AlterTable
ALTER TABLE "GalleryItem" ADD COLUMN     "altText" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "description" TEXT,
ADD COLUMN     "eventName" TEXT,
ADD COLUMN     "featured" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "focalPointX" DOUBLE PRECISION NOT NULL DEFAULT 50,
ADD COLUMN     "focalPointY" DOUBLE PRECISION NOT NULL DEFAULT 50,
ADD COLUMN     "location" TEXT;

-- AlterTable
ALTER TABLE "GitHubSyncState" ADD COLUMN     "changelogVisible" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "contributionVisible" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "syncIntervalSeconds" INTEGER NOT NULL DEFAULT 300;

-- AlterTable
ALTER TABLE "MediaAsset" ADD COLUMN     "fileName" TEXT,
ADD COLUMN     "fileSize" INTEGER,
ADD COLUMN     "mimeType" TEXT;

-- AlterTable
ALTER TABLE "Organization" ADD COLUMN     "associatedSkills" TEXT[] NOT NULL DEFAULT '{}',
ADD COLUMN     "department" TEXT,
ADD COLUMN     "description" TEXT,
ADD COLUMN     "endDate" TIMESTAMP(3),
ADD COLUMN     "startDate" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "Profile" ADD COLUMN     "availability" TEXT,
ADD COLUMN     "contactDescription" TEXT,
ADD COLUMN     "contactHeading" TEXT,
ADD COLUMN     "currentPosition" TEXT,
ADD COLUMN     "currentWorkplace" TEXT,
ADD COLUMN     "cvLabel" TEXT,
ADD COLUMN     "heroBackgroundUrl" TEXT,
ADD COLUMN     "personalQuote" TEXT,
ADD COLUMN     "portraitAltText" TEXT,
ADD COLUMN     "professionalDescription" TEXT;

-- AlterTable
ALTER TABLE "Project" ADD COLUMN     "additionalNotes" TEXT,
ADD COLUMN     "challenges" TEXT,
ADD COLUMN     "demoVideoUrl" TEXT,
ADD COLUMN     "detailedDescription" TEXT,
ADD COLUMN     "documentationUrl" TEXT,
ADD COLUMN     "externalUrl" TEXT,
ADD COLUMN     "flagship" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "outcomes" TEXT,
ADD COLUMN     "projectType" TEXT;

-- AlterTable
ALTER TABLE "ProjectLab" ADD COLUMN     "developmentNotes" TEXT,
ADD COLUMN     "previewVideoUrl" TEXT,
ADD COLUMN     "repositoryUrl" TEXT,
ADD COLUMN     "technologyStack" TEXT[] NOT NULL DEFAULT '{}';

-- AlterTable
ALTER TABLE "Publication" ADD COLUMN     "journalConference" TEXT,
ADD COLUMN     "publisher" TEXT,
ADD COLUMN     "supportingImages" JSONB;

-- AlterTable
ALTER TABLE "Section" ADD COLUMN     "navVisible" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "subtitle" TEXT,
ADD COLUMN     "visibility" "Visibility" NOT NULL DEFAULT 'PUBLIC';

-- AlterTable
ALTER TABLE "Technology" ADD COLUMN     "category" TEXT,
ADD COLUMN     "logoUrl" TEXT,
ADD COLUMN     "showInExpertise" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "showInHero" BOOLEAN NOT NULL DEFAULT true;

-- CreateTable
CREATE TABLE "ExpertiseTechnology" (
    "expertiseId" TEXT NOT NULL,
    "technologyId" TEXT NOT NULL,

    CONSTRAINT "ExpertiseTechnology_pkey" PRIMARY KEY ("expertiseId","technologyId")
);

-- CreateIndex
CREATE INDEX "ExpertiseTechnology_technologyId_idx" ON "ExpertiseTechnology"("technologyId");

-- CreateIndex
CREATE INDEX "Project_publication_visibility_flagship_displayOrder_idx" ON "Project"("publication", "visibility", "flagship", "displayOrder");

-- CreateIndex
CREATE INDEX "Section_enabled_status_visibility_displayOrder_idx" ON "Section"("enabled", "status", "visibility", "displayOrder");

-- CreateIndex
CREATE INDEX "Technology_status_visibility_showInHero_displayOrder_idx" ON "Technology"("status", "visibility", "showInHero", "displayOrder");

-- AddForeignKey
ALTER TABLE "ExpertiseTechnology" ADD CONSTRAINT "ExpertiseTechnology_expertiseId_fkey" FOREIGN KEY ("expertiseId") REFERENCES "ExpertiseCategory"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExpertiseTechnology" ADD CONSTRAINT "ExpertiseTechnology_technologyId_fkey" FOREIGN KEY ("technologyId") REFERENCES "Technology"("id") ON DELETE CASCADE ON UPDATE CASCADE;
