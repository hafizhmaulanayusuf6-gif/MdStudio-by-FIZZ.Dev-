import type { BannerAnimation, BannerStyle, ProfileConfig } from '../types/profile.ts';

// Keep pure helpers local so Vercel serverless api/banner.ts never imports browser DOM modules
function sanitizeHex(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  const clean = raw.replace(/^#/, '').trim();
  return /^[0-9a-fA-F]{6}$/.test(clean) ? clean.toLowerCase() : fallback;
}

function escapeXml(raw: string): string {
  return String(raw)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const BANNER_API_BASE_URL = 'https://mdstudio-by-fizzdev.vercel.app/api/banner';

export const VALID_BANNER_SHAPES = [
  'waving',
  'soft',
  'rect',
  'rounded',
  'slice',
  'shark',
  'cylinder',
  'egg',
  'transparent',
  'blur',
] as const;

export type RenderableBannerShape = (typeof VALID_BANNER_SHAPES)[number];

const VALID_ANIMATIONS: readonly BannerAnimation[] = [
  'none',
  'fadeIn',
  'scaleIn',
  'blink',
  'twinkling',
];

export interface BannerRenderParams {
  type: RenderableBannerShape;
  section: 'header' | 'footer';
  gradStart: string;
  gradMid: string;
  gradEnd: string;
  height: number;
  text: string;
  desc: string;
  fontSize: number;
  animation: BannerAnimation;
}

function clampInt(raw: unknown, min: number, max: number, fallback: number): number {
  const n = typeof raw === 'number' ? raw : Number.parseInt(String(raw ?? ''), 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function cleanText(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function normalizeShape(raw: unknown): RenderableBannerShape {
  if (typeof raw === 'string' && (VALID_BANNER_SHAPES as readonly string[]).includes(raw)) {
    return raw as RenderableBannerShape;
  }
  return 'waving';
}

function normalizeAnimation(raw: unknown): BannerAnimation {
  if (typeof raw === 'string' && (VALID_ANIMATIONS as readonly string[]).includes(raw)) {
    return raw as BannerAnimation;
  }
  return 'none';
}

export function parseBannerParams(searchParams: URLSearchParams): BannerRenderParams {
  const section = searchParams.get('section') === 'footer' ? 'footer' : 'header';
  const defaultHeight = section === 'footer' ? 100 : 200;

  return {
    type: normalizeShape(searchParams.get('type')),
    section,
    gradStart: sanitizeHex(searchParams.get('gradStart'), '0d1117'),
    gradMid: sanitizeHex(searchParams.get('gradMid'), '7c2d12'),
    gradEnd: sanitizeHex(searchParams.get('gradEnd'), 'f97316'),
    height: clampInt(searchParams.get('height'), 80, 320, defaultHeight),
    text: section === 'footer' ? '' : cleanText(searchParams.get('text'), 80),
    desc: section === 'footer' ? '' : cleanText(searchParams.get('desc'), 120),
    fontSize: clampInt(searchParams.get('fontSize'), 24, 64, 42),
    animation: section === 'footer' ? 'none' : normalizeAnimation(searchParams.get('animation')),
  };
}

function buildAnimationCss(animation: BannerAnimation): string {
  switch (animation) {
    case 'fadeIn':
      return `.b-txt,.b-desc{animation:bFade 1.1s ease-out both}@keyframes bFade{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}`;
    case 'scaleIn':
      return `.b-txt,.b-desc{transform-box:fill-box;transform-origin:center;animation:bScale 0.9s cubic-bezier(0.22,1,0.36,1) both}@keyframes bScale{from{opacity:0;transform:scale(0.86)}to{opacity:1;transform:scale(1)}}`;
    case 'blink':
      return `.b-txt{animation:bBlink 1.6s steps(2,end) infinite}@keyframes bBlink{0%,100%{opacity:1}50%{opacity:0.25}}`;
    case 'twinkling':
      return `.b-txt,.b-desc{animation:bTwinkle 2.4s ease-in-out infinite}@keyframes bTwinkle{0%,100%{opacity:1}50%{opacity:0.55}}`;
    default:
      return '';
  }
}

function buildShapeMarkup(type: RenderableBannerShape, h: number, gradEnd: string, gradMid: string): {
  defs: string;
  body: string;
} {
  const w = 854;
  switch (type) {
    case 'waving': {
      const a1 = `M0 0 L0 ${Math.round(h * 0.6)} Q${Math.round(w * 0.25)} ${Math.round(h * 0.82)} ${Math.round(w * 0.5)} ${Math.round(h * 0.66)} T${w} ${Math.round(h * 0.78)} L${w} 0 Z`;
      const a2 = `M0 0 L0 ${Math.round(h * 0.74)} Q${Math.round(w * 0.25)} ${Math.round(h * 0.8)} ${Math.round(w * 0.5)} ${Math.round(h * 0.7)} T${w} ${Math.round(h * 0.64)} L${w} 0 Z`;
      const a3 = `M0 0 L0 ${Math.round(h * 0.84)} Q${Math.round(w * 0.25)} ${Math.round(h * 0.66)} ${Math.round(w * 0.5)} ${Math.round(h * 0.82)} T${w} ${Math.round(h * 0.66)} L${w} 0 Z`;

      const b1 = `M0 0 L0 ${Math.round(h * 0.68)} Q${Math.round(w * 0.25)} ${Math.round(h * 0.92)} ${Math.round(w * 0.5)} ${Math.round(h * 0.76)} T${w} ${Math.round(h * 0.82)} L${w} 0 Z`;
      const b2 = `M0 0 L0 ${Math.round(h * 0.76)} Q${Math.round(w * 0.25)} ${Math.round(h * 0.62)} ${Math.round(w * 0.5)} ${Math.round(h * 0.64)} T${w} ${Math.round(h * 0.72)} L${w} 0 Z`;
      const b3 = `M0 0 L0 ${Math.round(h * 0.72)} Q${Math.round(w * 0.25)} ${Math.round(h * 0.64)} ${Math.round(w * 0.5)} ${Math.round(h * 0.78)} T${w} ${Math.round(h * 0.86)} L${w} 0 Z`;

      const c1 = `M0 ${Math.round(h * 0.68)} Q${Math.round(w * 0.25)} ${Math.round(h * 0.92)} ${Math.round(w * 0.5)} ${Math.round(h * 0.76)} T${w} ${Math.round(h * 0.82)}`;
      const c2 = `M0 ${Math.round(h * 0.76)} Q${Math.round(w * 0.25)} ${Math.round(h * 0.62)} ${Math.round(w * 0.5)} ${Math.round(h * 0.64)} T${w} ${Math.round(h * 0.72)}`;
      const c3 = `M0 ${Math.round(h * 0.72)} Q${Math.round(w * 0.25)} ${Math.round(h * 0.64)} ${Math.round(w * 0.5)} ${Math.round(h * 0.78)} T${w} ${Math.round(h * 0.86)}`;

      return {
        defs: '',
        body: `
    <path d="${a1}" fill="url(#bGrad)" opacity="0.48">
      <animate attributeName="d" dur="14s" repeatCount="indefinite" keyTimes="0;0.333;0.667;1" calcMode="spline" keySplines="0.25 0 0.25 1;0.25 0 0.25 1;0.25 0 0.25 1" values="${a1};${a2};${a3};${a1}"/>
    </path>
    <path d="${b1}" fill="url(#bGrad)" opacity="0.82">
      <animate attributeName="d" dur="16s" begin="-7s" repeatCount="indefinite" keyTimes="0;0.333;0.667;1" calcMode="spline" keySplines="0.25 0 0.25 1;0.25 0 0.25 1;0.25 0 0.25 1" values="${b1};${b2};${b3};${b1}"/>
    </path>
    <path d="${c1}" fill="none" stroke="#ffffff" stroke-opacity="0.18" stroke-width="1.5">
      <animate attributeName="d" dur="16s" begin="-7s" repeatCount="indefinite" keyTimes="0;0.333;0.667;1" calcMode="spline" keySplines="0.25 0 0.25 1;0.25 0 0.25 1;0.25 0 0.25 1" values="${c1};${c2};${c3};${c1}"/>
    </path>`,
      };
    }

    case 'soft':
      return {
        defs: '',
        body: `
    <rect x="6" y="6" width="${w - 12}" height="${h - 12}" rx="20" fill="url(#bGrad)"/>
    <rect x="6.5" y="6.5" width="${w - 13}" height="${h - 13}" rx="19.5" fill="none" stroke="#ffffff" stroke-opacity="0.12"/>`,
      };

    case 'rect':
      return {
        defs: '',
        body: `
    <rect x="0" y="0" width="${w}" height="${h}" fill="url(#bGrad)"/>
    <line x1="0" y1="${h - 1}" x2="${w}" y2="${h - 1}" stroke="#${gradEnd}" stroke-opacity="0.55" stroke-width="2"/>`,
      };

    case 'rounded':
      return {
        defs: '',
        body: `
    <rect x="10" y="6" width="${w - 20}" height="${h - 12}" rx="36" fill="url(#bGrad)"/>
    <rect x="10.5" y="6.5" width="${w - 21}" height="${h - 13}" rx="35.5" fill="none" stroke="#ffffff" stroke-opacity="0.14"/>`,
      };

    case 'slice': {
      const leftY = h;
      const rightY = Math.round(h * 0.7);
      return {
        defs: '',
        body: `
    <polygon points="0,0 ${w},0 ${w},${Math.round(h * 0.84)} 0,${h}" fill="url(#bGrad)" opacity="0.45"/>
    <polygon points="0,0 ${w},0 ${w},${rightY} 0,${leftY}" fill="url(#bGrad)"/>`,
      };
    }

    case 'shark': {
      const base = Math.round(h * 0.72);
      const peak = Math.round(h * 0.96);
      const teeth = [
        `${w},${peak}`,
        `732,${base}`,
        `610,${peak}`,
        `488,${base}`,
        `366,${peak}`,
        `244,${base}`,
        `122,${peak}`,
        `0,${base}`,
      ].join(' ');
      return {
        defs: '',
        body: `
    <polygon points="0,0 ${w},0 ${w},${Math.round(h * 0.82)} 0,${Math.round(h * 0.82)}" fill="url(#bGrad)" opacity="0.35"/>
    <polygon points="0,0 ${w},0 ${teeth}" fill="url(#bGrad)"/>`,
      };
    }

    case 'cylinder': {
      const rx = Math.round((h - 12) / 2);
      return {
        defs: '',
        body: `
    <rect x="12" y="6" width="${w - 24}" height="${h - 12}" rx="${rx}" fill="url(#bGrad)"/>
    <rect x="12.5" y="6.5" width="${w - 25}" height="${h - 13}" rx="${rx}" fill="none" stroke="#ffffff" stroke-opacity="0.14"/>`,
      };
    }

    case 'egg': {
      const edgeY = Math.round(h * 0.68);
      const ctrlY = Math.round(h * 1.18);
      return {
        defs: '',
        body: `
    <path d="M0 0 H${w} V${edgeY} Q${w / 2} ${ctrlY} 0 ${edgeY} Z" fill="url(#bGrad)"/>
    <path d="M0 ${edgeY} Q${w / 2} ${ctrlY} ${w} ${edgeY}" fill="none" stroke="#ffffff" stroke-opacity="0.14" stroke-width="1.5"/>`,
      };
    }

    case 'transparent':
      return {
        defs: '',
        body: `
    <rect x="24" y="${h - 12}" width="${w - 48}" height="2" rx="1" fill="url(#bGrad)" opacity="0.55"/>`,
      };

    case 'blur': {
      const cx1a = Math.round(w * 0.26);
      const cx1b = Math.round(w * 0.4);
      const cx2a = Math.round(w * 0.74);
      const cx2b = Math.round(w * 0.58);
      return {
        defs: `
    <filter id="bBlur" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="34"/>
    </filter>`,
        body: `
    <rect x="0" y="0" width="${w}" height="${h}" rx="16" fill="#0d1117"/>
    <ellipse cx="${cx1a}" cy="${Math.round(h * 0.48)}" rx="240" ry="${Math.round(h * 0.56)}" fill="#${gradMid}" opacity="0.82" filter="url(#bBlur)">
      <animate attributeName="cx" dur="14s" repeatCount="indefinite" values="${cx1a};${cx1b};${cx1a}"/>
    </ellipse>
    <ellipse cx="${cx2a}" cy="${Math.round(h * 0.52)}" rx="230" ry="${Math.round(h * 0.54)}" fill="#${gradEnd}" opacity="0.72" filter="url(#bBlur)">
      <animate attributeName="cx" dur="16s" repeatCount="indefinite" values="${cx2a};${cx2b};${cx2a}"/>
    </ellipse>
    <rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="15.5" fill="none" stroke="#ffffff" stroke-opacity="0.1"/>`,
      };
    }
  }
}

export function generateBannerSvg(params: BannerRenderParams): string {
  const w = 854;
  const h = clampInt(params.height, 80, 320, params.section === 'footer' ? 100 : 200);
  const gradStart = sanitizeHex(params.gradStart, '0d1117');
  const gradMid = sanitizeHex(params.gradMid, '7c2d12');
  const gradEnd = sanitizeHex(params.gradEnd, 'f97316');
  const type = normalizeShape(params.type);
  const fontSize = clampInt(params.fontSize, 24, 64, 42);
  const text = cleanText(params.text, 80);
  const desc = cleanText(params.desc, 120);
  const animCss = buildAnimationCss(normalizeAnimation(params.animation));
  const { defs, body } = buildShapeMarkup(type, h, gradEnd, gradMid);

  const flipAttr = params.section === 'footer' ? ` transform="translate(0,${h}) scale(1,-1)"` : '';
  const textFill = type === 'transparent' ? `#${gradEnd}` : '#ffffff';
  const descFill = type === 'transparent' ? '#7d8590' : '#f3f4f6';
  const titleY = desc ? Math.round(h * 0.41) : Math.round(h * 0.5);
  const descY = Math.round(h * 0.64);

  const textLayer =
    params.section === 'footer' || (!text && !desc)
      ? ''
      : `
  ${
    text
      ? `<text class="b-txt" x="50%" y="${titleY}" text-anchor="middle" dominant-baseline="middle" fill="${textFill}">${escapeXml(text)}</text>`
      : ''
  }
  ${
    desc
      ? `<text class="b-desc" x="50%" y="${descY}" text-anchor="middle" dominant-baseline="middle" fill="${descFill}" opacity="0.92">${escapeXml(desc)}</text>`
      : ''
  }`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${escapeXml(text || 'MdStudio Banner')}">
  <defs>
    <linearGradient id="bGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#${gradStart}"/>
      <stop offset="50%" stop-color="#${gradMid}"/>
      <stop offset="100%" stop-color="#${gradEnd}"/>
    </linearGradient>${defs}
  </defs>
  <style>
    .b-txt{font-family:'Plus Jakarta Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;font-size:${fontSize}px;font-weight:700;letter-spacing:-0.02em}
    .b-desc{font-family:'Plus Jakarta Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;font-size:16px;font-weight:500}
    ${animCss}
  </style>
  <g${flipAttr}>${body}
  </g>${textLayer}
</svg>`;
}

export function generateHeaderBannerSvg(config: ProfileConfig): string {
  const style: BannerStyle = config.identity.bannerStyle;
  return generateBannerSvg({
    type: style === 'none' ? 'waving' : style,
    section: 'header',
    gradStart: '0d1117',
    gradMid: config.theme.gradMid,
    gradEnd: config.theme.gradEnd,
    height: config.identity.bannerHeight || 200,
    text: config.identity.displayName || config.identity.githubUsername || 'Developer',
    desc: config.identity.subtitle || '',
    fontSize: config.identity.bannerFontSize || 42,
    animation: config.identity.bannerAnimation || 'none',
  });
}

export function generateFooterBannerSvg(config: ProfileConfig): string {
  const style: BannerStyle = config.identity.footerStyle;
  return generateBannerSvg({
    type: style === 'none' ? 'waving' : style,
    section: 'footer',
    gradStart: '0d1117',
    gradMid: config.theme.gradMid,
    gradEnd: config.theme.gradEnd,
    height: 100,
    text: '',
    desc: '',
    fontSize: 42,
    animation: 'none',
  });
}

export function bannerSvgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
