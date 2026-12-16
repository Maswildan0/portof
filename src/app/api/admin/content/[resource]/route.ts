import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { validateAdminPayload } from "@/lib/admin-validation";

type CrudDelegate = {
  findMany: (args?: unknown) => Promise<unknown>;
  findFirst: (args?: unknown) => Promise<unknown>;
  findUnique: (args: unknown) => Promise<unknown>;
  create: (args: unknown) => Promise<unknown>;
  update: (args: unknown) => Promise<unknown>;
  delete: (args: unknown) => Promise<unknown>;
};

const resourceMap: Record<string, string> = {
  profile: "profile",
  education: "education",
  experience: "experience",
  projects: "project",
  lab: "projectLab",
  repositories: "repositoryConnection",
  changelog: "changelogEntry",
  research: "publication",
  organizations: "organization",
  achievements: "achievement",
  certifications: "certification",
  gallery: "galleryItem",
  technologies: "technology",
  expertise: "expertiseCategory",
  github: "gitHubSyncState",
  settings: "siteSettings",
};

async function getAdminDelegate(resource: string) {
  const session = await getServerSession(authOptions);
  const allowedEmail = process.env.ADMIN_EMAIL?.toLowerCase();
  if (!session?.user?.email || !allowedEmail || session.user.email.toLowerCase() !== allowedEmail) return null;
  const model = resourceMap[resource];
  if (!model) return null;
  return (prisma as unknown as Record<string, CrudDelegate>)[model] ?? null;
}

function findManyArgs(resource: string) {
  if (resource === "profile" || resource === "settings" || resource === "github") return undefined;
  if (resource === "sections") return { include: { custom: true }, orderBy: [{ displayOrder: "asc" }, { updatedAt: "desc" }] };
  if (resource === "media") return { orderBy: { updatedAt: "desc" } };
  if (resource === "changelog") return { orderBy: { committedAt: "desc" } };
  if (resource === "experience") return { orderBy: [{ isCurrent: "desc" }, { displayOrder: "asc" }, { updatedAt: "desc" }] };
  if (resource === "projects") return { orderBy: [{ flagship: "desc" }, { displayOrder: "asc" }, { updatedAt: "desc" }] };
  if (resource === "repositories") return { orderBy: { updatedAt: "desc" } };
  return { orderBy: [{ displayOrder: "asc" }, { updatedAt: "desc" }] };
}

function revalidatePublicPortfolio() {
  revalidatePath("/");
  revalidatePath("/sitemap.xml");
}
function validateMediaRecord(data: Record<string, unknown>) {
  if (data.resourceType && !["image", "video", "raw"].includes(String(data.resourceType))) return "Only image, video, and raw Cloudinary assets are supported.";
  if (data.fileSize !== undefined && Number(data.fileSize) > 10 * 1024 * 1024) return "Media files must be 10 MB or smaller.";
  if (data.secureUrl) {
    try {
      const host = new URL(String(data.secureUrl)).hostname;
      if (!host.endsWith("cloudinary.com")) return "Media must be stored on Cloudinary.";
    } catch {
      return "secureUrl must be a valid Cloudinary URL.";
    }
  }
  return null;
}

function splitSectionContent(resource: string, input: Record<string, unknown>) {
  if (resource !== "sections") return { data: input, customContent: undefined };
  const data = { ...input };
  const customContent = typeof data.customContent === "string" ? data.customContent : undefined;
  delete data.customContent;
  return { data, customContent };
}

async function persistSectionContent(sectionId: string, customContent: string | undefined, layoutType: unknown) {
  if (customContent === undefined) return;
  if (!customContent.trim() || layoutType === "default") {
    await prisma.customSection.deleteMany({ where: { sectionId } });
    return;
  }
  await prisma.customSection.upsert({ where: { sectionId }, create: { sectionId, layoutType: String(layoutType ?? "rich-text"), contentJson: { text: customContent } }, update: { layoutType: String(layoutType ?? "rich-text"), contentJson: { text: customContent } } });
}
function exposeSectionContent(resource: string, record: Record<string, unknown>) {
  if (resource !== "sections" || !record.custom) return record;
  const custom = record.custom as Record<string, unknown>;
  const contentJson = custom.contentJson as Record<string, unknown> | undefined;
  return { ...record, customContent: typeof contentJson?.text === "string" ? contentJson.text : "" };
}
export async function GET(request: Request, context: { params: Promise<{ resource: string }> }) {
  const { resource } = await context.params;
  const delegate = await getAdminDelegate(resource);
  if (!delegate) return NextResponse.json({ error: "Unauthorized or unknown resource." }, { status: 401 });
  const id = new URL(request.url).searchParams.get("id");
  if (id) {
    const record = await delegate.findUnique({ where: { id } }) as Record<string, unknown> | null;
    if (!record) return NextResponse.json(null);
    const revision = await prisma.contentRevision.findUnique({ where: { resource_recordId_status: { resource, recordId: id, status: "DRAFT" } } });
    const merged = revision ? { ...record, ...(revision.payload as Record<string, unknown>), _draft: true, _draftId: revision.id } : record;
    return NextResponse.json(exposeSectionContent(resource, merged));
  }
  if (resource === "profile" || resource === "settings" || resource === "github") {
    const record = await delegate.findFirst();
    if (!record) return NextResponse.json(null);
    const typedRecord = record as Record<string, unknown>;
    const revision = await prisma.contentRevision.findUnique({ where: { resource_recordId_status: { resource, recordId: String(typedRecord.id), status: "DRAFT" } } });
    const merged = revision ? { ...typedRecord, ...(revision.payload as Record<string, unknown>), _draft: true, _draftId: revision.id } : typedRecord;
    return NextResponse.json(exposeSectionContent(resource, merged));
  }
  const records = await delegate.findMany(findManyArgs(resource)) as Record<string, unknown>[];
  const revisions = await prisma.contentRevision.findMany({ where: { resource, status: "DRAFT" } });
  const revisionByRecord = new Map(revisions.map((revision) => [revision.recordId, revision.payload as Record<string, unknown>]));
  return NextResponse.json(records.map((record) => exposeSectionContent(resource, revisionByRecord.has(String(record.id)) ? { ...record, ...revisionByRecord.get(String(record.id)), _draft: true } : record)));
}

