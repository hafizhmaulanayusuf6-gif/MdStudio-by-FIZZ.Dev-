import { createDefaultConfig, DEFAULT_SECTION_ORDER } from '../data/presets.ts';
import type { ProfileConfig, SectionId, StudioTheme } from '../types/profile.ts';

const STORAGE_KEY = 'mdstudio_fizzdev_config_v1';
const THEME_KEY = 'mdstudio_fizzdev_studio_theme';

export function mergeWithDefaults(partial: unknown): ProfileConfig {
  const base = createDefaultConfig();
  if (!partial || typeof partial !== 'object') return base;
  const p = partial as Partial<ProfileConfig>;

  const rawOrder = Array.isArray(p.sectionOrder) ? p.sectionOrder : [];
  const validOrder = rawOrder.filter((id): id is SectionId =>
    DEFAULT_SECTION_ORDER.includes(id as SectionId)
  );
  const missing = DEFAULT_SECTION_ORDER.filter((id) => !validOrder.includes(id));

  return {
    version: 2,
    templateId: p.templateId ?? base.templateId,
    sectionOrder: [...validOrder, ...missing],
    enabledSections: { ...base.enabledSections, ...(p.enabledSections ?? {}) },
    theme: { ...base.theme, ...(p.theme ?? {}) },
    identity: { ...base.identity, ...(p.identity ?? {}) },
    heroCard: {
      ...base.heroCard,
      ...(p.heroCard ?? {}),
      metrics: Array.isArray(p.heroCard?.metrics) && p.heroCard.metrics.length > 0
        ? p.heroCard.metrics
        : base.heroCard.metrics,
    },
    about: { ...base.about, ...(p.about ?? {}) },
    currentlyWorking: { ...base.currentlyWorking, ...(p.currentlyWorking ?? {}) },
    techStack: {
      ...base.techStack,
      ...(p.techStack ?? {}),
      categories: Array.isArray(p.techStack?.categories)
        ? p.techStack.categories
        : base.techStack.categories,
    },
    featuredProjects: {
      ...base.featuredProjects,
      ...(p.featuredProjects ?? {}),
      items: Array.isArray(p.featuredProjects?.items)
        ? p.featuredProjects.items
        : base.featuredProjects.items,
    },
    focusTable: {
      ...base.focusTable,
      ...(p.focusTable ?? {}),
      columns: Array.isArray(p.focusTable?.columns)
        ? p.focusTable.columns
        : base.focusTable.columns,
    },
    stats: { ...base.stats, ...(p.stats ?? {}) },
    activityGraph: { ...base.activityGraph, ...(p.activityGraph ?? {}) },
    socials: { ...base.socials, ...(p.socials ?? {}) },
    customMarkdown: { ...base.customMarkdown, ...(p.customMarkdown ?? {}) },
    quote: { ...base.quote, ...(p.quote ?? {}) },
  };
}

export function encodeConfigToHash(config: ProfileConfig): string {
  // Strip uploaded base64 images from share links so URLs stay compact and browser-safe
  const shareable: ProfileConfig = {
    ...config,
    heroCard: {
      ...config.heroCard,
      avatarDataUrl: '',
      coverDataUrl: '',
    },
  };
  // shortcut: native base64url without extra compression library; upgrade to lz-string if configs exceed ~6KB
  const json = JSON.stringify(shareable);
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
    return mergeWithDefaults(JSON.parse(json));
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

export function saveConfigToStorage(config: ProfileConfig): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota issues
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
    if (!parsed || typeof parsed !== 'object' || !('identity' in parsed)) {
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
