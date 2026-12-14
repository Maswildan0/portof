import { NextResponse } from "next/server";
import NextAuth from "next-auth";
import { authOptions, getAdminConfiguration } from "@/lib/auth";

const handler = NextAuth(authOptions);
type AuthContext = { params: Promise<{ nextauth: string[] }> };

function configurationResponse() {
  const configuration = getAdminConfiguration();
  if (configuration.ready) return null;
  return NextResponse.json({ error: "Admin authentication is not configured.", missing: configuration.missing }, { status: 503 });
}

export async function GET(request: Request, context: AuthContext) {
  const response = configurationResponse();
  return response ?? handler(request, context);
}

export async function POST(request: Request, context: AuthContext) {
  const response = configurationResponse();
  return response ?? handler(request, context);
}
