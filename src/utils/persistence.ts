import { createDefaultConfig, DEFAULT_SECTION_ORDER } from '../data/presets.ts';
import type {
  AccordionItem,
  CustomBadgeItem,
  ExperienceItem,
  FocusColumn,
  HeroMetric,
  ProfileConfig,
  ProjectItem,
  SectionId,
  StudioTheme,
  TechCategory,
} from '../types/profile.ts';
import { isSafeImageDataUrl, sanitizeHex } from './heroCardSvg.ts';

const STORAGE_KEY = 'mdstudio_fizzdev_config_v1';
const THEME_KEY = 'mdstudio_fizzdev_studio_theme';

const isRecord = (v: unknown): v is Record<string, unknown> =>
  Boolean(v) && typeof v === 'object' && !Array.isArray(v);
const asStr = (v: unknown, fallback: string) => (typeof v === 'string' ? v : fallback);
const asBool = (v: unknown, fallback: boolean) => (typeof v === 'boolean' ? v : fallback);
const asNum = (v: unknown, fallback: number) =>
  typeof v === 'number' && Number.isFinite(v) ? v : fallback;
const asStrArr = (v: unknown, fallback: string[]) =>
  Array.isArray(v) ? v.filter((item): item is string => typeof item === 'string') : fallback;
const asOneOf = <T extends string>(v: unknown, allowed: readonly T[], fallback: T): T =>
  typeof v === 'string' && (allowed as readonly string[]).includes(v) ? (v as T) : fallback;

const TEMPLATES = [
  'modern-hybrid',
  'editorial-hero',
  'clean-minimal',
  'structured-detailed',
  'showcase-builder',
  'bento-creator',
  'terminal-hacker',
  'job-seeker-cv',
  'aesthetic-visual',
  'oss-maintainer',
] as const;
const HEADER_MODES = ['capsule', 'hero-card', 'custom-image', 'none'] as const;
const BANNER_STYLES = ['waving', 'soft', 'rect', 'rounded', 'slice', 'shark', 'cylinder', 'egg', 'transparent', 'blur', 'none'] as const;
const BANNER_ANIMS = ['none', 'fadeIn', 'scaleIn', 'blink', 'twinkling'] as const;
const HERO_LAYOUTS = ['top', 'split', 'bento', 'terminal', 'glass'] as const;
const HERO_BACKDROPS = [
  'misty-mountain',
  'coastal-dusk',
  'ember-horizon',
  'studio-mesh',
  'midnight-aurora',
  'cyber-grid',
  'sakura-mist',
  'obsidian-waves',
] as const;
const AVATAR_SHAPES = ['circle', 'squircle'] as const;
const COVER_FADES = ['soft', 'medium', 'strong'] as const;
const ALERT_KINDS = ['NOTE', 'TIP', 'IMPORTANT', 'WARNING', 'CAUTION'] as const;
const STACK_LAYOUTS = ['skillicons-categorized', 'skillicons-grid', 'shields-flat', 'shields-badge'] as const;
const STATS_THEMES = ['custom', 'tokyonight', 'radical', 'dracula', 'gruvbox', 'transparent'] as const;
const BADGE_STYLES = ['flat-square', 'for-the-badge', 'plastic'] as const;

