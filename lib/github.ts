import fallback from "@/data/github-fallback.json";

export type RepoMeta = {
  language: string | null;
  pushedAt: string | null;
  stars: number | null;
};

type FallbackEntry = {
  language: string | null;
  pushed_at: string | null;
  stargazers_count: number | null;
};

const EMPTY: RepoMeta = { language: null, pushedAt: null, stars: null };

function fromFallback(key: string): RepoMeta {
  const entry = (fallback.repos as Record<string, FallbackEntry>)[key];
  if (!entry) return EMPTY;
  return {
    language: entry.language,
    pushedAt: entry.pushed_at,
    stars: entry.stargazers_count,
  };
}

/** Live repo data, cached for a day. Any failure returns data/github-fallback.json. */
export async function getRepoMeta(repoUrl: string | null): Promise<RepoMeta> {
  const match = repoUrl?.match(/^https?:\/\/github\.com\/([\w.-]+)\/([\w.-]+?)(?:\.git)?\/?$/);
  if (!match) return EMPTY;
  const key = `${match[1]}/${match[2]}`.toLowerCase();

  try {
    const token = process.env.GITHUB_TOKEN;
    const response = await fetch(`https://api.github.com/repos/${key}`, {
      headers: {
        Accept: "application/vnd.github+json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return fromFallback(key);
    const data = (await response.json()) as Partial<FallbackEntry>;
    return {
      language: typeof data.language === "string" ? data.language : null,
      pushedAt: typeof data.pushed_at === "string" ? data.pushed_at : null,
      stars: typeof data.stargazers_count === "number" ? data.stargazers_count : null,
    };
  } catch {
    return fromFallback(key);
  }
}

export function formatMonth(iso: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });
}
