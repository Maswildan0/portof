-- AlterTable
ALTER TABLE "Profile" ADD COLUMN     "currentStatus" TEXT,
ADD COLUMN     "customSocialLinks" JSONB,
ADD COLUMN     "displayName" TEXT,
ADD COLUMN     "heading" TEXT,
ADD COLUMN     "portraitPositionX" DOUBLE PRECISION NOT NULL DEFAULT 50,
ADD COLUMN     "portraitPositionY" DOUBLE PRECISION NOT NULL DEFAULT 50,
ADD COLUMN     "portraitScale" DOUBLE PRECISION NOT NULL DEFAULT 1,
ADD COLUMN     "primaryButtonHref" TEXT,
ADD COLUMN     "primaryButtonLabel" TEXT,
ADD COLUMN     "secondaryButtonHref" TEXT,
ADD COLUMN     "secondaryButtonLabel" TEXT,
ADD COLUMN     "subheading" TEXT;

-- AlterTable
ALTER TABLE "Section" ADD COLUMN     "layoutType" TEXT,
ADD COLUMN     "navLabel" TEXT;

-- AlterTable
ALTER TABLE "SiteSettings" ADD COLUMN     "accentColor" TEXT NOT NULL DEFAULT '#91A7C4',
ADD COLUMN     "backgroundColor" TEXT NOT NULL DEFAULT '#0D0E10',
ADD COLUMN     "bodyFont" TEXT NOT NULL DEFAULT 'Geist',
ADD COLUMN     "containerWidth" INTEGER NOT NULL DEFAULT 1280,
ADD COLUMN     "headingFont" TEXT NOT NULL DEFAULT 'Plus Jakarta Sans',
ADD COLUMN     "motionPreference" TEXT NOT NULL DEFAULT 'balanced',
ADD COLUMN     "mutedColor" TEXT NOT NULL DEFAULT '#A3A8B2',
ADD COLUMN     "navBehavior" TEXT NOT NULL DEFAULT 'sticky',
ADD COLUMN     "radiusScale" DOUBLE PRECISION NOT NULL DEFAULT 1,
ADD COLUMN     "sectionSpacing" INTEGER NOT NULL DEFAULT 96,
ADD COLUMN     "surfaceColor" TEXT NOT NULL DEFAULT '#17191D',
ADD COLUMN     "textColor" TEXT NOT NULL DEFAULT '#F2F3F5';

-- CreateTable
CREATE TABLE "ContentRevision" (
    "id" TEXT NOT NULL,
    "resource" TEXT NOT NULL,
    "recordId" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "status" "PublicationStatus" NOT NULL DEFAULT 'DRAFT',
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "publishedAt" TIMESTAMP(3),

    CONSTRAINT "ContentRevision_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ContentRevision_resource_recordId_updatedAt_idx" ON "ContentRevision"("resource", "recordId", "updatedAt");

-- CreateIndex
CREATE UNIQUE INDEX "ContentRevision_resource_recordId_status_key" ON "ContentRevision"("resource", "recordId", "status");
