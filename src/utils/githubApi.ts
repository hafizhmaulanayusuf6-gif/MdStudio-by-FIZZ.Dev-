import { GITHUB_LANG_TO_ICON, TECH_MAP } from '../data/techCatalog';

export interface GitHubAutoFillResult {
  username: string;
  displayName: string;
  bio: string;
  location: string;
  portfolioUrl: string;
  email: string;
  twitter: string;
  detectedIcons: string[];
  topRepos: string[];
}

export async function fetchGitHubProfile(rawUsername: string): Promise<GitHubAutoFillResult> {
  const username = rawUsername.trim().replace(/^@+/, '');
  if (!username) {
    throw new Error('EMPTY_USERNAME');
  }

  const userRes = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
    headers: { Accept: 'application/vnd.github+json' },
  });

  if (userRes.status === 404) {
    throw new Error('USER_NOT_FOUND');
  }
  if (userRes.status === 403) {
    throw new Error('RATE_LIMITED');
  }
  if (!userRes.ok) {
    throw new Error('NETWORK_ERROR');
  }

  const user = await userRes.json();

  let detectedIcons: string[] = [];
  let topRepos: string[] = [];

  try {
    const reposRes = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=30`,
      { headers: { Accept: 'application/vnd.github+json' } }
    );
    if (reposRes.ok) {
      const repos = (await reposRes.json()) as Array<{
        name: string;
        fork: boolean;
        language: string | null;
      }>;
      const ownRepos = repos.filter((r) => !r.fork);
      topRepos = ownRepos.slice(0, 4).map((r) => r.name);

      const iconCounts = new Map<string, number>();
      for (const repo of ownRepos) {
        if (!repo.language) continue;
        const mapped = GITHUB_LANG_TO_ICON[repo.language];
        if (mapped && TECH_MAP[mapped]) {
          iconCounts.set(mapped, (iconCounts.get(mapped) ?? 0) + 1);
          if (mapped === 'dart') {
            iconCounts.set('flutter', (iconCounts.get('flutter') ?? 0) + 1);
          }
        }
      }
      detectedIcons = Array.from(iconCounts.entries())
        .sort((a, b) => b[1] - a[1])
        .map(([icon]) => icon);
    }
  } catch {
    // Repo enrichment is optional; keep base user profile data
  }

  return {
    username: user.login || username,
    displayName: user.name || user.login || username,
    bio: user.bio || '',
    location: user.location || '',
    portfolioUrl: user.blog || '',
    email: user.email || '',
    twitter: user.twitter_username || '',
    detectedIcons,
    topRepos,
  };
}
