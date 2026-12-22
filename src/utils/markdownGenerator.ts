import { TECH_MAP } from '../data/techCatalog.ts';
import type { ProfileConfig, SectionId } from '../types/profile.ts';

export const DEFAULT_STATS_BASE_URL = 'https://github-readme-stats.vercel.app';

export function escapeHtml(value: string): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function escapeMdCell(value: string): string {
  return String(value).replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').trim();
}

export function escapeShieldsSegment(value: string): string {
  return encodeURIComponent(
    value
      .trim()
      .replace(/-/g, '--')
      .replace(/_/g, '__')
  );
}

export function normalizeHandle(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    if (/^https?:\/\//i.test(trimmed)) {
      const url = new URL(trimmed);
      const parts = url.pathname.split('/').filter(Boolean);
      const last = parts[parts.length - 1] ?? '';
      return last.replace(/^@+/, '');
    }
  } catch {
    // Fall through to plain handle cleanup
  }
  return trimmed.replace(/^@+/, '').replace(/\/+$/, '');
}

export function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed) && !/^https?:/i.test(trimmed)) return '';
  const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withProto);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.href : '';
  } catch {
    return '';
  }
}

export function normalizeStatsBaseUrl(raw: string): string {
  const normalized = normalizeUrl(raw).replace(/\/+$/, '');
  return normalized || DEFAULT_STATS_BASE_URL;
}

export function getHeroAssetPath(config: ProfileConfig): string {
  const ext = config.heroCard.exportFormat === 'svg' ? 'svg' : 'png';
  const raw = config.heroCard.assetPath.trim();
  if (!raw) return `./assets/hero-card.${ext}`;
  if (/\.(png|svg)$/i.test(raw)) return raw.replace(/\.(png|svg)$/i, `.${ext}`);
  return `${raw.replace(/\/+$/, '')}.${ext}`;
}

export function buildHeaderBannerUrl(config: ProfileConfig): string {
  const { identity, theme } = config;
  const text = encodeURIComponent(identity.displayName || identity.githubUsername || 'Developer');
  const desc = encodeURIComponent(identity.subtitle || '');
  const height = Math.max(120, Math.min(320, identity.bannerHeight || 200));
  const fontSize = Math.max(24, Math.min(64, identity.bannerFontSize || 42));
  const colorParam = `0:0d1117,50:${theme.gradMid},100:${theme.gradEnd}`;
  const descPart = desc ? `&desc=${desc}&descAlignY=62&descSize=16` : '';
  const animPart =
    identity.bannerAnimation && identity.bannerAnimation !== 'none'
      ? `&animation=${identity.bannerAnimation}`
      : '';
  return `https://capsule-render.vercel.app/api?type=${identity.bannerStyle}&color=${colorParam}&height=${height}&section=header&text=${text}&fontSize=${fontSize}&fontColor=ffffff&fontAlignY=38${descPart}${animPart}`;
}

export function buildFooterBannerUrl(config: ProfileConfig): string {
  const { identity, theme } = config;
  const colorParam = `0:0d1117,50:${theme.gradMid},100:${theme.gradEnd}`;
  return `https://capsule-render.vercel.app/api?type=${identity.footerStyle}&color=${colorParam}&height=100&section=footer`;
}

export function buildTypingSvgUrl(config: ProfileConfig): string {
  const lines = config.identity.typingLines.map((l) => l.trim()).filter(Boolean);
  const safeLines = lines.length > 0 ? lines : ['Software Developer'];
  const encoded = safeLines.map((l) => encodeURIComponent(l).replace(/%20/g, '+')).join(';');
  const isCentered = config.theme.alignment === 'center';
  return `https://readme-typing-svg.demolab.com?font=Fira+Code&weight=500&size=19&pause=1000&color=${config.theme.accent.toUpperCase()}&center=${isCentered}&vCenter=true&width=520&lines=${encoded}`;
}

function buildStatsStyleParams(config: ProfileConfig, mode: 'dark' | 'light'): string {
  const { stats, theme } = config;
  const borderPart = stats.hideBorder ? '&hide_border=true' : '';
  const radiusPart = `&border_radius=${Math.max(0, Math.min(20, stats.borderRadius))}`;

  if (stats.statsTheme !== 'custom') {
    return `&theme=${stats.statsTheme}${borderPart}${radiusPart}`;
  }

  const bg = mode === 'dark' ? '0d1117' : 'ffffff';
  const border = mode === 'dark' ? '30363d' : 'd0d7de';
  const text = mode === 'dark' ? 'c9d1d9' : '1f2328';
  const title = mode === 'dark' ? theme.accent : theme.primary;
  return `&bg_color=${bg}&border_color=${border}&title_color=${title}&text_color=${text}&icon_color=${theme.ring}&ring_color=${theme.ring}${borderPart}${radiusPart}`;
}

