import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type Delegate = { update: (args: unknown) => Promise<unknown> };
const resourceMap: Record<string, string> = { profile: "profile", education: "education", experience: "experience", projects: "project", lab: "projectLab", repositories: "repositoryConnection", changelog: "changelogEntry", research: "publication", organizations: "organization", achievements: "achievement", certifications: "certification", gallery: "galleryItem", technologies: "technology", expertise: "expertiseCategory", sections: "section", media: "mediaAsset", settings: "siteSettings" };

async function isAdmin() {
  const session = await getServerSession(authOptions);
  const allowedEmail = process.env.ADMIN_EMAIL?.toLowerCase();
  return Boolean(session?.user?.email && allowedEmail && session.user.email.toLowerCase() === allowedEmail);
}

function cleanPayload(payload: Record<string, unknown>) {
  const data = { ...payload };
  for (const key of ["id", "createdAt", "updatedAt", "publishedAt", "status", "publication", "visibility", "_draft", "_draftId"]) delete data[key];
  return data;
}

async function persistSectionContent(sectionId: string, data: Record<string, unknown>) {
  if (data.layoutType === "default" || typeof data.customContent !== "string" || !data.customContent.trim()) {
    await prisma.customSection.deleteMany({ where: { sectionId } });
    return;
  }
  await prisma.customSection.upsert({ where: { sectionId }, create: { sectionId, layoutType: String(data.layoutType ?? "rich-text"), contentJson: { text: data.customContent } }, update: { layoutType: String(data.layoutType ?? "rich-text"), contentJson: { text: data.customContent } } });
}

function publicationFields(resource: string, action: string) {
  if (resource === "settings") return {};
  const value = action === "published" ? "PUBLISHED" : action === "archived" ? "ARCHIVED" : "DRAFT";
  return resource === "projects" || resource === "lab" ? { publication: value, visibility: action === "published" ? "PUBLIC" : "PRIVATE" } : { status: value, visibility: action === "published" ? "PUBLIC" : "PRIVATE" };
}

export async function POST(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const body = await request.json().catch(() => null) as { resource?: string; recordId?: string; action?: string } | null;
  const resource = body?.resource;
  const recordId = body?.recordId;
  const action = body?.action ?? "published";
  if (!resource || !recordId || !resourceMap[resource] || !["published", "draft", "archived"].includes(action)) return NextResponse.json({ error: "resource, recordId, and a valid action are required." }, { status: 400 });
  const model = resourceMap[resource];
  const delegate = (prisma as unknown as Record<string, Delegate>)[model];
  if (!delegate) return NextResponse.json({ error: "Unknown resource." }, { status: 400 });
  const revision = await prisma.contentRevision.findUnique({ where: { resource_recordId_status: { resource, recordId, status: "DRAFT" } } });
  try {
    const base = revision ? cleanPayload(revision.payload as Record<string, unknown>) : {};
    const payload = { ...base };
    if (resource === "sections") delete payload.customContent;
    if (resource === "projects" && action === "published") await prisma.project.updateMany({ where: { flagship: true, id: { not: recordId } }, data: { flagship: false } });
    const updated = await delegate.update({ where: { id: recordId }, data: { ...payload, ...publicationFields(resource, action) } });
    if (resource === "sections" && revision) await persistSectionContent(recordId, base);
    if (revision) {
      if (action === "published") await prisma.contentRevision.update({ where: { id: revision.id }, data: { status: "PUBLISHED", publishedAt: new Date() } });
      else await prisma.contentRevision.delete({ where: { id: revision.id } });
    }
    revalidatePath("/");
    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Publication update failed." }, { status: 409 });
  }
}