export function mergeWithDefaults(partial: unknown): ProfileConfig {
  const base = createDefaultConfig();
  if (!isRecord(partial)) return base;

  const rawOrder = Array.isArray(partial.sectionOrder) ? partial.sectionOrder : [];
  const validOrder = Array.from(
    new Set(
      rawOrder.filter((id): id is SectionId => DEFAULT_SECTION_ORDER.includes(id as SectionId))
    )
  );
  const missing = DEFAULT_SECTION_ORDER.filter((id) => !validOrder.includes(id));

  const enabledRaw = isRecord(partial.enabledSections) ? partial.enabledSections : {};
  const enabledSections = { ...base.enabledSections };
  for (const id of DEFAULT_SECTION_ORDER) {
    enabledSections[id] = asBool(enabledRaw[id], base.enabledSections[id]);
  }

  const th = isRecord(partial.theme) ? partial.theme : {};
  const id = isRecord(partial.identity) ? partial.identity : {};
  const hc = isRecord(partial.heroCard) ? partial.heroCard : {};
  const ab = isRecord(partial.about) ? partial.about : {};
  const ca = isRecord(partial.calloutAlert) ? partial.calloutAlert : {};
  const cw = isRecord(partial.currentlyWorking) ? partial.currentlyWorking : {};
  const ts = isRecord(partial.techStack) ? partial.techStack : {};
  const fp = isRecord(partial.featuredProjects) ? partial.featuredProjects : {};
  const et = isRecord(partial.experienceTimeline) ? partial.experienceTimeline : {};
  const ft = isRecord(partial.focusTable) ? partial.focusTable : {};
  const st = isRecord(partial.stats) ? partial.stats : {};
  const ag = isRecord(partial.activityGraph) ? partial.activityGraph : {};
  const so = isRecord(partial.socials) ? partial.socials : {};
  const sl = isRecord(partial.supportLinks) ? partial.supportLinks : {};
  const cb = isRecord(partial.customBadges) ? partial.customBadges : {};
  const ac = isRecord(partial.accordion) ? partial.accordion : {};
  const cm = isRecord(partial.customMarkdown) ? partial.customMarkdown : {};
  const qt = isRecord(partial.quote) ? partial.quote : {};

  const metrics: HeroMetric[] = Array.isArray(hc.metrics)
    ? hc.metrics
        .filter(isRecord)
        .slice(0, 3)
        .map((m, idx) => ({
          value: asStr(m.value, base.heroCard.metrics[idx]?.value ?? ''),
          label: asStr(m.label, base.heroCard.metrics[idx]?.label ?? ''),
        }))
    : [];

  const categories: TechCategory[] | null = Array.isArray(ts.categories)
    ? ts.categories.filter(isRecord).map((c, idx) => ({
        id: asStr(c.id, `cat-${idx}`),
        title: asStr(c.title, 'Stack'),
        icons: asStrArr(c.icons, []),
      }))
    : null;

  const projects: ProjectItem[] | null = Array.isArray(fp.items)
    ? fp.items.filter(isRecord).map((p, idx) => ({
        id: asStr(p.id, `proj-${idx}`),
        repo: asStr(p.repo, ''),
        title: asStr(p.title, ''),
        description: asStr(p.description, ''),
        tech: asStr(p.tech, ''),
        url: asStr(p.url, ''),
      }))
    : null;

  const columns: FocusColumn[] | null = Array.isArray(ft.columns)
    ? ft.columns.filter(isRecord).map((c, idx) => ({
        id: asStr(c.id, `col-${idx}`),
        title: asStr(c.title, ''),
        items: asStrArr(c.items, []),
      }))
    : null;

  const experiences: ExperienceItem[] | null = Array.isArray(et.items)
    ? et.items.filter(isRecord).map((item, idx) => ({
        id: asStr(item.id, `exp-${idx}`),
        period: asStr(item.period, ''),
        role: asStr(item.role, ''),
        org: asStr(item.org, ''),
        summary: asStr(item.summary, ''),
      }))
    : null;

  const customBadges: CustomBadgeItem[] | null = Array.isArray(cb.items)
    ? cb.items.filter(isRecord).map((item, idx) => ({
        id: asStr(item.id, `badge-${idx}`),
        label: asStr(item.label, ''),
        message: asStr(item.message, ''),
        color: sanitizeHex(item.color, base.theme.primary),
        logo: asStr(item.logo, ''),
        url: asStr(item.url, ''),
        style: asOneOf(item.style, BADGE_STYLES, 'flat-square'),
      }))
    : null;

  const accordionItems: AccordionItem[] | null = Array.isArray(ac.items)
    ? ac.items.filter(isRecord).map((item, idx) => ({
        id: asStr(item.id, `acc-${idx}`),
        title: asStr(item.title, ''),
        body: asStr(item.body, ''),
        defaultOpen: asBool(item.defaultOpen, false),
      }))
    : null;

  return {
    version: 3,
    templateId: asOneOf(partial.templateId, TEMPLATES, base.templateId),
    sectionOrder: [...validOrder, ...missing],
    enabledSections,
    theme: {
      preset: asStr(th.preset, base.theme.preset),
      gradMid: sanitizeHex(th.gradMid, base.theme.gradMid),
      gradEnd: sanitizeHex(th.gradEnd, base.theme.gradEnd),
      accent: sanitizeHex(th.accent, base.theme.accent),
      primary: sanitizeHex(th.primary, base.theme.primary),
      ring: sanitizeHex(th.ring, base.theme.ring),
      fire: sanitizeHex(th.fire, base.theme.fire),
      alignment: asOneOf(th.alignment, ['center', 'left'] as const, base.theme.alignment),
    },
    identity: {
      githubUsername: asStr(id.githubUsername, base.identity.githubUsername),
      displayName: asStr(id.displayName, base.identity.displayName),
      subtitle: asStr(id.subtitle, base.identity.subtitle),
      headerMode: asOneOf(id.headerMode, HEADER_MODES, base.identity.headerMode),
      bannerStyle: asOneOf(id.bannerStyle, BANNER_STYLES, base.identity.bannerStyle),
      bannerAnimation: asOneOf(id.bannerAnimation, BANNER_ANIMS, base.identity.bannerAnimation),
      bannerHeight: asNum(id.bannerHeight, base.identity.bannerHeight),
      bannerFontSize: asNum(id.bannerFontSize, base.identity.bannerFontSize),
      customBannerUrl: asStr(id.customBannerUrl, base.identity.customBannerUrl),
      customBannerLink: asStr(id.customBannerLink, base.identity.customBannerLink),
      footerStyle: asOneOf(id.footerStyle, BANNER_STYLES, base.identity.footerStyle),
      typingLines: asStrArr(id.typingLines, base.identity.typingLines),
      showViewsBadge: asBool(id.showViewsBadge, base.identity.showViewsBadge),
      showFollowersBadge: asBool(id.showFollowersBadge, base.identity.showFollowersBadge),
    },
    heroCard: {
      layout: asOneOf(hc.layout, HERO_LAYOUTS, base.heroCard.layout),
      cardTheme: asOneOf(hc.cardTheme, ['light', 'dark'] as const, base.heroCard.cardTheme),
      backdrop: asOneOf(hc.backdrop, HERO_BACKDROPS, base.heroCard.backdrop),
      avatarShape: asOneOf(hc.avatarShape, AVATAR_SHAPES, base.heroCard.avatarShape),
      coverFade: asOneOf(hc.coverFade, COVER_FADES, base.heroCard.coverFade),
      avatarDataUrl: isSafeImageDataUrl(hc.avatarDataUrl) ? hc.avatarDataUrl : '',
      coverDataUrl: isSafeImageDataUrl(hc.coverDataUrl) ? hc.coverDataUrl : '',
      coverPosition: asOneOf(hc.coverPosition, ['top', 'center', 'bottom'] as const, base.heroCard.coverPosition),
      exportFormat: asOneOf(hc.exportFormat, ['png', 'svg'] as const, base.heroCard.exportFormat),
      assetPath: asStr(hc.assetPath, base.heroCard.assetPath),
      tagline: asStr(hc.tagline, base.heroCard.tagline),
      role: asStr(hc.role, base.heroCard.role),
      location: asStr(hc.location, base.heroCard.location),
      metrics: metrics.length > 0 ? metrics : base.heroCard.metrics,
      ctaLabel: asStr(hc.ctaLabel, base.heroCard.ctaLabel),
      ctaUrl: asStr(hc.ctaUrl, base.heroCard.ctaUrl),
    },
    about: {
      heading: asStr(ab.heading, base.about.heading),
      style: asOneOf(ab.style, ['paragraphs', 'bullets', 'both'] as const, base.about.style),
      paragraphs: asStrArr(ab.paragraphs, base.about.paragraphs),
      bullets: asStrArr(ab.bullets, base.about.bullets),
    },
    calloutAlert: {
      kind: asOneOf(ca.kind, ALERT_KINDS, base.calloutAlert.kind),
      title: asStr(ca.title, base.calloutAlert.title),
      message: asStr(ca.message, base.calloutAlert.message),
    },
    currentlyWorking: {
      heading: asStr(cw.heading, base.currentlyWorking.heading),
      workingOn: asStr(cw.workingOn, base.currentlyWorking.workingOn),
      learning: asStr(cw.learning, base.currentlyWorking.learning),
      collaborateOn: asStr(cw.collaborateOn, base.currentlyWorking.collaborateOn),
      askMeAbout: asStr(cw.askMeAbout, base.currentlyWorking.askMeAbout),
    },
    techStack: {
      heading: asStr(ts.heading, base.techStack.heading),
      layout: asOneOf(ts.layout, STACK_LAYOUTS, base.techStack.layout),
      perLine: asNum(ts.perLine, base.techStack.perLine),
      categories: categories ?? base.techStack.categories,
    },
    featuredProjects: {
      heading: asStr(fp.heading, base.featuredProjects.heading),
      mode: asOneOf(fp.mode, ['repo-pins', 'table'] as const, base.featuredProjects.mode),
      items: projects ?? base.featuredProjects.items,
    },
    experienceTimeline: {
      heading: asStr(et.heading, base.experienceTimeline.heading),
      items: experiences ?? base.experienceTimeline.items,
    },
    focusTable: {
      heading: asStr(ft.heading, base.focusTable.heading),
      columns: columns ?? base.focusTable.columns,
    },
    stats: {
      heading: asStr(st.heading, base.stats.heading),
      customStatsBaseUrl: asStr(st.customStatsBaseUrl, base.stats.customStatsBaseUrl),
      statsTheme: asOneOf(st.statsTheme, STATS_THEMES, base.stats.statsTheme),
      hideBorder: asBool(st.hideBorder, base.stats.hideBorder),
      borderRadius: asNum(st.borderRadius, base.stats.borderRadius),
      showStatsCard: asBool(st.showStatsCard, base.stats.showStatsCard),
      showTopLangs: asBool(st.showTopLangs, base.stats.showTopLangs),
      showStreak: asBool(st.showStreak, base.stats.showStreak),
      cardHeight: asNum(st.cardHeight, base.stats.cardHeight),
      snakeBranch: asStr(st.snakeBranch, base.stats.snakeBranch),
    },
    activityGraph: {
      heading: asStr(ag.heading, base.activityGraph.heading),
      areaFill: asBool(ag.areaFill, base.activityGraph.areaFill),
    },
    socials: {
      heading: asStr(so.heading, base.socials.heading),
      badgeStyle: asOneOf(so.badgeStyle, BADGE_STYLES, base.socials.badgeStyle),
      email: asStr(so.email, base.socials.email),
      portfolioUrl: asStr(so.portfolioUrl, base.socials.portfolioUrl),
      instagram: asStr(so.instagram, base.socials.instagram),
      tiktok: asStr(so.tiktok, base.socials.tiktok),
      linkedin: asStr(so.linkedin, base.socials.linkedin),
      discord: asStr(so.discord, base.socials.discord),
      youtube: asStr(so.youtube, base.socials.youtube),
      xTwitter: asStr(so.xTwitter, base.socials.xTwitter),
    },
    supportLinks: {
      heading: asStr(sl.heading, base.supportLinks.heading),
      saweria: asStr(sl.saweria, base.supportLinks.saweria),
      trakteer: asStr(sl.trakteer, base.supportLinks.trakteer),
      kofi: asStr(sl.kofi, base.supportLinks.kofi),
      buyMeACoffee: asStr(sl.buyMeACoffee, base.supportLinks.buyMeACoffee),
      githubSponsors: asStr(sl.githubSponsors, base.supportLinks.githubSponsors),
    },
    customBadges: {
      heading: asStr(cb.heading, base.customBadges.heading),
      items: customBadges ?? base.customBadges.items,
    },
    accordion: {
      heading: asStr(ac.heading, base.accordion.heading),
      items: accordionItems ?? base.accordion.items,
    },
    customMarkdown: {
      content: asStr(cm.content, base.customMarkdown.content),
    },
    quote: {
      text: asStr(qt.text, base.quote.text),
      style: asOneOf(qt.style, ['codeblock', 'italic'] as const, base.quote.style),
    },
  };
}