export function buildStatsCardUrl(config: ProfileConfig, mode: 'dark' | 'light' = 'dark'): string {
  const base = normalizeStatsBaseUrl(config.stats.customStatsBaseUrl);
  const user = encodeURIComponent(config.identity.githubUsername.trim() || 'octocat');
  return `${base}/api?username=${user}&show_icons=true${buildStatsStyleParams(config, mode)}`;
}

export function buildTopLangsUrl(config: ProfileConfig, mode: 'dark' | 'light' = 'dark'): string {
  const base = normalizeStatsBaseUrl(config.stats.customStatsBaseUrl);
  const user = encodeURIComponent(config.identity.githubUsername.trim() || 'octocat');
  return `${base}/api/top-langs/?username=${user}&layout=compact${buildStatsStyleParams(config, mode)}`;
}

export function buildRepoPinUrl(
  config: ProfileConfig,
  repo: string,
  mode: 'dark' | 'light' = 'dark'
): string {
  const base = normalizeStatsBaseUrl(config.stats.customStatsBaseUrl);
  const user = encodeURIComponent(config.identity.githubUsername.trim() || 'octocat');
  return `${base}/api/pin/?username=${user}&repo=${encodeURIComponent(repo.trim())}${buildStatsStyleParams(config, mode)}`;
}

export function buildStreakUrl(config: ProfileConfig, mode: 'dark' | 'light' = 'dark'): string {
  const user = encodeURIComponent(config.identity.githubUsername.trim() || 'octocat');
  const hideBorder = config.stats.hideBorder ? '&hide_border=true' : '';
  const radius = `&border_radius=${Math.max(0, Math.min(20, config.stats.borderRadius))}`;

  if (config.stats.statsTheme !== 'custom') {
    return `https://streak-stats.demolab.com?user=${user}&theme=${config.stats.statsTheme}${hideBorder}${radius}`;
  }

  const bg = mode === 'dark' ? '0d1117' : 'ffffff';
  const border = mode === 'dark' ? '30363d' : 'd0d7de';
  const nums = mode === 'dark' ? 'ffffff' : '1f2328';
  const labels = mode === 'dark' ? '8b949e' : '57606a';
  const currLabel = mode === 'dark' ? config.theme.accent : config.theme.primary;
  return `https://streak-stats.demolab.com?user=${user}&background=${bg}&border=${border}&stroke=${border}&ring=${config.theme.ring}&fire=${config.theme.fire}&currStreakNum=${nums}&sideNums=${nums}&currStreakLabel=${currLabel}&sideLabels=${labels}&dates=${labels}${hideBorder}${radius}`;
}

export function buildActivityGraphUrl(config: ProfileConfig, mode: 'dark' | 'light' = 'dark'): string {
  const user = encodeURIComponent(config.identity.githubUsername.trim() || 'octocat');
  const bg = mode === 'dark' ? '0d1117' : 'ffffff';
  const color = mode === 'dark' ? 'c9d1d9' : '1f2328';
  const line = config.theme.gradEnd;
  const point = config.theme.accent;
  const area = config.activityGraph.areaFill ? '&area=true' : '';
  const hideBorder = config.stats.hideBorder ? '&hide_border=true' : '';
  return `https://github-readme-activity-graph.ashutosh-dwivedi0710.workers.dev/graph?username=${user}&bg_color=${bg}&color=${color}&line=${line}&point=${point}${area}${hideBorder}`;
}

