import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { configuredPublicRepositories, fetchRepositoryCommits } from "@/lib/github";
import { prisma } from "@/lib/prisma";

export async function POST() {
  const session = await getServerSession(authOptions);
  const allowedEmail = process.env.ADMIN_EMAIL?.toLowerCase();
  if (!session?.user?.email || !allowedEmail || session.user.email.toLowerCase() !== allowedEmail) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  let repositories = configuredPublicRepositories();
  try {
    const approved = await prisma.repositoryConnection.findMany({ where: { allowSync: true }, select: { owner: true, repositoryName: true, branch: true } });
    if (approved.length > 0) repositories = approved.map((repository) => ({ owner: repository.owner, name: repository.repositoryName, branch: repository.branch }));
  } catch {
    repositories = configuredPublicRepositories();
  }
  if (!process.env.GITHUB_TOKEN || repositories.length === 0) return NextResponse.json({ error: "No approved public repositories are configured." }, { status: 400 });

  await prisma.gitHubSyncState.upsert({ where: { id: "singleton" }, create: { id: "singleton", username: process.env.GITHUB_USERNAME, status: "RUNNING", lastStartedAt: new Date() }, update: { username: process.env.GITHUB_USERNAME, status: "RUNNING", lastStartedAt: new Date(), lastError: null } });
  try {
    let imported = 0;
    for (const repository of repositories) {
      const connection = await prisma.repositoryConnection.upsert({ where: { owner_repositoryName: { owner: repository.owner, repositoryName: repository.name } }, create: { repositoryId: `${repository.owner}/${repository.name}`, repositoryName: repository.name, owner: repository.owner, branch: repository.branch, allowSync: true, publishCommits: true }, update: { branch: repository.branch, allowSync: true, lastSyncedAt: new Date() } });
      const commits = await fetchRepositoryCommits(repository);
      for (const commit of commits) {
        await prisma.changelogEntry.upsert({ where: { repositoryId_commitSha: { repositoryId: connection.id, commitSha: commit.sha } }, create: { repositoryId: connection.id, commitSha: commit.sha, commitTitle: commit.title, category: commit.category, commitUrl: commit.url, committedAt: commit.date ? new Date(commit.date) : new Date(), status: "PUBLISHED" }, update: { commitTitle: commit.title, category: commit.category, commitUrl: commit.url, committedAt: commit.date ? new Date(commit.date) : new Date() } });
        imported += 1;
      }
    }
    await prisma.gitHubSyncState.update({ where: { id: "singleton" }, data: { status: "SUCCESS", lastSuccessAt: new Date(), lastError: null } });
    revalidatePath("/");
    return NextResponse.json({ synced: true, imported, syncedAt: new Date().toISOString() });
  } catch (error) {
    const message = error instanceof Error ? error.message : "GitHub synchronization failed.";
    await prisma.gitHubSyncState.update({ where: { id: "singleton" }, data: { status: "ERROR", lastErrorAt: new Date(), lastError: message } });
    return NextResponse.json({ synced: false, error: message }, { status: 502 });
  }
}
