import { TECH_MAP } from '../data/techCatalog.ts';
import type { CoverPosition, HeroCardBackdrop, ProfileConfig } from '../types/profile.ts';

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
};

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
  const [c0, c1, c2, c3] = BACKDROP_PALETTES[heroCard.backdrop] ?? BACKDROP_PALETTES['misty-mountain'];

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
      : `<rect width="840" height="225" fill="url(#skyTop)"/>
         <path d="M0,158 Q130,92 260,140 T530,102 T765,38 L840,74 L840,225 L0,225 Z" fill="${c2}" opacity="0.58"/>
         <path d="M0,178 Q175,122 345,165 T665,70 L840,122 L840,225 L0,225 Z" fill="${c3}" opacity="0.74"/>
         <ellipse cx="265" cy="84" rx="195" ry="38" fill="#ffffff" opacity="0.26"/>`;

    const avatarLayer = hasAvatar
      ? `<circle cx="88" cy="142" r="39" fill="${bg}"/>
         <image href="${safeAvatarHref}" x="53" y="107" width="70" height="70" clip-path="url(#avatarClipTop)" preserveAspectRatio="xMidYMid slice"/>
         <circle cx="88" cy="142" r="35" fill="none" stroke="${border}" stroke-width="1.5"/>`
      : `<circle cx="88" cy="142" r="39" fill="${bg}"/>
         <circle cx="88" cy="142" r="34" fill="${accent}"/>
         <text x="88" y="151" text-anchor="middle" fill="#ffffff" font-size="22" font-weight="800" font-family="Plus Jakarta Sans, system-ui, sans-serif">${escapeXml(initials)}</text>`;

    return `<svg viewBox="0 0 840 360" width="840" height="360" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <clipPath id="cardClipTop"><rect x="0" y="0" width="840" height="360" rx="22"/></clipPath>
    <clipPath id="avatarClipTop"><circle cx="88" cy="142" r="35"/></clipPath>
    <linearGradient id="skyTop" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${c0}"/><stop offset="100%" stop-color="${c1}"/>
    </linearGradient>
    <linearGradient id="fadeTop" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${bg}" stop-opacity="0"/>
      <stop offset="66%" stop-color="${bg}" stop-opacity="0.82"/>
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

  // SIDE SPLIT ("Bottom" editorial card reference)
  const splitCoverLayer = hasCover
    ? `<image href="${safeCoverHref}" x="300" y="0" width="540" height="360" preserveAspectRatio="${par}"/>`
    : `<rect x="300" y="0" width="540" height="360" fill="url(#skySplit)"/>
       <path d="M350,360 L540,145 L665,224 L792,34 L840,72 L840,360 Z" fill="${c2}" opacity="0.64"/>
       <path d="M405,360 L592,192 L722,124 L840,166 L840,360 Z" fill="${c3}" opacity="0.82"/>`;

  const splitAvatarLayer = hasAvatar
    ? `<image href="${safeAvatarHref}" x="52" y="48" width="72" height="72" clip-path="url(#avatarClipSplit)" preserveAspectRatio="xMidYMid slice"/>
       <circle cx="88" cy="84" r="36" fill="none" stroke="${border}" stroke-width="1.5"/>`
    : `<circle cx="88" cy="84" r="36" fill="${accent}"/>
       <text x="88" y="93" text-anchor="middle" fill="#ffffff" font-size="22" font-weight="800" font-family="Plus Jakarta Sans, system-ui, sans-serif">${escapeXml(initials)}</text>`;

  return `<svg viewBox="0 0 840 360" width="840" height="360" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <clipPath id="cardClipSplit"><rect x="0" y="0" width="840" height="360" rx="22"/></clipPath>
    <clipPath id="avatarClipSplit"><circle cx="88" cy="84" r="36"/></clipPath>
    <linearGradient id="skySplit" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${c0}"/><stop offset="100%" stop-color="${c1}"/>
    </linearGradient>
    <linearGradient id="fadeSplit" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${bg}" stop-opacity="1"/>
      <stop offset="47%" stop-color="${bg}" stop-opacity="0.97"/>
      <stop offset="74%" stop-color="${bg}" stop-opacity="0.16"/>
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
    <rect x="612" y="286" width="178" height="44" rx="22" fill="#ffffff"/>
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
