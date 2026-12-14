import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type CrudDelegate = {
  findMany: (args?: unknown) => Promise<unknown>;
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
  sections: "section",
  media: "mediaAsset",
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

export async function GET(request: Request, context: { params: Promise<{ resource: string }> }) {
  const { resource } = await context.params;
  const delegate = await getAdminDelegate(resource);
  if (!delegate) return NextResponse.json({ error: "Unauthorized or unknown resource." }, { status: 401 });
  const id = new URL(request.url).searchParams.get("id");
  const result = id ? await delegate.findUnique({ where: { id } }) : await delegate.findMany();
  return NextResponse.json(result);
}

export async function POST(request: Request, context: { params: Promise<{ resource: string }> }) {
  const { resource } = await context.params;
  const delegate = await getAdminDelegate(resource);
  if (!delegate) return NextResponse.json({ error: "Unauthorized or unknown resource." }, { status: 401 });
  const body = await request.json();
  if (!body || Array.isArray(body) || typeof body !== "object") return NextResponse.json({ error: "Request body must be an object." }, { status: 400 });
  const result = await delegate.create({ data: body });
  return NextResponse.json(result, { status: 201 });
}
export async function PATCH(request: Request, context: { params: Promise<{ resource: string }> }) {
  const { resource } = await context.params;
  const delegate = await getAdminDelegate(resource);
  if (!delegate) return NextResponse.json({ error: "Unauthorized or unknown resource." }, { status: 401 });
  const body = await request.json();
  const id = typeof body?.id === "string" ? body.id : null;
  if (!id || !body || typeof body !== "object") return NextResponse.json({ error: "An id and object body are required." }, { status: 400 });
  const { id: ignoredId, ...data } = body as Record<string, unknown>;
  void ignoredId;
  const result = await delegate.update({ where: { id }, data });
  return NextResponse.json(result);
}

export async function DELETE(request: Request, context: { params: Promise<{ resource: string }> }) {
  const { resource } = await context.params;
  const delegate = await getAdminDelegate(resource);
  if (!delegate) return NextResponse.json({ error: "Unauthorized or unknown resource." }, { status: 401 });
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "An id query parameter is required." }, { status: 400 });
  await delegate.delete({ where: { id } });
  return new NextResponse(null, { status: 204 });
}
