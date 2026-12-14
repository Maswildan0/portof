import { NextResponse } from "next/server";
import { fetchContributionCalendar } from "@/lib/github";

export async function GET(request: Request) {
  const username = process.env.GITHUB_USERNAME;
  if (!username || !process.env.GITHUB_TOKEN) {
    return NextResponse.json({ configured: false, reason: "GitHub integration is not configured." }, { status: 200 });
  }

  const yearParam = new URL(request.url).searchParams.get("year");
  const year = Number(yearParam ?? new Date().getFullYear());
  if (!Number.isInteger(year) || year < 2008 || year > new Date().getFullYear()) {
    return NextResponse.json({ configured: true, error: "Invalid contribution year." }, { status: 400 });
  }

  try {
    const calendar = await fetchContributionCalendar(username, year);
    return NextResponse.json({ configured: true, username, year, ...calendar }, { headers: { "Cache-Control": "s-maxage=300, stale-while-revalidate=600" } });
  } catch (error) {
    return NextResponse.json({ configured: true, error: error instanceof Error ? error.message : "GitHub synchronization failed." }, { status: 502 });
  }
}
