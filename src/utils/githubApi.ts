import { GITHUB_LANG_TO_ICON, TECH_MAP } from '../data/techCatalog.ts';
import type { ProjectItem } from '../types/profile.ts';

export interface GitHubAutoFillResult {
  username: string;
  displayName: string;
  bio: string;
  location: string;
  portfolioUrl: string;
  email: string;
  twitter: string;
  avatarUrl: string;
  publicRepos: number;
  followers: number;
  detectedIcons: string[];
  topProjects: ProjectItem[];
}

async function fetchGitHubUserJson(rawUsername: string) {
  const username = rawUsername.trim().replace(/^@+/, '');
  if (!username) {
    throw new Error('EMPTY_USERNAME');
  }

  const userRes = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
    headers: { Accept: 'application/vnd.github+json' },
  });

  if (userRes.status === 404) throw new Error('USER_NOT_FOUND');
  if (userRes.status === 403) throw new Error('RATE_LIMITED');
  if (!userRes.ok) throw new Error('NETWORK_ERROR');

  return { username, user: await userRes.json() };
}

export async function fetchGitHubAvatarUrl(rawUsername: string): Promise<string> {
  const { user } = await fetchGitHubUserJson(rawUsername);
  return typeof user.avatar_url === 'string' ? user.avatar_url : '';
}

export async function fetchGitHubProfile(rawUsername: string): Promise<GitHubAutoFillResult> {
  const { username, user } = await fetchGitHubUserJson(rawUsername);

  let detectedIcons: string[] = [];
  let topProjects: ProjectItem[] = [];

  try {
    const reposRes = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=30`,
      { headers: { Accept: 'application/vnd.github+json' } }
    );
    if (reposRes.ok) {
      const repos = (await reposRes.json()) as Array<{
        name: string;
        description: string | null;
        html_url: string;
        fork: boolean;
        language: string | null;
      }>;
      const ownRepos = repos.filter((r) => !r.fork && r.name.toLowerCase() !== username.toLowerCase());
      topProjects = ownRepos.slice(0, 3).map((r, idx) => ({
        id: `gh-repo-${idx}`,
        repo: r.name,
        title: r.name,
        description: r.description || 'Repository project on GitHub.',
        tech: r.language || 'Code',
        url: r.html_url,
      }));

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
    // Repo enrichment is optional
  }

  return {
    username: user.login || username,
    displayName: user.name || user.login || username,
    bio: user.bio || '',
    location: user.location || '',
    portfolioUrl: user.blog || '',
    email: user.email || '',
    twitter: user.twitter_username || '',
    avatarUrl: user.avatar_url || '',
    publicRepos: Number(user.public_repos) || 0,
    followers: Number(user.followers) || 0,
    detectedIcons,
    topProjects,
  };
}
