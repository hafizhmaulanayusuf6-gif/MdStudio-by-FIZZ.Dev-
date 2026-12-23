import { generateBannerSvg, parseBannerParams } from '../src/utils/bannerSvg.ts';

const SVG_HEADERS = {
  'Content-Type': 'image/svg+xml; charset=utf-8',
  'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400',
  'X-Content-Type-Options': 'nosniff',
  'Cross-Origin-Resource-Policy': 'cross-origin',
  'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'",
} as const;

export function GET(request: Request): Response {
  try {
    const url = new URL(request.url);
    const params = parseBannerParams(url.searchParams);
    const svg = generateBannerSvg(params);
    return new Response(svg, { status: 200, headers: SVG_HEADERS });
  } catch {
    return new Response('Invalid banner request', {
      status: 400,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  }
}

export function HEAD(request: Request): Response {
  try {
    new URL(request.url);
    return new Response(null, { status: 200, headers: SVG_HEADERS });
  } catch {
    return new Response(null, { status: 400 });
  }
}