function stripPhotos(config: ProfileConfig): ProfileConfig {
  return {
    ...config,
    heroCard: { ...config.heroCard, avatarDataUrl: '', coverDataUrl: '' },
  };
}

export function encodeConfigToHash(config: ProfileConfig): string {
  // shortcut: native base64url without extra compression library; upgrade to lz-string if configs exceed ~6KB
  const json = JSON.stringify(stripPhotos(config));
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeConfigFromHash(encoded: string): ProfileConfig | null {
  try {
    const padded = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const padLength = (4 - (padded.length % 4)) % 4;
    const binary = atob(padded + '='.repeat(padLength));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = mergeWithDefaults(JSON.parse(json));
    // Never accept embedded images from URL hash links
    return stripPhotos(parsed);
  } catch {
    return null;
  }
}

export function loadInitialConfig(): { config: ProfileConfig; fromShareLink: boolean } {
  if (typeof window !== 'undefined') {
    const hash = window.location.hash;
    if (hash.startsWith('#cfg=')) {
      const decoded = decodeConfigFromHash(hash.slice(5));
      if (decoded) return { config: decoded, fromShareLink: true };
    }
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { config: mergeWithDefaults(JSON.parse(saved)), fromShareLink: false };
      }
    } catch {
      // Ignore storage errors in private mode
    }
  }
  return { config: createDefaultConfig(), fromShareLink: false };
}

export function saveConfigToStorage(
  config: ProfileConfig
): 'saved' | 'stripped-photos' | 'failed' {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    return 'saved';
  } catch {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stripPhotos(config)));
      return 'stripped-photos';
    } catch {
      return 'failed';
    }
  }
}

export function loadStudioTheme(): StudioTheme {
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage errors
  }
  return 'dark';
}

export function saveStudioTheme(theme: StudioTheme): void {
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore storage errors
  }
}

export function parseImportedJson(
  rawText: string
): { ok: true; config: ProfileConfig } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(rawText);
    if (!isRecord(parsed) || !('identity' in parsed)) {
      return { ok: false, error: 'INVALID_SCHEMA' };
    }
    return { ok: true, config: mergeWithDefaults(parsed) };
  } catch {
    return { ok: false, error: 'INVALID_JSON' };
  }
}

export function triggerTextDownload(
  filename: string,
  content: string,
  mime = 'text/plain;charset=utf-8'
): void {
  const blob = new Blob([content], { type: mime });
  triggerBlobDownload(filename, blob);
}

export function triggerBlobDownload(filename: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
