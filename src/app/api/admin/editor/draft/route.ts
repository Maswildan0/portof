import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function isAdmin() {
  const session = await getServerSession(authOptions);
  const allowedEmail = process.env.ADMIN_EMAIL?.toLowerCase();
  return Boolean(session?.user?.email && allowedEmail && session.user.email.toLowerCase() === allowedEmail);
}

export async function POST(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const body = await request.json();
  if (!body?.resource || !body?.recordId || !body?.payload || typeof body.payload !== "object") return NextResponse.json({ error: "resource, recordId, and payload are required." }, { status: 400 });
  const revision = await prisma.contentRevision.upsert({ where: { resource_recordId_status: { resource: body.resource, recordId: body.recordId, status: "DRAFT" } }, create: { resource: body.resource, recordId: body.recordId, payload: body.payload, status: "DRAFT" }, update: { payload: body.payload } });
  return NextResponse.json({ id: revision.id, updatedAt: revision.updatedAt, status: revision.status });
}
