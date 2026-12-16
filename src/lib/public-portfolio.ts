import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

type PublicProject = Prisma.ProjectGetPayload<{ include: { media: { include: { mediaAsset: true } } } }>;
type PublicSection = Prisma.SectionGetPayload<{ include: { custom: true } }>;
type PublicCertification = Prisma.CertificationGetPayload<{ include: { mediaAsset: true } }>;
type PublicGalleryItem = Prisma.GalleryItemGetPayload<{ include: { mediaAsset: true } }>;

export interface PublicPortfolio {
  profile: Prisma.ProfileGetPayload<object> | null;
  settings: Prisma.SiteSettingsGetPayload<object> | null;
  sections: PublicSection[];
  education: Prisma.EducationGetPayload<object>[];
  experience: Prisma.ExperienceGetPayload<object>[];
  projects: PublicProject[];
  projectLab: Prisma.ProjectLabGetPayload<object>[];
  publications: Prisma.PublicationGetPayload<object>[];
  organizations: Prisma.OrganizationGetPayload<object>[];
  achievements: Prisma.AchievementGetPayload<object>[];
  certifications: PublicCertification[];
  gallery: PublicGalleryItem[];
  technologies: Prisma.TechnologyGetPayload<object>[];
  expertise: Prisma.ExpertiseCategoryGetPayload<object>[];
  changelog: Prisma.ChangelogEntryGetPayload<object>[];
}

const published = { status: "PUBLISHED" as const, visibility: "PUBLIC" as const };

export async function getPublicPortfolio(): Promise<PublicPortfolio> {
  const [profile, settings, sections, education, experience, projects, projectLab, publications, organizations, achievements, certifications, gallery, technologies, expertise, changelog] = await Promise.all([
    prisma.profile.findFirst({ where: published, orderBy: { updatedAt: "desc" } }),
    prisma.siteSettings.findFirst(),
    prisma.section.findMany({ where: { enabled: true, status: "PUBLISHED", visibility: "PUBLIC" }, include: { custom: true }, orderBy: { displayOrder: "asc" } }),
    prisma.education.findMany({ where: published, orderBy: { displayOrder: "asc" } }),
    prisma.experience.findMany({ where: published, orderBy: [{ isCurrent: "desc" }, { displayOrder: "asc" }, { startDate: "desc" }] }),
    prisma.project.findMany({ where: { publication: "PUBLISHED", visibility: "PUBLIC" }, include: { media: { include: { mediaAsset: true }, orderBy: { displayOrder: "asc" } } }, orderBy: [{ flagship: "desc" }, { featured: "desc" }, { displayOrder: "asc" }, { updatedAt: "desc" }] }),
    prisma.projectLab.findMany({ where: { publication: "PUBLISHED", visibility: "PUBLIC" }, orderBy: { displayOrder: "asc" } }),
    prisma.publication.findMany({ where: published, orderBy: { displayOrder: "asc" } }),
    prisma.organization.findMany({ where: published, orderBy: { displayOrder: "asc" } }),
    prisma.achievement.findMany({ where: published, orderBy: { displayOrder: "asc" } }),
    prisma.certification.findMany({ where: published, include: { mediaAsset: true }, orderBy: { displayOrder: "asc" } }),
    prisma.galleryItem.findMany({ where: published, include: { mediaAsset: true }, orderBy: { displayOrder: "asc" } }),
    prisma.technology.findMany({ where: { ...published, showInHero: true }, orderBy: { displayOrder: "asc" } }),
    prisma.expertiseCategory.findMany({ where: published, orderBy: { displayOrder: "asc" } }),
    prisma.changelogEntry.findMany({ where: { status: "PUBLISHED", hidden: false }, orderBy: { committedAt: "desc" }, take: 20 }),
  ]);
  const githubState = await prisma.gitHubSyncState.findUnique({ where: { id: "singleton" }, select: { changelogVisible: true } }).catch(() => null);
  const publicChangelog = githubState?.changelogVisible === false ? [] : changelog;
  return { profile, settings, sections, education, experience, projects, projectLab, publications, organizations, achievements, certifications, gallery, technologies, expertise, changelog: publicChangelog };
}

export const emptyPublicPortfolio: PublicPortfolio = { profile: null, settings: null, sections: [], education: [], experience: [], projects: [], projectLab: [], publications: [], organizations: [], achievements: [], certifications: [], gallery: [], technologies: [], expertise: [], changelog: [] };