export async function POST(request: Request, context: { params: Promise<{ resource: string }> }) {
  const { resource } = await context.params;
  const delegate = await getAdminDelegate(resource);
  if (!delegate) return NextResponse.json({ error: "Unauthorized or unknown resource." }, { status: 401 });
  const body = await request.json().catch(() => null);
  const validation = validateAdminPayload(resource, body);
  if (!validation.ok) return NextResponse.json({ error: validation.error }, { status: 400 });
  if (resource === "media") {
    const mediaError = validateMediaRecord(validation.data);
    if (mediaError) return NextResponse.json({ error: mediaError }, { status: 400 });
  }
  try {
    const { data: input, customContent } = splitSectionContent(resource, validation.data);
    if (resource === "github") {
      const result = await prisma.gitHubSyncState.upsert({ where: { id: "singleton" }, create: { id: "singleton", ...input } as never, update: input as never });
      revalidatePublicPortfolio();
      return NextResponse.json(result, { status: 201 });
    }
    if (resource === "projects" && (input.flagship === true || input.featured === true)) await prisma.project.updateMany({ where: { flagship: true }, data: { flagship: false } });
    const result = await delegate.create({ data: input });
    await persistSectionContent(String((result as Record<string, unknown>).id), customContent, input.layoutType);
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "The record could not be saved." }, { status: 409 });
  }
}

export async function PATCH(request: Request, context: { params: Promise<{ resource: string }> }) {
  const { resource } = await context.params;
  const delegate = await getAdminDelegate(resource);
  if (!delegate) return NextResponse.json({ error: "Unauthorized or unknown resource." }, { status: 401 });
  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  const id = typeof body?.id === "string" ? body.id : null;
  if (!id) return NextResponse.json({ error: "An id and object body are required." }, { status: 400 });
  const validation = validateAdminPayload(resource, body, true);
  if (!validation.ok) return NextResponse.json({ error: validation.error }, { status: 400 });
  if (resource === "media") {
    const mediaError = validateMediaRecord(validation.data);
    if (mediaError) return NextResponse.json({ error: mediaError }, { status: 400 });
  }
  const current = await delegate.findUnique({ where: { id } }) as Record<string, unknown> | null;
  if (!current) return NextResponse.json({ error: "Record not found." }, { status: 404 });
  if (resource === "projects" && (validation.data.flagship === true || validation.data.featured === true)) await prisma.project.updateMany({ where: { flagship: true, id: { not: id } }, data: { flagship: false } });
  const publicationField = resource === "projects" || resource === "lab" ? "publication" : "status";
  if (current[publicationField] === "PUBLISHED") {
    const payload = JSON.parse(JSON.stringify({ ...current, ...validation.data }));
    const revision = await prisma.contentRevision.upsert({ where: { resource_recordId_status: { resource, recordId: id, status: "DRAFT" } }, create: { resource, recordId: id, payload, status: "DRAFT" }, update: { payload } });
    return NextResponse.json({ ...payload, id, _draft: true, _draftId: revision.id });
  }
  try {
    const { data: input, customContent } = splitSectionContent(resource, validation.data);
    const result = await delegate.update({ where: { id }, data: input });
    await persistSectionContent(id, customContent, input.layoutType ?? current.layoutType);
    revalidatePublicPortfolio();
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "The record could not be updated." }, { status: 409 });
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ resource: string }> }) {
  const { resource } = await context.params;
  const delegate = await getAdminDelegate(resource);
  if (!delegate) return NextResponse.json({ error: "Unauthorized or unknown resource." }, { status: 401 });
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "An id query parameter is required." }, { status: 400 });
  try {
    await delegate.delete({ where: { id } });
    await prisma.contentRevision.deleteMany({ where: { resource, recordId: id } });
    revalidatePublicPortfolio();
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "The record could not be deleted because it is still in use." }, { status: 409 });
  }
}
