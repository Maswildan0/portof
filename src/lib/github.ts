const GITHUB_GRAPHQL_ENDPOINT = process.env.GITHUB_GRAPHQL_ENDPOINT ?? "https://api.github.com/graphql";

export type ContributionDay = {
  date: string;
  count: number;
  level: string;
};

export type RepositoryConfig = {
  owner: string;
  name: string;
  branch: string;
};

function getToken() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error("GitHub integration is not configured.");
  return token;
}

export async function fetchGitHubGraphQL<T>(query: string, variables: Record<string, unknown>) {
  const response = await fetch(GITHUB_GRAPHQL_ENDPOINT, {
    method: "POST",
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${getToken()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query, variables }),
    next: { revalidate: 300 },
  });

  if (!response.ok) throw new Error(`GitHub request failed with status ${response.status}.`);
  const payload = (await response.json()) as { data?: T; errors?: { message: string }[] };
  if (payload.errors?.length) throw new Error(payload.errors.map((error) => error.message).join(" "));
  if (!payload.data) throw new Error("GitHub returned no data.");
  return payload.data;
}

const contributionQuery = `query Contributions($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    contributionsCollection(from: $from, to: $to) {
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays { contributionCount date contributionLevel }
        }
      }
    }
  }
}`;

type ContributionResponse = {
  user: {
    contributionsCollection: {
      contributionCalendar: {
        totalContributions: number;
        weeks: { contributionDays: { contributionCount: number; date: string; contributionLevel: string }[] }[];
      };
    };
  } | null;
};

export async function fetchContributionCalendar(username: string, year: number) {
  const from = `${year}-01-01T00:00:00Z`;
  const to = `${year}-12-31T23:59:59Z`;
  const data = await fetchGitHubGraphQL<ContributionResponse>(contributionQuery, { login: username, from, to });
  const calendar = data.user?.contributionsCollection.contributionCalendar;
  if (!calendar) throw new Error("GitHub account was not found or is not accessible.");
  return {
    total: calendar.totalContributions,
    days: calendar.weeks.flatMap((week) => week.contributionDays).map<ContributionDay>((day) => ({ date: day.date, count: day.contributionCount, level: day.contributionLevel })),
  };
}

const commitCategory = /^(feat|fix|perf|refactor|style|docs|chore|test)(\(.+\))?!?:/i;

export function classifyCommit(title: string) {
  const prefix = title.match(commitCategory)?.[1]?.toLowerCase();
  const categories: Record<string, string> = {
    feat: "New Feature",
    fix: "Bug Fix",
    perf: "Performance",
    refactor: "Improvement",
    style: "Design Update",
    docs: "Documentation",
    chore: "Maintenance",
    test: "Testing",
  };
  return prefix ? categories[prefix] : "Update";
}

export async function fetchRepositoryCommits(repository: RepositoryConfig, limit = 20) {
  const response = await fetch(`https://api.github.com/repos/${encodeURIComponent(repository.owner)}/${encodeURIComponent(repository.name)}/commits?sha=${encodeURIComponent(repository.branch)}&per_page=${limit}`, {
    headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${getToken()}` },
    next: { revalidate: 300 },
  });
  if (!response.ok) throw new Error(`GitHub commits request failed with status ${response.status}.`);
  const commits = (await response.json()) as { sha: string; html_url: string; commit: { message: string; author?: { date?: string } } }[];
  return commits.map((commit) => {
    const title = commit.commit.message.split("\n")[0]?.trim() ?? "Update";
    return { sha: commit.sha, title, category: classifyCommit(title), url: commit.html_url, date: commit.commit.author?.date ?? null };
  });
}

export function configuredPublicRepositories(): RepositoryConfig[] {
  return (process.env.GITHUB_PUBLIC_REPOSITORIES ?? "").split(",").map((entry) => entry.trim()).filter(Boolean).flatMap((entry) => {
    const [owner, name, branch = "main"] = entry.split(":");
    return owner && name ? [{ owner, name, branch }] : [];
  });
}
