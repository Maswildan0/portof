import { NextResponse } from "next/server";
import { configuredPublicRepositories, fetchRepositoryCommits } from "@/lib/github";
import { prisma } from "@/lib/prisma";

export async function GET() {
  let state: { changelogVisible: boolean } | null = null;
  try {
    state = await prisma.gitHubSyncState.findUnique({ where: { id: "singleton" }, select: { changelogVisible: true } });
  } catch {
    state = null;
  }
  if (state?.changelogVisible === false) return NextResponse.json({ configured: false, hidden: true, entries: [] });
  let repositories = configuredPublicRepositories();
  try {
    const approved = await prisma.repositoryConnection.findMany({ where: { allowSync: true }, select: { owner: true, repositoryName: true, branch: true } });
    if (approved.length > 0) repositories = approved.map((repository) => ({ owner: repository.owner, name: repository.repositoryName, branch: repository.branch }));
  } catch {
    repositories = configuredPublicRepositories();
  }
  if (!process.env.GITHUB_TOKEN || repositories.length === 0) return NextResponse.json({ configured: false, entries: [], reason: "No approved public repositories are configured." });

  try {
    const entries = (await Promise.all(repositories.map((repository) => fetchRepositoryCommits(repository)))).flat().sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
    return NextResponse.json({ configured: true, entries: entries.slice(0, 30) }, { headers: { "Cache-Control": "s-maxage=300, stale-while-revalidate=600" } });
  } catch (error) {
    return NextResponse.json({ configured: true, entries: [], error: error instanceof Error ? error.message : "GitHub synchronization failed." }, { status: 502 });
  }
}
