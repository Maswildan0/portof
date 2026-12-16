import { prisma } from "@/lib/prisma";

export async function getAdminStats() {
  const [publishedSections, draftCount, projectCount, mediaCount, lastChange] = await Promise.all([
    prisma.section.count({ where: { enabled: true, status: "PUBLISHED" } }),
    prisma.contentRevision.count({ where: { status: "DRAFT" } }),
    prisma.project.count(),
    prisma.mediaAsset.count(),
    prisma.contentRevision.findFirst({ orderBy: { updatedAt: "desc" }, select: { updatedAt: true, resource: true } }),
  ]);
  return { publishedSections, draftCount, projectCount, mediaCount, lastChange };
}