export function buildSocialLinks(config: ProfileConfig): Array<{
  key: string;
  href: string;
  badgeUrl: string;
  alt: string;
}> {
  const s = config.socials;
  const style = s.badgeStyle || 'flat-square';
  const items: Array<{ key: string; href: string; badgeUrl: string; alt: string }> = [];

  if (s.email.trim()) {
    const email = s.email.trim();
    items.push({
      key: 'email',
      href: `mailto:${email}`,
      badgeUrl: `https://img.shields.io/badge/email-${escapeShieldsSegment(email)}-161b22?style=${style}&logo=gmail&logoColor=EA4335&labelColor=0d1117`,
      alt: 'Email',
    });
  }

  const portfolioUrl = normalizeUrl(s.portfolioUrl);
  if (portfolioUrl) {
    const display = portfolioUrl.replace(/^https?:\/\//i, '').replace(/\/+$/, '');
    items.push({
      key: 'portfolio',
      href: portfolioUrl,
      badgeUrl: `https://img.shields.io/badge/portfolio-${escapeShieldsSegment(display)}-${config.theme.primary}?style=${style}&logo=vercel&logoColor=white&labelColor=0d1117`,
      alt: 'Portfolio',
    });
  }

  const ig = normalizeHandle(s.instagram);
  if (ig) {
    items.push({
      key: 'instagram',
      href: `https://instagram.com/${ig}`,
      badgeUrl: `https://img.shields.io/badge/instagram-${escapeShieldsSegment('@' + ig)}-161b22?style=${style}&logo=instagram&logoColor=E4405F&labelColor=0d1117`,
      alt: 'Instagram',
    });
  }

  const tt = normalizeHandle(s.tiktok);
  if (tt) {
    items.push({
      key: 'tiktok',
      href: `https://tiktok.com/@${tt}`,
      badgeUrl: `https://img.shields.io/badge/tiktok-${escapeShieldsSegment('@' + tt)}-161b22?style=${style}&logo=tiktok&logoColor=white&labelColor=0d1117`,
      alt: 'TikTok',
    });
  }

  const li = normalizeHandle(s.linkedin);
  if (li) {
    items.push({
      key: 'linkedin',
      href: `https://linkedin.com/in/${li}`,
      badgeUrl: `https://img.shields.io/badge/linkedin-${escapeShieldsSegment(li)}-161b22?style=${style}&logo=linkedin&logoColor=0A66C2&labelColor=0d1117`,
      alt: 'LinkedIn',
    });
  }

  if (s.discord.trim()) {
    const dc = s.discord.trim();
    const href = /^https?:\/\//i.test(dc)
      ? normalizeUrl(dc)
      : `https://discord.com/users/${encodeURIComponent(dc)}`;
    if (href) {
      items.push({
        key: 'discord',
        href,
        badgeUrl: `https://img.shields.io/badge/discord-${escapeShieldsSegment(dc.replace(/^https?:\/\//i, ''))}-161b22?style=${style}&logo=discord&logoColor=5865F2&labelColor=0d1117`,
        alt: 'Discord',
      });
    }
  }

  const yt = normalizeHandle(s.youtube);
  if (yt) {
    items.push({
      key: 'youtube',
      href: `https://youtube.com/@${yt}`,
      badgeUrl: `https://img.shields.io/badge/youtube-${escapeShieldsSegment('@' + yt)}-161b22?style=${style}&logo=youtube&logoColor=FF0000&labelColor=0d1117`,
      alt: 'YouTube',
    });
  }

  const xh = normalizeHandle(s.xTwitter);
  if (xh) {
    items.push({
      key: 'x',
      href: `https://x.com/${xh}`,
      badgeUrl: `https://img.shields.io/badge/x-${escapeShieldsSegment('@' + xh)}-161b22?style=${style}&logo=x&logoColor=white&labelColor=0d1117`,
      alt: 'X',
    });
  }

  return items;
}

function renderSection(config: ProfileConfig, sectionId: SectionId): string | null {
  const align = config.theme.alignment;
  const user = config.identity.githubUsername.trim() || 'octocat';

  switch (sectionId) {
    case 'header': {
      const mode = config.identity.headerMode;
      if (mode === 'none') return null;

      if (mode === 'hero-card') {
        const assetPath = escapeHtml(getHeroAssetPath(config));
        const ctaUrl = normalizeUrl(config.heroCard.ctaUrl || config.socials.portfolioUrl);
        const alt = escapeHtml(config.identity.displayName || user);
        const imgTag = `<img src="${assetPath}" width="100%" alt="${alt}" />`;
        return ctaUrl
          ? `<!-- HERO PROFILE CARD -->\n<p align="center">\n  <a href="${escapeHtml(ctaUrl)}">\n    ${imgTag}\n  </a>\n</p>`
          : `<!-- HERO PROFILE CARD -->\n<p align="center">\n  ${imgTag}\n</p>`;
      }

      if (mode === 'custom-image') {
        const url = normalizeUrl(config.identity.customBannerUrl);
        if (!url) return null;
        const alt = escapeHtml(config.identity.displayName || user);
        const link = normalizeUrl(config.identity.customBannerLink);
        const imgTag = `<img src="${escapeHtml(url)}" width="100%" alt="${alt}" />`;
        return link
          ? `<!-- CUSTOM HEADER BANNER -->\n<p align="center">\n  <a href="${escapeHtml(link)}">\n    ${imgTag}\n  </a>\n</p>`
          : `<!-- CUSTOM HEADER BANNER -->\n<p align="center">\n  ${imgTag}\n</p>`;
      }

      if (config.identity.bannerStyle === 'none') return null;
      return `<!-- HEADER BANNER -->\n<p align="center">\n  <img src="${buildHeaderBannerUrl(config)}" width="100%" alt="${escapeHtml(config.identity.displayName || user)}" />\n</p>`;
    }

    case 'typingAndBadges': {
      const parts: string[] = [];
      const typingUrl = buildTypingSvgUrl(config);
      const linkTarget = normalizeUrl(config.socials.portfolioUrl) || `https://github.com/${encodeURIComponent(user)}`;
      parts.push(`  <a href="${escapeHtml(linkTarget)}">\n    <img src="${typingUrl}" alt="Typing SVG" />\n  </a>`);

      const badges: string[] = [];
      if (config.identity.showViewsBadge) {
        badges.push(
          `    <img src="https://komarev.com/ghpvc/?username=${encodeURIComponent(user)}&label=Views&color=${config.theme.primary}&style=flat-square" alt="Profile Views" />`
        );
      }
      if (config.identity.showFollowersBadge) {
        badges.push(
          `    <img src="https://img.shields.io/github/followers/${encodeURIComponent(user)}?label=Followers&style=flat-square&color=${config.theme.primary}&labelColor=161b22" alt="Followers" />`
        );
      }
      if (badges.length > 0) {
        parts.push(`  <p>\n${badges.join('\n')}\n  </p>`);
      }

      return `<div align="${align}">\n${parts.join('\n\n')}\n</div>`;
    }

    case 'about': {
      const blocks: string[] = [];
      const heading = config.about.heading.trim() || 'About Me';
      blocks.push(`### ${heading}`);

      if (config.about.style === 'paragraphs' || config.about.style === 'both') {
        const paras = config.about.paragraphs.map((p) => p.trim()).filter(Boolean);
        blocks.push(...paras);
      }

      if (config.about.style === 'bullets' || config.about.style === 'both') {
        const bullets = config.about.bullets
          .map((b) => b.trim())
          .filter(Boolean)
          .map((b) => `- ${b}`);
        if (bullets.length > 0) blocks.push(bullets.join('\n'));
      }

      if (blocks.length <= 1) return null;
      return blocks.join('\n\n');
    }

    case 'currentlyWorking': {
      const cw = config.currentlyWorking;
      const lines: string[] = [];
      if (cw.workingOn.trim()) lines.push(`- **Currently working on:** ${cw.workingOn.trim()}`);
      if (cw.learning.trim()) lines.push(`- **Currently learning:** ${cw.learning.trim()}`);
      if (cw.collaborateOn.trim()) lines.push(`- **Open to collaborate on:** ${cw.collaborateOn.trim()}`);
      if (cw.askMeAbout.trim()) lines.push(`- **Ask me about:** ${cw.askMeAbout.trim()}`);
      if (lines.length === 0) return null;
      return `### ${cw.heading.trim() || 'Currently Working On'}\n\n${lines.join('\n')}`;
    }

    case 'techStack': {
      const allIcons = config.techStack.categories.flatMap((c) => c.icons).filter(Boolean);
      if (allIcons.length === 0) return null;
      const heading = config.techStack.heading.trim() || 'Tech Stack';
      const layout = config.techStack.layout;

      if (layout === 'skillicons-grid') {
        const unique = Array.from(new Set(allIcons));
        return `<div align="${align}">\n\n### ${heading}\n\n<p>\n  <img src="https://skillicons.dev/icons?i=${unique.join(',')}&perline=${config.techStack.perLine}" alt="Tech Stack" />\n</p>\n\n</div>`;
      }

      if (layout === 'skillicons-categorized') {
        const catBlocks = config.techStack.categories
          .filter((c) => c.icons.length > 0)
          .map(
            (c) =>
              `**${c.title.trim() || 'Stack'}**\n<p>\n  <img src="https://skillicons.dev/icons?i=${c.icons.join(',')}" alt="${escapeHtml(c.title.trim() || 'Stack')}" />\n</p>`
          );
        return `<div align="${align}">\n\n### ${heading}\n\n${catBlocks.join('\n\n')}\n\n</div>`;
      }

      const styleParam = layout === 'shields-badge' ? 'for-the-badge' : 'flat-square';
      const unique = Array.from(new Set(allIcons));
      const badgeLines = unique.map((id) => {
        const meta = TECH_MAP[id];
        const label = meta ? meta.label : id;
        const color = meta ? meta.color : '161b22';
        const logo = meta ? meta.shieldLogo : id;
        return `  <img src="https://img.shields.io/badge/${escapeShieldsSegment(label)}-${color}?style=${styleParam}&logo=${logo}&logoColor=white" alt="${label}" />`;
      });

      return `<div align="${align}">\n\n### ${heading}\n\n<p>\n${badgeLines.join('\n')}\n</p>\n\n</div>`;
    }

    case 'featuredProjects': {
      const fp = config.featuredProjects;
      const validItems = fp.items.filter((p) => p.title.trim() || p.repo.trim());
      if (validItems.length === 0) return null;
      const heading = fp.heading.trim() || 'Featured Projects';

      if (fp.mode === 'repo-pins') {
        const pinLines = validItems
          .filter((p) => p.repo.trim())
          .map((p) => {
            const href = normalizeUrl(p.url) || `https://github.com/${encodeURIComponent(user)}/${encodeURIComponent(p.repo.trim())}`;
            return `  <a href="${escapeHtml(href)}">\n    <img src="${buildRepoPinUrl(config, p.repo, 'dark')}" alt="${escapeHtml(p.title || p.repo)}" />\n  </a>`;
          });
        if (pinLines.length === 0) return null;
        return `<div align="${align}">\n\n### ${heading}\n\n<p>\n${pinLines.join('\n')}\n</p>\n\n</div>`;
      }

      const rows = validItems.map((p) => {
        const name = escapeMdCell(p.title || p.repo);
        const href = normalizeUrl(p.url) || (p.repo.trim() ? `https://github.com/${encodeURIComponent(user)}/${encodeURIComponent(p.repo.trim())}` : '');
        const linked = href ? `[**${name}**](${href})` : `**${name}**`;
        return `| ${linked} | ${escapeMdCell(p.description)} | \`${escapeMdCell(p.tech) || '-'}\` |`;
      });

      return `### ${heading}\n\n| Project | Description | Tech |\n| :--- | :--- | :--- |\n${rows.join('\n')}`;
    }

    case 'focusTable': {
      const cols = config.focusTable.columns.filter((c) => c.title.trim() || c.items.some((i) => i.trim()));
      if (cols.length === 0) return null;
      const heading = config.focusTable.heading.trim() || 'What I Focus On';
      const headers = cols.map((c) => `    <th align="center" width="160">${escapeHtml(c.title.trim())}</th>`).join('\n');
      const cells = cols
        .map((c) => {
          const lines = c.items.map((i) => escapeHtml(i.trim())).filter(Boolean).join('<br/>\n      ');
          return `    <td align="center" valign="top">\n      ${lines}\n    </td>`;
        })
        .join('\n');

      return `<div align="${align}">\n\n### ${heading}\n\n<table>\n  <tr>\n${headers}\n  </tr>\n  <tr>\n${cells}\n  </tr>\n</table>\n\n</div>`;
    }

    case 'githubStats': {
      const { showStatsCard, showTopLangs, showStreak, cardHeight } = config.stats;
      if (!showStatsCard && !showTopLangs && !showStreak) return null;
      const heading = config.stats.heading.trim() || 'GitHub Stats';
      const blocks: string[] = [`### ${heading}`];

      const topRow: string[] = [];
      if (showStatsCard) {
        topRow.push(`  <img height="${cardHeight}" src="${buildStatsCardUrl(config, 'dark')}" alt="${escapeHtml(user)} GitHub Stats" />`);
      }
      if (showTopLangs) {
        topRow.push(`  <img height="${cardHeight}" src="${buildTopLangsUrl(config, 'dark')}" alt="Most Used Languages" />`);
      }
      if (topRow.length > 0) {
        blocks.push(`<p>\n${topRow.join('\n')}\n</p>`);
      }

      if (showStreak) {
        blocks.push(`<p>\n  <img height="${cardHeight}" src="${buildStreakUrl(config, 'dark')}" alt="GitHub Streak" />\n</p>`);
      }

      return `<div align="${align}">\n\n${blocks.join('\n\n')}\n\n</div>`;
    }

    case 'activityGraph': {
      const heading = config.activityGraph.heading.trim() || 'Activity Graph';
      return `<div align="${align}">\n\n### ${heading}\n\n<p>\n  <img src="${buildActivityGraphUrl(config, 'dark')}" width="100%" alt="GitHub Activity Graph" />\n</p>\n\n</div>`;
    }

    case 'snake': {
      const encodedUser = encodeURIComponent(user);
      return `<div align="${align}">\n  <picture>\n    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/${encodedUser}/${encodedUser}/output/github-contribution-grid-snake-dark.svg" />\n    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/${encodedUser}/${encodedUser}/output/github-contribution-grid-snake.svg" />\n    <img alt="GitHub contribution grid snake animation" src="https://raw.githubusercontent.com/${encodedUser}/${encodedUser}/output/github-contribution-grid-snake-dark.svg" />\n  </picture>\n</div>`;
    }

    case 'socials': {
      const links = buildSocialLinks(config);
      if (links.length === 0) return null;
      const heading = config.socials.heading.trim() || 'Reach Me';
      const anchorLines = links
        .map((l) => `  <a href="${escapeHtml(l.href)}">\n    <img src="${l.badgeUrl}" alt="${escapeHtml(l.alt)}" />\n  </a>`)
        .join('\n');

      return `<div align="${align}">\n\n### ${heading}\n\n<p>\n${anchorLines}\n</p>\n\n</div>`;
    }

    case 'customMarkdown': {
      const raw = config.customMarkdown.content.trim();
      return raw || null;
    }

    case 'quote': {
      const text = config.quote.text.trim();
      if (!text) return null;
      if (config.quote.style === 'italic') {
        return `<div align="${align}">\n  <sub><em>"${escapeHtml(text)}"</em></sub>\n</div>`;
      }
      return `\`\`\`text\n${text}\n\`\`\``;
    }

    case 'footer': {
      if (config.identity.footerStyle === 'none') return null;
      return `<!-- FOOTER BANNER -->\n<p align="center">\n  <img src="${buildFooterBannerUrl(config)}" width="100%" alt="" />\n</p>`;
    }

    default:
      return null;
  }
}

export function generateReadmeMarkdown(config: ProfileConfig): string {
  const rendered: Array<{ id: SectionId; md: string }> = [];

  for (const id of config.sectionOrder) {
    if (!config.enabledSections[id]) continue;
    const md = renderSection(config, id);
    if (md) rendered.push({ id, md });
  }

  const parts: string[] = [];
  for (let i = 0; i < rendered.length; i++) {
    const current = rendered[i];
    const prev = rendered[i - 1];
    const skipDivider =
      i === 0 ||
      prev.id === 'header' ||
      current.id === 'footer' ||
      current.id === 'quote' ||
      (prev.id === 'githubStats' && current.id === 'snake');

    if (!skipDivider) {
      parts.push('---');
    }
    parts.push(current.md);
  }

  return parts.join('\n\n') + '\n';
}

export function generateSnakeWorkflow(branch = 'main'): string {
  const safeBranch = branch.replace(/[\r\n]+/g, ' ').trim() || 'main';
  return `name: Generate Snake Animation

on:
  schedule:
    - cron: "0 0 * * *"
  workflow_dispatch:
  push:
    branches:
      - ${JSON.stringify(safeBranch)}

jobs:
  generate:
    permissions:
      contents: write
    runs-on: ubuntu-latest
    timeout-minutes: 5

    steps:
      - name: Generate github-contribution-grid-snake.svg
        uses: Platane/snk/svg-only@v3
        with:
          github_user_name: \${{ github.repository_owner }}
          outputs: |
            dist/github-contribution-grid-snake.svg
            dist/github-contribution-grid-snake-dark.svg?palette=github-dark

      - name: Push to output branch
        uses: crazy-max/ghaction-github-pages@v4
        with:
          target_branch: output
          build_dir: dist
        env:
          GITHUB_TOKEN: \${{ secrets.GITHUB_TOKEN }}
`;
}
