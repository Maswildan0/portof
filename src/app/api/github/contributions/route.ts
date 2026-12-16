import { NextResponse } from "next/server";
import { fetchContributionCalendar } from "@/lib/github";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  let state: { username: string | null; contributionVisible: boolean; contributionYear: number | null } | null = null;
  try {
    state = await prisma.gitHubSyncState.findUnique({ where: { id: "singleton" }, select: { username: true, contributionVisible: true, contributionYear: true } });
  } catch {
    state = null;
  }
  if (state?.contributionVisible === false) return NextResponse.json({ configured: false, hidden: true });
  const username = state?.username || process.env.GITHUB_USERNAME;
  if (!username || !process.env.GITHUB_TOKEN) return NextResponse.json({ configured: false, reason: "GitHub integration is not configured." }, { status: 200 });

  const yearParam = new URL(request.url).searchParams.get("year");
  const year = Number(yearParam ?? state?.contributionYear ?? new Date().getFullYear());
  if (!Number.isInteger(year) || year < 2008 || year > new Date().getFullYear()) return NextResponse.json({ configured: true, error: "Invalid contribution year." }, { status: 400 });

  try {
    const calendar = await fetchContributionCalendar(username, year);
    return NextResponse.json({ configured: true, username, year, ...calendar }, { headers: { "Cache-Control": "s-maxage=300, stale-while-revalidate=600" } });
  } catch (error) {
    return NextResponse.json({ configured: true, error: error instanceof Error ? error.message : "GitHub synchronization failed." }, { status: 502 });
  }
}
