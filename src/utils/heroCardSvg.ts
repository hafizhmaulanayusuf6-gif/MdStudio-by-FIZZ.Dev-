import { TECH_MAP } from '../data/techCatalog.ts';
import type {
  AvatarShape,
  CoverFade,
  CoverPosition,
  HeroCardBackdrop,
  ProfileConfig,
} from '../types/profile.ts';

export const SAFE_IMAGE_DATA_URL_RE =
  /^data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/i;

export function sanitizeHex(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  const clean = raw.replace(/^#/, '').trim();
  return /^[0-9a-fA-F]{6}$/.test(clean) ? clean.toLowerCase() : fallback;
}

export function isSafeImageDataUrl(raw: unknown): raw is string {
  return typeof raw === 'string' && SAFE_IMAGE_DATA_URL_RE.test(raw);
}

export function escapeXml(raw: string): string {
  return String(raw)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function getPreserveAspectRatio(pos: CoverPosition): string {
  if (pos === 'top') return 'xMidYMin slice';
  if (pos === 'bottom') return 'xMidYMax slice';
  return 'xMidYMid slice';
}

const BACKDROP_PALETTES: Record<HeroCardBackdrop, [string, string, string, string]> = {
  'misty-mountain': ['#dbe7e2', '#89a899', '#3f6b53', '#1e3a2b'],
  'coastal-dusk': ['#dbeafe', '#60a5fa', '#1e40af', '#0f172a'],
  'ember-horizon': ['#ffedd5', '#fb923c', '#c2410c', '#431407'],
  'studio-mesh': ['#e2e8f0', '#94a3b8', '#475569', '#0f172a'],
  'midnight-aurora': ['#0f172a', '#1e1b4b', '#6d28d9', '#06b6d4'],
  'cyber-grid': ['#090d16', '#0f172a', '#0891b2', '#22d3ee'],
  'sakura-mist': ['#fff1f2', '#fbcfe8', '#f43f5e', '#881337'],
  'obsidian-waves': ['#18181b', '#27272a', '#52525b', '#09090b'],
};

const FADE_STRENGTH: Record<CoverFade, { midOpacity: number; splitMid: number; glassOpacity: number }> = {
  soft: { midOpacity: 0.56, splitMid: 0.86, glassOpacity: 0.68 },
  medium: { midOpacity: 0.82, splitMid: 0.96, glassOpacity: 0.82 },
  strong: { midOpacity: 0.96, splitMid: 1, glassOpacity: 0.92 },
};

function renderBackdropArtwork(
  backdrop: HeroCardBackdrop,
  palette: [string, string, string, string],
  x: number,
  y: number,
  w: number,
  h: number,
  gradId: string
): string {
  const [, , c2, c3] = palette;
  const baseRect = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${gradId})"/>`;

  if (backdrop === 'midnight-aurora') {
    return `${baseRect}
      <path d="M${x},${y + h * 0.65} Q${x + w * 0.28},${y + h * 0.15} ${x + w * 0.58},${y + h * 0.5} T${x + w},${y + h * 0.22} L${x + w},${y + h} L${x},${y + h} Z" fill="${c2}" opacity="0.5"/>
      <path d="M${x},${y + h * 0.82} Q${x + w * 0.35},${y + h * 0.38} ${x + w * 0.72},${y + h * 0.62} T${x + w},${y + h * 0.3} L${x + w},${y + h} L${x},${y + h} Z" fill="${c3}" opacity="0.34"/>
      <ellipse cx="${x + w * 0.76}" cy="${y + h * 0.28}" rx="${w * 0.22}" ry="${h * 0.2}" fill="${c3}" opacity="0.22"/>`;
  }

  if (backdrop === 'cyber-grid') {
    const vLines: string[] = [];
    const hLines: string[] = [];
    for (let i = 1; i < 10; i++) {
      const gx = x + (w / 10) * i;
      vLines.push(`<line x1="${gx}" y1="${y}" x2="${gx}" y2="${y + h}" stroke="${c3}" stroke-opacity="0.16" stroke-width="1"/>`);
    }
    for (let i = 1; i < 6; i++) {
      const gy = y + (h / 6) * i;
      hLines.push(`<line x1="${x}" y1="${gy}" x2="${x + w}" y2="${gy}" stroke="${c2}" stroke-opacity="0.2" stroke-width="1"/>`);
    }
    return `${baseRect}${vLines.join('')}${hLines.join('')}
      <path d="M${x},${y + h * 0.78} L${x + w * 0.5},${y + h * 0.42} L${x + w},${y + h * 0.78}" fill="none" stroke="${c3}" stroke-opacity="0.4" stroke-width="1.5"/>
      <ellipse cx="${x + w * 0.5}" cy="${y + h * 0.42}" rx="${w * 0.32}" ry="${h * 0.16}" fill="${c2}" opacity="0.24"/>`;
  }

  if (backdrop === 'sakura-mist') {
    return `${baseRect}
      <circle cx="${x + w * 0.82}" cy="${y + h * 0.24}" r="${Math.min(w, h) * 0.28}" fill="${c2}" opacity="0.28"/>
      <path d="M${x},${y + h * 0.7} Q${x + w * 0.25},${y + h * 0.38} ${x + w * 0.55},${y + h * 0.66} T${x + w},${y + h * 0.42} L${x + w},${y + h} L${x},${y + h} Z" fill="${c2}" opacity="0.34"/>
      <path d="M${x},${y + h * 0.84} Q${x + w * 0.38},${y + h * 0.52} ${x + w * 0.72},${y + h * 0.78} T${x + w},${y + h * 0.6} L${x + w},${y + h} L${x},${y + h} Z" fill="${c3}" opacity="0.36"/>`;
  }

  if (backdrop === 'obsidian-waves') {
    return `${baseRect}
      <path d="M${x},${y + h * 0.55} C${x + w * 0.22},${y + h * 0.28} ${x + w * 0.42},${y + h * 0.8} ${x + w * 0.68},${y + h * 0.42} C${x + w * 0.82},${y + h * 0.22} ${x + w * 0.92},${y + h * 0.36} ${x + w},${y + h * 0.3} L${x + w},${y + h} L${x},${y + h} Z" fill="${c2}" opacity="0.45"/>
      <path d="M${x},${y + h * 0.74} C${x + w * 0.28},${y + h * 0.5} ${x + w * 0.54},${y + h * 0.92} ${x + w},${y + h * 0.58} L${x + w},${y + h} L${x},${y + h} Z" fill="${c3}" opacity="0.72"/>`;
  }

  // Original natural/studio ridge artwork
  return `${baseRect}
    <path d="M${x},${y + h * 0.7} Q${x + w * 0.16},${y + h * 0.4} ${x + w * 0.32},${y + h * 0.62} T${x + w * 0.64},${y + h * 0.45} T${x + w * 0.92},${y + h * 0.18} L${x + w},${y + h * 0.32} L${x + w},${y + h} L${x},${y + h} Z" fill="${c2}" opacity="0.58"/>
    <path d="M${x},${y + h * 0.8} Q${x + w * 0.22},${y + h * 0.54} ${x + w * 0.42},${y + h * 0.73} T${x + w * 0.8},${y + h * 0.3} L${x + w},${y + h * 0.54} L${x + w},${y + h} L${x},${y + h} Z" fill="${c3}" opacity="0.74"/>
    <ellipse cx="${x + w * 0.32}" cy="${y + h * 0.36}" rx="${w * 0.22}" ry="${h * 0.16}" fill="#ffffff" opacity="0.22"/>`;
}

function avatarClipDef(id: string, x: number, y: number, size: number, shape: AvatarShape): string {
  if (shape === 'squircle') {
    const rx = Math.round(size * 0.26);
    return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${rx}"/></clipPath>`;
  }
  const r = size / 2;
  return `<clipPath id="${id}"><circle cx="${x + r}" cy="${y + r}" r="${r}"/></clipPath>`;
}

function renderAvatarVisual(opts: {
  x: number;
  y: number;
  size: number;
  shape: AvatarShape;
  clipId: string;
  hasAvatar: boolean;
  safeAvatarHref: string;
  bg: string;
  border: string;
  accent: string;
  initials: string;
  withFrame?: boolean;
}): string {
  const { x, y, size, shape, clipId, hasAvatar, safeAvatarHref, bg, border, accent, initials, withFrame } = opts;
  const r = size / 2;
  const rx = Math.round(size * 0.26);
  const framePad = 4;
  const frame = withFrame
    ? shape === 'squircle'
      ? `<rect x="${x - framePad}" y="${y - framePad}" width="${size + framePad * 2}" height="${size + framePad * 2}" rx="${rx + 3}" fill="${bg}"/>`
      : `<circle cx="${x + r}" cy="${y + r}" r="${r + framePad}" fill="${bg}"/>`
    : '';

  if (hasAvatar) {
    const stroke =
      shape === 'squircle'
        ? `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${rx}" fill="none" stroke="${border}" stroke-width="1.5"/>`
        : `<circle cx="${x + r}" cy="${y + r}" r="${r}" fill="none" stroke="${border}" stroke-width="1.5"/>`;
    return `${frame}<image href="${safeAvatarHref}" x="${x}" y="${y}" width="${size}" height="${size}" clip-path="url(#${clipId})" preserveAspectRatio="xMidYMid slice"/>${stroke}`;
  }

  const fillShape =
    shape === 'squircle'
      ? `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${rx}" fill="${accent}"/>`
      : `<circle cx="${x + r}" cy="${y + r}" r="${r}" fill="${accent}"/>`;
  const fontSize = Math.round(size * 0.32);
  return `${frame}${fillShape}<text x="${x + r}" y="${y + r + Math.round(fontSize * 0.36)}" text-anchor="middle" fill="#ffffff" font-size="${fontSize}" font-weight="800" font-family="Plus Jakarta Sans, system-ui, sans-serif">${escapeXml(initials)}</text>`;
}

function getTopTools(config: ProfileConfig): string[] {
  const all = Array.from(new Set(config.techStack.categories.flatMap((c) => c.icons)));
  const labels = all.slice(0, 3).map((id) => TECH_MAP[id]?.label ?? id);
  return labels.length > 0 ? labels : ['Flutter', 'Laravel', 'React'];
}

export function generateHeroCardSvg(config: ProfileConfig): string {
  const { heroCard, identity, theme } = config;
  const isLight = heroCard.cardTheme === 'light';
  const bg = isLight ? '#ffffff' : '#0f131a';
  const ink = isLight ? '#111827' : '#f3f4f6';
  const muted = isLight ? '#5b6370' : '#9ca3af';
  const border = isLight ? '#e2e5eb' : '#262c38';
  const chipBg = isLight ? '#f3f4f6' : '#1b202b';
  const accent = `#${sanitizeHex(theme.gradEnd, 'ea580c')}`;
  const pillBg = isLight ? '#111827' : `#${sanitizeHex(theme.primary, 'c2410c')}`;
  const palette = BACKDROP_PALETTES[heroCard.backdrop] ?? BACKDROP_PALETTES['misty-mountain'];
  const [c0, c1] = palette;
  const fade = FADE_STRENGTH[heroCard.coverFade] ?? FADE_STRENGTH.medium;
  const avatarShape: AvatarShape = heroCard.avatarShape === 'squircle' ? 'squircle' : 'circle';
  const surface = isLight ? '#f4f6f9' : '#161b24';

  const displayName = identity.displayName.trim() || identity.githubUsername.trim() || 'Developer';
  const initials = (
    displayName
      .replace(/[^a-zA-Z0-9\s]/g, ' ')
      .trim()
      .split(/\s+/)
      .map((w) => w[0] || '')
      .join('')
      .slice(0, 2) || 'DEV'
  ).toUpperCase();

  const metaLine = [heroCard.role.trim(), heroCard.location.trim()].filter(Boolean).join('   •   ');
  const tools = getTopTools(config);
  const metrics = heroCard.metrics.slice(0, 3);
  const ctaLabel = heroCard.ctaLabel.trim() || 'Get in touch';
  const par = getPreserveAspectRatio(heroCard.coverPosition);
  const hasCover = isSafeImageDataUrl(heroCard.coverDataUrl);
  const hasAvatar = isSafeImageDataUrl(heroCard.avatarDataUrl);
  const safeCoverHref = hasCover ? escapeXml(heroCard.coverDataUrl) : '';
  const safeAvatarHref = hasAvatar ? escapeXml(heroCard.avatarDataUrl) : '';

  const renderToolsGroup = (x: number, y: number) => {
    let cursor = 0;
    const chips = tools
      .map((label) => {
        const w = Math.max(46, Math.min(72, label.length * 7 + 16));
        const chip = `<rect x="${cursor}" y="0" width="${w}" height="24" rx="6" fill="${chipBg}"/><text x="${cursor + w / 2}" y="16" text-anchor="middle" fill="${ink}" font-size="11" font-weight="600" font-family="Plus Jakarta Sans, system-ui, sans-serif">${escapeXml(label)}</text>`;
        cursor += w + 6;
        return chip;
      })
      .join('');
    return `<g transform="translate(${x},${y})">${chips}<text x="${cursor + 4}" y="16" fill="${ink}" font-size="12" font-weight="700" font-family="Plus Jakarta Sans, system-ui, sans-serif">Tools</text></g>`;
  };

  const renderMetricsGroup = (x: number, y: number) => {
    let cursor = 0;
    return `<g transform="translate(${x},${y})">${metrics
      .map((m, idx) => {
        const colW = 104;
        const divider =
          idx > 0
            ? `<line x1="${cursor - 14}" y1="-15" x2="${cursor - 14}" y2="22" stroke="${border}" stroke-width="1"/>`
            : '';
        const block = `${divider}<text x="${cursor}" y="0" fill="${ink}" font-size="16" font-weight="700" font-family="Plus Jakarta Sans, system-ui, sans-serif">${escapeXml(m.value)}</text><text x="${cursor}" y="18" fill="${muted}" font-size="12" font-family="Plus Jakarta Sans, system-ui, sans-serif">${escapeXml(m.label)}</text>`;
        cursor += colW;
        return block;
      })
      .join('')}</g>`;
  };

  if (heroCard.layout === 'top') {
    const coverLayer = hasCover
      ? `<image href="${safeCoverHref}" x="0" y="0" width="840" height="225" preserveAspectRatio="${par}"/>`
      : renderBackdropArtwork(heroCard.backdrop, palette, 0, 0, 840, 225, 'skyTop');

    const avatarLayer = renderAvatarVisual({
      x: 53,
      y: 107,
      size: 70,
      shape: avatarShape,
      clipId: 'avatarClipTop',
      hasAvatar,
      safeAvatarHref,
      bg,
      border,
      accent,
      initials,
      withFrame: true,
    });

    return `<svg viewBox="0 0 840 360" width="840" height="360" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <clipPath id="cardClipTop"><rect x="0" y="0" width="840" height="360" rx="22"/></clipPath>
    ${avatarClipDef('avatarClipTop', 53, 107, 70, avatarShape)}
    <linearGradient id="skyTop" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${c0}"/><stop offset="100%" stop-color="${c1}"/>
    </linearGradient>
    <linearGradient id="fadeTop" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${bg}" stop-opacity="0"/>
      <stop offset="66%" stop-color="${bg}" stop-opacity="${fade.midOpacity}"/>
      <stop offset="100%" stop-color="${bg}" stop-opacity="1"/>
    </linearGradient>
  </defs>
  <g clip-path="url(#cardClipTop)">
    <rect width="840" height="360" fill="${bg}"/>
    ${coverLayer}
    <rect y="70" width="840" height="160" fill="url(#fadeTop)"/>
    ${avatarLayer}
    <text x="50" y="218" fill="${ink}" font-size="24" font-weight="700" font-family="Plus Jakarta Sans, system-ui, sans-serif">${escapeXml(displayName)}</text>
    <text x="50" y="242" fill="${muted}" font-size="14" font-family="Plus Jakarta Sans, system-ui, sans-serif">${escapeXml(heroCard.tagline)}</text>
    <text x="50" y="266" fill="${muted}" font-size="13" font-family="Plus Jakarta Sans, system-ui, sans-serif">${escapeXml(metaLine)}</text>
    ${renderToolsGroup(548, 232)}
    ${renderMetricsGroup(50, 306)}
    <rect x="615" y="286" width="175" height="44" rx="22" fill="${pillBg}"/>
    <text x="702" y="313" text-anchor="middle" fill="#ffffff" font-size="14" font-weight="600" font-family="Plus Jakarta Sans, system-ui, sans-serif">${escapeXml(ctaLabel)}</text>
    <rect x="0.5" y="0.5" width="839" height="359" rx="22" fill="none" stroke="${border}"/>
  </g>
</svg>`;
  }

  if (heroCard.layout === 'bento') {
    const bentoCover = hasCover
      ? `<image href="${safeCoverHref}" x="18" y="18" width="452" height="122" preserveAspectRatio="${par}"/>`
      : renderBackdropArtwork(heroCard.backdrop, palette, 18, 18, 452, 122, 'skyBento');

    const bentoAvatar = renderAvatarVisual({
      x: 42,
      y: 94,
      size: 66,
      shape: avatarShape,
      clipId: 'avatarClipBento',
      hasAvatar,
      safeAvatarHref,
      bg: surface,
      border,
      accent,
      initials,
      withFrame: true,
    });

    const m0 = metrics[0] ?? { value: 'Code', label: 'focus' };
    const m1 = metrics[1] ?? { value: 'Ship', label: 'projects' };
    const m2 = metrics[2] ?? { value: 'Open', label: 'status' };
    const rawHandle = identity.githubUsername.trim() || 'dev';
    const bentoHandle = rawHandle.length > 13 ? `${rawHandle.slice(0, 12)}...` : rawHandle;
    const bentoHandleAccent = isLight ? `#${sanitizeHex(theme.primary, 'c2410c')}` : `#${sanitizeHex(theme.accent, 'fb923c')}`;
    const toolChips = tools
      .map((label, idx) => {
        const w = 90;
        const tx = 508 + idx * 98;
        return `<rect x="${tx}" y="184" width="${w}" height="28" rx="8" fill="${bg}" stroke="${border}" stroke-width="1"/><text x="${tx + w / 2}" y="202" text-anchor="middle" fill="${ink}" font-size="11" font-weight="600" font-family="Plus Jakarta Sans, system-ui, sans-serif">${escapeXml(label)}</text>`;
      })
      .join('');

    return `<svg viewBox="0 0 840 360" width="840" height="360" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <clipPath id="cardClipBento"><rect x="0" y="0" width="840" height="360" rx="22"/></clipPath>
    <clipPath id="bentoLeftClip"><rect x="18" y="18" width="452" height="324" rx="18"/></clipPath>
    ${avatarClipDef('avatarClipBento', 42, 94, 66, avatarShape)}
    <linearGradient id="skyBento" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${c0}"/><stop offset="100%" stop-color="${c1}"/>
    </linearGradient>
    <linearGradient id="fadeBento" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${surface}" stop-opacity="0"/>
      <stop offset="72%" stop-color="${surface}" stop-opacity="${fade.midOpacity}"/>
      <stop offset="100%" stop-color="${surface}" stop-opacity="1"/>
    </linearGradient>
  </defs>
  <g clip-path="url(#cardClipBento)">
    <rect width="840" height="360" fill="${bg}"/>
    <g clip-path="url(#bentoLeftClip)">
      <rect x="18" y="18" width="452" height="324" fill="${surface}"/>
      ${bentoCover}
      <rect x="18" y="42" width="452" height="100" fill="url(#fadeBento)"/>
      ${bentoAvatar}
      <text x="42" y="198" fill="${ink}" font-size="22" font-weight="700" font-family="Plus Jakarta Sans, system-ui, sans-serif">${escapeXml(displayName)}</text>
      <text x="42" y="222" fill="${muted}" font-size="13" font-family="Plus Jakarta Sans, system-ui, sans-serif">${escapeXml(heroCard.tagline)}</text>
      <text x="42" y="248" fill="${muted}" font-size="12" font-family="Plus Jakarta Sans, system-ui, sans-serif">${escapeXml(metaLine)}</text>
      <rect x="42" y="276" width="168" height="40" rx="20" fill="${pillBg}"/>
      <text x="126" y="301" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="600" font-family="Plus Jakarta Sans, system-ui, sans-serif">${escapeXml(ctaLabel)}</text>
    </g>
    <rect x="18" y="18" width="452" height="324" rx="18" fill="none" stroke="${border}"/>

    <rect x="486" y="18" width="161" height="96" rx="16" fill="${surface}" stroke="${border}"/>
    <rect x="506" y="38" width="24" height="4" rx="2" fill="${accent}"/>
    <text x="506" y="72" fill="${ink}" font-size="22" font-weight="700" font-family="Plus Jakarta Sans, system-ui, sans-serif">${escapeXml(m0.value)}</text>
    <text x="506" y="94" fill="${muted}" font-size="12" font-family="Plus Jakarta Sans, system-ui, sans-serif">${escapeXml(m0.label)}</text>

    <rect x="661" y="18" width="161" height="96" rx="16" fill="${surface}" stroke="${border}"/>
    <rect x="681" y="38" width="24" height="4" rx="2" fill="${accent}"/>
    <text x="681" y="72" fill="${ink}" font-size="22" font-weight="700" font-family="Plus Jakarta Sans, system-ui, sans-serif">${escapeXml(m1.value)}</text>
    <text x="681" y="94" fill="${muted}" font-size="12" font-family="Plus Jakarta Sans, system-ui, sans-serif">${escapeXml(m1.label)}</text>

    <rect x="486" y="130" width="336" height="106" rx="16" fill="${surface}" stroke="${border}"/>
    <text x="508" y="160" fill="${muted}" font-size="12" font-weight="600" font-family="Plus Jakarta Sans, system-ui, sans-serif">Core Toolkit</text>
    ${toolChips}

    <rect x="486" y="252" width="336" height="90" rx="16" fill="${surface}" stroke="${border}"/>
    <text x="508" y="290" fill="${ink}" font-size="20" font-weight="700" font-family="Plus Jakarta Sans, system-ui, sans-serif">${escapeXml(m2.value)}</text>
    <text x="508" y="314" fill="${muted}" font-size="12" font-family="Plus Jakarta Sans, system-ui, sans-serif">${escapeXml(m2.label)}</text>
    <rect x="678" y="279" width="124" height="36" rx="10" fill="${chipBg}" stroke="${border}"/>
    <text x="740" y="301" text-anchor="middle" fill="${bentoHandleAccent}" font-size="11" font-weight="700" font-family="JetBrains Mono, ui-monospace, monospace">@${escapeXml(bentoHandle)}</text>
    <rect x="0.5" y="0.5" width="839" height="359" rx="22" fill="none" stroke="${border}"/>
  </g>
</svg>`;
  }

  if (heroCard.layout === 'terminal') {
    const tBg = isLight ? '#f8fafc' : '#0b0e14';
    const tChrome = isLight ? '#e2e8f0' : '#161b26';
    const tBorder = isLight ? '#cbd5e1' : '#262c3a';
    const tKey = isLight ? '#0369a1' : '#7dd3fc';
    const tStr = isLight ? '#15803d' : '#86efac';
    const tMuted = isLight ? '#475569' : '#94a3b8';
    const termHandle = identity.githubUsername.trim() || 'developer';
    const safeStack = tools.map((s) => `"${escapeXml(s)}"`).join(', ');
    const safeTermName = escapeXml(displayName.length > 28 ? `${displayName.slice(0, 27)}...` : displayName);
    const safeTermRole = escapeXml(heroCard.role.length > 30 ? `${heroCard.role.slice(0, 29)}...` : heroCard.role);
    const safeTermLoc = escapeXml(heroCard.location.length > 28 ? `${heroCard.location.slice(0, 27)}...` : heroCard.location);
    const safeTagline = escapeXml(
      heroCard.tagline.length > 46 ? `${heroCard.tagline.slice(0, 45)}...` : heroCard.tagline
    );
    const termBackdrop = hasCover
      ? `<image href="${safeCoverHref}" x="546" y="64" width="260" height="106" preserveAspectRatio="${par}"/>`
      : renderBackdropArtwork(heroCard.backdrop, palette, 546, 64, 260, 106, 'skyTerm');

    const termAvatar = renderAvatarVisual({
      x: 636,
      y: 112,
      size: 76,
      shape: avatarShape,
      clipId: 'avatarClipTerm',
      hasAvatar,
      safeAvatarHref,
      bg: tChrome,
      border: tBorder,
      accent,
      initials,
      withFrame: true,
    });

    return `<svg viewBox="0 0 840 360" width="840" height="360" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <clipPath id="cardClipTerm"><rect x="0" y="0" width="840" height="360" rx="22"/></clipPath>
    <clipPath id="termCodeClip"><rect x="24" y="54" width="504" height="288"/></clipPath>
    <clipPath id="termSideClip"><rect x="546" y="64" width="260" height="266" rx="14"/></clipPath>
    ${avatarClipDef('avatarClipTerm', 636, 112, 76, avatarShape)}
    <linearGradient id="skyTerm" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${c0}"/><stop offset="100%" stop-color="${c1}"/>
    </linearGradient>
    <linearGradient id="fadeTerm" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${tChrome}" stop-opacity="0.1"/>
      <stop offset="100%" stop-color="${tChrome}" stop-opacity="${fade.midOpacity}"/>
    </linearGradient>
  </defs>
  <g clip-path="url(#cardClipTerm)">
    <rect width="840" height="360" fill="${tBg}"/>
    <rect x="0" y="0" width="840" height="44" fill="${tChrome}"/>
    <line x1="0" y1="44" x2="840" y2="44" stroke="${tBorder}" stroke-width="1"/>
    <circle cx="26" cy="22" r="5.5" fill="#ef4444"/>
    <circle cx="44" cy="22" r="5.5" fill="#f59e0b"/>
    <circle cx="62" cy="22" r="5.5" fill="#10b981"/>
    <text x="86" y="26" fill="${tMuted}" font-size="12" font-family="JetBrains Mono, ui-monospace, monospace">$ cat profile.json</text>
    <text x="790" y="26" text-anchor="end" fill="${accent}" font-size="11" font-family="JetBrains Mono, ui-monospace, monospace">~/github</text>

    <g clip-path="url(#termCodeClip)" font-family="JetBrains Mono, ui-monospace, monospace" font-size="13">
      <text x="34" y="84" fill="${accent}">$</text>
      <text x="50" y="84" fill="${ink}">cat profile.json</text>
      <text x="34" y="114" fill="${tMuted}">{</text>
      <text x="52" y="140" fill="${tKey}">"name"</text><text x="102" y="140" fill="${tMuted}">:</text><text x="116" y="140" fill="${tStr}">"${safeTermName}",</text>
      <text x="52" y="168" fill="${tKey}">"role"</text><text x="102" y="168" fill="${tMuted}">:</text><text x="116" y="168" fill="${tStr}">"${safeTermRole}",</text>
      <text x="52" y="196" fill="${tKey}">"from"</text><text x="102" y="196" fill="${tMuted}">:</text><text x="116" y="196" fill="${tStr}">"${safeTermLoc}",</text>
      <text x="52" y="224" fill="${tKey}">"note"</text><text x="102" y="224" fill="${tMuted}">:</text><text x="116" y="224" fill="${tStr}">"${safeTagline}",</text>
      <text x="52" y="252" fill="${tKey}">"stack"</text><text x="110" y="252" fill="${tMuted}">:</text><text x="124" y="252" fill="${accent}">[${safeStack}],</text>
      <text x="52" y="280" fill="${tKey}">"status"</text><text x="118" y="280" fill="${tMuted}">:</text><text x="132" y="280" fill="${tStr}">"${escapeXml((metrics[2]?.value || 'Open').slice(0, 20))}"</text>
      <text x="34" y="308" fill="${tMuted}">}</text>
      <rect x="34" y="320" width="9" height="14" fill="${accent}" opacity="0.85"/>
    </g>

    <g clip-path="url(#termSideClip)">
      <rect x="546" y="64" width="260" height="266" fill="${tChrome}"/>
      ${termBackdrop}
      <rect x="546" y="64" width="260" height="106" fill="url(#fadeTerm)"/>
      ${termAvatar}
      <text x="676" y="216" text-anchor="middle" fill="${ink}" font-size="16" font-weight="700" font-family="Plus Jakarta Sans, system-ui, sans-serif">${escapeXml(displayName.slice(0, 22))}</text>
      <text x="676" y="238" text-anchor="middle" fill="${accent}" font-size="12" font-family="JetBrains Mono, ui-monospace, monospace">@${escapeXml(termHandle)}</text>
      <text x="676" y="258" text-anchor="middle" fill="${tMuted}" font-size="11" font-family="Plus Jakarta Sans, system-ui, sans-serif">${escapeXml(heroCard.location)}</text>
      <rect x="596" y="274" width="160" height="36" rx="18" fill="${pillBg}"/>
      <text x="676" y="297" text-anchor="middle" fill="#ffffff" font-size="12" font-weight="600" font-family="Plus Jakarta Sans, system-ui, sans-serif">${escapeXml(ctaLabel)}</text>
    </g>
    <rect x="546" y="64" width="260" height="266" rx="14" fill="none" stroke="${tBorder}"/>
    <rect x="0.5" y="0.5" width="839" height="359" rx="22" fill="none" stroke="${tBorder}"/>
  </g>
</svg>`;
  }

  if (heroCard.layout === 'glass') {
    const fullCover = hasCover
      ? `<image href="${safeCoverHref}" x="0" y="0" width="840" height="360" preserveAspectRatio="${par}"/>`
      : renderBackdropArtwork(heroCard.backdrop, palette, 0, 0, 840, 360, 'skyGlass');

    const glassPanelFill = isLight ? '#ffffff' : '#0b1019';
    const glassMetaColor = isLight ? `#${sanitizeHex(theme.primary, 'c2410c')}` : `#${sanitizeHex(theme.accent, 'fb923c')}`;
    const glassAvatar = renderAvatarVisual({
      x: 68,
      y: 72,
      size: 76,
      shape: avatarShape,
      clipId: 'avatarClipGlass',
      hasAvatar,
      safeAvatarHref,
      bg: glassPanelFill,
      border,
      accent,
      initials,
      withFrame: true,
    });

    return `<svg viewBox="0 0 840 360" width="840" height="360" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <clipPath id="cardClipGlass"><rect x="0" y="0" width="840" height="360" rx="22"/></clipPath>
    ${avatarClipDef('avatarClipGlass', 68, 72, 76, avatarShape)}
    <linearGradient id="skyGlass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${c0}"/><stop offset="100%" stop-color="${c1}"/>
    </linearGradient>
  </defs>
  <g clip-path="url(#cardClipGlass)">
    <rect width="840" height="360" fill="${bg}"/>
    ${fullCover}
    <rect x="34" y="34" width="772" height="292" rx="20" fill="${glassPanelFill}" fill-opacity="${fade.glassOpacity}" stroke="${isLight ? '#ffffff' : '#ffffff'}" stroke-opacity="${isLight ? '0.7' : '0.18'}" stroke-width="1.2"/>
    ${glassAvatar}
    <text x="166" y="102" fill="${ink}" font-size="27" font-weight="700" font-family="Plus Jakarta Sans, system-ui, sans-serif">${escapeXml(displayName)}</text>
    <text x="166" y="128" fill="${muted}" font-size="14" font-family="Plus Jakarta Sans, system-ui, sans-serif">${escapeXml(heroCard.tagline)}</text>
    <text x="166" y="152" fill="${glassMetaColor}" font-size="12" font-weight="600" font-family="Plus Jakarta Sans, system-ui, sans-serif">${escapeXml(metaLine)}</text>
    <line x1="68" y1="184" x2="772" y2="184" stroke="${border}" stroke-opacity="0.75"/>
    ${renderToolsGroup(68, 206)}
    ${renderMetricsGroup(68, 274)}
    <rect x="596" y="252" width="176" height="44" rx="22" fill="${pillBg}"/>
    <text x="684" y="279" text-anchor="middle" fill="#ffffff" font-size="14" font-weight="600" font-family="Plus Jakarta Sans, system-ui, sans-serif">${escapeXml(ctaLabel)}</text>
    <rect x="0.5" y="0.5" width="839" height="359" rx="22" fill="none" stroke="${border}"/>
  </g>
</svg>`;
  }

  // SIDE SPLIT ("Bottom" editorial card reference)
  const splitCoverLayer = hasCover
    ? `<image href="${safeCoverHref}" x="300" y="0" width="540" height="360" preserveAspectRatio="${par}"/>`
    : renderBackdropArtwork(heroCard.backdrop, palette, 300, 0, 540, 360, 'skySplit');

  const splitAvatarLayer = renderAvatarVisual({
    x: 52,
    y: 48,
    size: 72,
    shape: avatarShape,
    clipId: 'avatarClipSplit',
    hasAvatar,
    safeAvatarHref,
    bg,
    border,
    accent,
    initials,
    withFrame: false,
  });

  return `<svg viewBox="0 0 840 360" width="840" height="360" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <clipPath id="cardClipSplit"><rect x="0" y="0" width="840" height="360" rx="22"/></clipPath>
    ${avatarClipDef('avatarClipSplit', 52, 48, 72, avatarShape)}
    <linearGradient id="skySplit" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${c0}"/><stop offset="100%" stop-color="${c1}"/>
    </linearGradient>
    <linearGradient id="fadeSplit" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${bg}" stop-opacity="1"/>
      <stop offset="47%" stop-color="${bg}" stop-opacity="${fade.splitMid}"/>
      <stop offset="74%" stop-color="${bg}" stop-opacity="${heroCard.coverFade === 'strong' ? '0.45' : '0.16'}"/>
      <stop offset="100%" stop-color="${bg}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <g clip-path="url(#cardClipSplit)">
    <rect width="840" height="360" fill="${bg}"/>
    ${splitCoverLayer}
    <rect x="0" y="0" width="760" height="360" fill="url(#fadeSplit)"/>
    ${splitAvatarLayer}
    <text x="50" y="164" fill="${ink}" font-size="24" font-weight="700" font-family="Plus Jakarta Sans, system-ui, sans-serif">${escapeXml(displayName)}</text>
    <text x="50" y="189" fill="${muted}" font-size="14" font-family="Plus Jakarta Sans, system-ui, sans-serif">${escapeXml(heroCard.tagline)}</text>
    <text x="50" y="213" fill="${muted}" font-size="13" font-family="Plus Jakarta Sans, system-ui, sans-serif">${escapeXml(metaLine)}</text>
    ${renderMetricsGroup(50, 256)}
    ${renderToolsGroup(50, 302)}
    <rect x="612" y="286" width="178" height="44" rx="22" fill="#ffffff" stroke="#e2e5eb" stroke-width="1"/>
    <text x="701" y="313" text-anchor="middle" fill="#111827" font-size="14" font-weight="600" font-family="Plus Jakarta Sans, system-ui, sans-serif">${escapeXml(ctaLabel)}</text>
    <rect x="0.5" y="0.5" width="839" height="359" rx="22" fill="none" stroke="${border}"/>
  </g>
</svg>`;
}

export function svgToDataUrl(svg: string): string {
  const bytes = new TextEncoder().encode(svg);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return `data:image/svg+xml;base64,${btoa(binary)}`;
}

export function computeCoverResize(
  srcW: number,
  srcH: number,
  minTargetW: number,
  minTargetH: number,
  maxSide = 2400
): { width: number; height: number } {
  const safeW = Math.max(1, srcW);
  const safeH = Math.max(1, srcH);
  // Cover-fit keeps enough pixels to fill the 2x Retina slot without upscaling small sources
  let scale = Math.min(1, Math.max(minTargetW / safeW, minTargetH / safeH));
  const longest = Math.max(safeW, safeH);
  if (longest * scale > maxSide) {
    scale = maxSide / longest;
  }
  return {
    width: Math.max(1, Math.round(safeW * scale)),
    height: Math.max(1, Math.round(safeH * scale)),
  };
}

export function compressUploadedImage(
  file: File,
  targetW: number,
  targetH: number,
  quality = 0.92,
  mode: 'cover' | 'square' = 'cover'
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('NOT_AN_IMAGE'));
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        let sx = 0;
        let sy = 0;
        let sw = img.width;
        let sh = img.height;
        let outW: number;
        let outH: number;

        if (mode === 'square') {
          const side = Math.min(img.width, img.height);
          sx = (img.width - side) / 2;
          sy = (img.height - side) / 2;
          sw = side;
          sh = side;
          const dim = Math.max(1, Math.min(targetW, side));
          outW = dim;
          outH = dim;
        } else {
          const resized = computeCoverResize(img.width, img.height, targetW, targetH);
          outW = resized.width;
          outH = resized.height;
        }

        canvas.width = outW;
        canvas.height = outH;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('CANVAS_UNAVAILABLE');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);
        const webp = canvas.toDataURL('image/webp', quality);
        if (webp.startsWith('data:image/webp')) {
          resolve(webp);
          return;
        }
        // Fallback for browsers without WebP encode: fill white behind transparent PNGs
        ctx.globalCompositeOperation = 'destination-over';
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, outW, outH);
        resolve(canvas.toDataURL('image/jpeg', quality));
      } catch (err) {
        reject(err);
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('IMAGE_LOAD_FAILED'));
    };
    img.src = objectUrl;
  });
}

export async function fetchImageAsDataUrl(url: string, maxSize = 320): Promise<string | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    const file = new File([blob], 'avatar.jpg', { type: blob.type || 'image/jpeg' });
    return await compressUploadedImage(file, maxSize, maxSize, 0.92, 'square');
  } catch {
    return null;
  }
}

export function renderHeroCardPngBlob(config: ProfileConfig): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const svg = generateHeroCardSvg(config);
    const dataUrl = svgToDataUrl(svg);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1680;
      canvas.height = 720;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('CANVAS_UNAVAILABLE'));
        return;
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, 1680, 720);
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error('PNG_EXPORT_FAILED'));
        },
        'image/png',
        1
      );
    };
    img.onerror = () => reject(new Error('SVG_RENDER_FAILED'));
    img.src = dataUrl;
  });
}
