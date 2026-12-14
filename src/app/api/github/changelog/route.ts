import { NextResponse } from "next/server";
import { configuredPublicRepositories, fetchRepositoryCommits } from "@/lib/github";

export async function GET() {
  const repositories = configuredPublicRepositories();
  if (!process.env.GITHUB_TOKEN || repositories.length === 0) {
    return NextResponse.json({ configured: false, entries: [], reason: "No approved public repositories are configured." });
  }

  try {
    const entries = (await Promise.all(repositories.map((repository) => fetchRepositoryCommits(repository)))).flat().sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
    return NextResponse.json({ configured: true, entries: entries.slice(0, 30) }, { headers: { "Cache-Control": "s-maxage=300, stale-while-revalidate=600" } });
  } catch (error) {
    return NextResponse.json({ configured: true, entries: [], error: error instanceof Error ? error.message : "GitHub synchronization failed." }, { status: 502 });
  }
}
