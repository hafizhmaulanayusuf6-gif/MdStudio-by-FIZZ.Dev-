import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GET as getBannerResponse, HEAD as headBannerResponse } from '../api/banner.ts';
import {
  applyTemplatePreset,
  COLOR_PRESETS,
  createDefaultConfig,
  DEFAULT_SECTION_ORDER,
  TEMPLATE_CATALOG,
} from '../src/data/presets.ts';
import type { HeroCardBackdrop, HeroCardLayout } from '../src/types/profile.ts';
import {
  BANNER_API_BASE_URL,
  generateBannerSvg,
  generateFooterBannerSvg,
  generateHeaderBannerSvg,
  parseBannerParams,
  VALID_BANNER_SHAPES,
} from '../src/utils/bannerSvg.ts';
import { computeCoverResize, escapeXml, generateHeroCardSvg } from '../src/utils/heroCardSvg.ts';
import {
  buildCustomBadges,
  buildSupportLinks,
  escapeHtml,
  escapeMdCell,
  escapeShieldsSegment,
  generateReadmeMarkdown,
  generateSnakeWorkflow,
  getHeroAssetPath,
  normalizeHandle,
  normalizeStatsBaseUrl,
  normalizeUrl,
} from '../src/utils/markdownGenerator.ts';
import {
  decodeConfigFromHash,
  encodeConfigToHash,
  mergeWithDefaults,
  parseImportedJson,
} from '../src/utils/persistence.ts';

// 1. Shields escaping keeps trailing underscore & hyphens intact
assert.equal(escapeShieldsSegment('@hafizhmaulanayusuf_'), '%40hafizhmaulanayusuf__');
assert.equal(escapeShieldsSegment('fizz-dev'), 'fizz--dev');

// 2. Social handle normalization removes @ and full URL prefixes
assert.equal(normalizeHandle('@hafizhmaulanayusuf_'), 'hafizhmaulanayusuf_');
assert.equal(normalizeHandle('https://instagram.com/hafizhmaulanayusuf_/'), 'hafizhmaulanayusuf_');

// 3. Custom Vercel stats base URL trims trailing slashes & falls back cleanly
assert.equal(
  normalizeStatsBaseUrl('https://stats.example.vercel.app/'),
  'https://stats.example.vercel.app'
);
assert.equal(normalizeStatsBaseUrl(''), 'https://github-readme-stats.vercel.app');
assert.equal(normalizeUrl('javascript:alert(1)'), '');

// 4. Stats theme, hideBorder, borderRadius & social badge style
const cfg = createDefaultConfig();
cfg.stats.customStatsBaseUrl = 'https://stats.example.vercel.app/';
cfg.stats.statsTheme = 'tokyonight';
cfg.stats.hideBorder = true;
cfg.stats.borderRadius = 12;
cfg.socials.badgeStyle = 'for-the-badge';
const md = generateReadmeMarkdown(cfg);
assert.ok(md.includes('https://stats.example.vercel.app/api?username=hafizhmaulanayusuf6-gif'));
assert.ok(md.includes('&theme=tokyonight&hide_border=true&border_radius=12'));
assert.ok(md.includes('style=for-the-badge'));
assert.ok(md.includes('%40hafizhmaulanayusuf__'));

// 5. Capsule Render shapes & animation parameter
cfg.identity.headerMode = 'capsule';
cfg.identity.bannerStyle = 'shark';
cfg.identity.bannerAnimation = 'fadeIn';
const capMd = generateReadmeMarkdown(cfg);
assert.ok(capMd.includes('type=shark'));
assert.ok(capMd.includes('&animation=fadeIn'));

// 6. Editorial Hero Card template + PNG/SVG asset paths
const heroCfg = applyTemplatePreset(cfg, 'editorial-hero');
assert.equal(heroCfg.identity.headerMode, 'hero-card');
assert.equal(heroCfg.enabledSections.featuredProjects, true);
assert.equal(heroCfg.enabledSections.currentlyWorking, true);
const heroMdPng = generateReadmeMarkdown(heroCfg);
assert.ok(heroMdPng.includes('src="./assets/hero-card.png"'));
heroCfg.heroCard.exportFormat = 'svg';
const heroMdSvg = generateReadmeMarkdown(heroCfg);
assert.ok(heroMdSvg.includes('src="./assets/hero-card.svg"'));

// 7. Hero Card SVG renders both Top Fade and Side Split with uploaded base64 photos & safe XML escaping
assert.equal(escapeXml('A & B <C> "D"'), 'A &amp; B &lt;C&gt; &quot;D&quot;');
heroCfg.heroCard.layout = 'top';
heroCfg.heroCard.avatarDataUrl = 'data:image/jpeg;base64,/9j/AVATAR';
heroCfg.heroCard.coverDataUrl = 'data:image/jpeg;base64,/9j/COVER';
heroCfg.heroCard.coverPosition = 'top';
const topSvg = generateHeroCardSvg(heroCfg);
assert.ok(topSvg.includes('<svg'));
assert.ok(topSvg.includes('data:image/jpeg;base64,/9j/AVATAR'));
assert.ok(topSvg.includes('data:image/jpeg;base64,/9j/COVER'));
assert.ok(topSvg.includes('preserveAspectRatio="xMidYMin slice"'));
heroCfg.heroCard.layout = 'split';
const splitSvg = generateHeroCardSvg(heroCfg);
assert.ok(splitSvg.includes('cardClipSplit'));
assert.ok(splitSvg.includes('fadeSplit'));

// 8. Custom Image header mode
const customImgCfg = createDefaultConfig();
customImgCfg.identity.headerMode = 'custom-image';
customImgCfg.identity.customBannerUrl = 'https://example.com/banner.gif';
assert.ok(generateReadmeMarkdown(customImgCfg).includes('src="https://example.com/banner.gif"'));

// 9. Showcase Builder template activates Featured Projects, Working On & Activity Graph
const showcase = applyTemplatePreset(cfg, 'showcase-builder');
assert.equal(showcase.enabledSections.activityGraph, true);
assert.equal(showcase.enabledSections.featuredProjects, true);
const showcaseMd = generateReadmeMarkdown(showcase);
assert.ok(showcaseMd.includes('github-readme-activity-graph.ashutosh-dwivedi0710.workers.dev'));
assert.ok(showcaseMd.includes('Currently Working On'));
assert.ok(showcaseMd.includes('Featured Projects'));

// 10. Featured Projects repo-pins mode uses custom Vercel stats URL
showcase.featuredProjects.mode = 'repo-pins';
const pinMd = generateReadmeMarkdown(showcase);
assert.ok(pinMd.includes('https://stats.example.vercel.app/api/pin/?username='));

// 11. Custom Markdown block renders when enabled
showcase.enabledSections.customMarkdown = true;
showcase.customMarkdown.content = '> Hello Custom Block';
assert.ok(generateReadmeMarkdown(showcase).includes('> Hello Custom Block'));

// 12. Share Link strips uploaded base64 images to keep URL compact
const encoded = encodeConfigToHash(heroCfg);
const decoded = decodeConfigFromHash(encoded);
assert.ok(decoded !== null);
assert.equal(decoded.heroCard.avatarDataUrl, '');
assert.equal(decoded.heroCard.coverDataUrl, '');
assert.equal(decoded.identity.displayName, heroCfg.identity.displayName);

// 13. v1 -> v3 backward-compatible config migration
const v1Mock = { version: 1, identity: { githubUsername: 'legacyuser', displayName: 'Legacy' } };
const migrated = mergeWithDefaults(v1Mock);
assert.equal(migrated.version, 3);
assert.equal(migrated.identity.githubUsername, 'legacyuser');
assert.ok(migrated.sectionOrder.includes('featuredProjects'));
assert.ok(migrated.sectionOrder.includes('calloutAlert'));
assert.ok(migrated.sectionOrder.includes('supportLinks'));
assert.equal(migrated.heroCard.layout, 'top');
assert.equal(migrated.heroCard.avatarShape, 'circle');
assert.equal(migrated.heroCard.coverFade, 'medium');

// 14. JSON validation & Snake workflow branch safety (YAML quoting + newline strip)
assert.equal(parseImportedJson('{bad json').ok, false);
assert.equal(parseImportedJson('{}').ok, false);
assert.equal(parseImportedJson(JSON.stringify(heroCfg)).ok, true);
const yml = generateSnakeWorkflow('feat: main\n- injected');
assert.ok(yml.includes('- "feat: main - injected"'));
assert.ok(yml.includes('Platane/snk/svg-only@v3'));

// 15. Security regression: SVG injection via avatarDataUrl/coverDataUrl/hex is blocked
const evilCfg = createDefaultConfig();
evilCfg.heroCard.avatarDataUrl = 'data:image/jpeg;base64,"/><script>alert(1)</script><image href="';
evilCfg.heroCard.coverDataUrl = 'data:image/svg+xml;base64,PHN2Zz48c2NyaXB0Pjwvc2NyaXB0Pjwvc3ZnPg==';
evilCfg.theme.gradEnd = '000"/><script>alert(1)</script>';
const safeSvg = generateHeroCardSvg(evilCfg);
assert.ok(!safeSvg.includes('<script>'));
assert.ok(!safeSvg.includes('data:image/svg+xml'));

// 16. Security & crash regression: corrupted null fields & hash-injected photos do not crash
const corrupted = mergeWithDefaults({
  identity: { typingLines: null, githubUsername: 999 },
  heroCard: { avatarDataUrl: null, metrics: [null] },
  techStack: { categories: [null, { title: 'OK', icons: ['flutter', 42] }] },
  theme: { gradEnd: 'not-a-hex' },
});
assert.ok(Array.isArray(corrupted.identity.typingLines));
assert.equal(corrupted.theme.gradEnd, 'f97316');
assert.ok(generateReadmeMarkdown(corrupted).length > 0);
const hashWithPhoto = btoa(JSON.stringify({ identity: {}, heroCard: { avatarDataUrl: 'data:image/png;base64,AAAA' } }));
assert.equal(decodeConfigFromHash(hashWithPhoto)?.heroCard.avatarDataUrl, '');

// 17. HTML & Markdown escaping + hero asset path extension fallback
assert.equal(escapeHtml('List<String> "A" & B'), 'List&lt;String&gt; &quot;A&quot; &amp; B');
assert.equal(escapeMdCell('A | B\nC'), 'A \\| B C');
const escCfg = createDefaultConfig();
escCfg.identity.headerMode = 'custom-image';
escCfg.identity.customBannerUrl = 'javascript:alert(1)';
assert.ok(!generateReadmeMarkdown(escCfg).includes('javascript:alert(1)'));
escCfg.heroCard.assetPath = './assets/custom-hero';
escCfg.heroCard.exportFormat = 'png';
assert.equal(getHeroAssetPath(escCfg), './assets/custom-hero.png');

// 18. Invalid portfolioUrl does not emit broken badge or empty href=""
const badSocial = createDefaultConfig();
badSocial.socials.portfolioUrl = 'javascript:alert(1)';
const badSocialMd = generateReadmeMarkdown(badSocial);
assert.ok(!badSocialMd.includes('href=""'));
assert.ok(!badSocialMd.includes('badge/portfolio--'));

// 19. Cover resize keeps full Retina width for portrait, 4:3, and 16:9 photos
assert.deepEqual(computeCoverResize(1080, 1920, 1680, 720), { width: 1080, height: 1920 });
assert.deepEqual(computeCoverResize(4000, 3000, 1680, 720), { width: 1680, height: 1260 });
assert.deepEqual(computeCoverResize(1920, 1080, 1680, 720), { width: 1680, height: 945 });

// 20. All 10 templates generate valid Markdown and cover all 19 sections
assert.equal(TEMPLATE_CATALOG.length, 10);
assert.equal(DEFAULT_SECTION_ORDER.length, 19);
for (const entry of TEMPLATE_CATALOG) {
  const tplCfg = applyTemplatePreset(createDefaultConfig(), entry.id);
  assert.equal(tplCfg.templateId, entry.id);
  const tplMd = generateReadmeMarkdown(tplCfg);
  assert.ok(tplMd.trim().length > 40, `template ${entry.id} produced empty markdown`);
}

// 21. All 12 color presets have valid 6-char hex values
assert.equal(COLOR_PRESETS.length, 12);
for (const preset of COLOR_PRESETS) {
  assert.match(preset.gradEnd, /^[0-9a-f]{6}$/i);
  assert.match(preset.primary, /^[0-9a-f]{6}$/i);
}

// 22. All 5 Hero Card layouts + squircle + coverFade render valid SVG
const allLayouts: HeroCardLayout[] = ['top', 'split', 'bento', 'terminal', 'glass'];
for (const layout of allLayouts) {
  const hCfg = createDefaultConfig();
  hCfg.heroCard.layout = layout;
  hCfg.heroCard.avatarShape = 'squircle';
  hCfg.heroCard.coverFade = 'strong';
  hCfg.heroCard.avatarDataUrl = 'data:image/png;base64,iVBORw0KGgo=';
  hCfg.heroCard.coverDataUrl = 'data:image/png;base64,iVBORw0KGgo=';
  const svg = generateHeroCardSvg(hCfg);
  assert.ok(svg.startsWith('<svg') && svg.endsWith('</svg>'), `layout ${layout} invalid svg`);
  assert.ok(svg.includes('data:image/png;base64,iVBORw0KGgo='), `layout ${layout} missing photo`);
  assert.ok(svg.includes('rx="'), `layout ${layout} missing squircle rx`);
}

// 23. All 8 pure-SVG backdrops render cleanly
const allBackdrops: HeroCardBackdrop[] = [
  'misty-mountain',
  'coastal-dusk',
  'ember-horizon',
  'studio-mesh',
  'midnight-aurora',
  'cyber-grid',
  'sakura-mist',
  'obsidian-waves',
];
for (const backdrop of allBackdrops) {
  const bCfg = createDefaultConfig();
  bCfg.heroCard.layout = 'glass';
  bCfg.heroCard.backdrop = backdrop;
  const svg = generateHeroCardSvg(bCfg);
  assert.ok(svg.startsWith('<svg') && !svg.includes('undefined'), `backdrop ${backdrop} broken`);
}

// 24. Callout Alert keeps multi-line content safely inside blockquote
const alertCfg = createDefaultConfig();
alertCfg.enabledSections.calloutAlert = true;
alertCfg.calloutAlert = {
  kind: 'IMPORTANT',
  title: 'Status\nBreak',
  message: 'Baris 1\nBaris 2\n\nBaris 3',
};
const alertMd = generateReadmeMarkdown(alertCfg);
assert.ok(alertMd.includes('> [!IMPORTANT]'));
assert.ok(alertMd.includes('> **Status Break**'));
assert.ok(alertMd.includes('> Baris 1\n> Baris 2\n>\n> Baris 3'));

// 25. Experience Timeline escapes Markdown table pipes & newlines
const expCfg = createDefaultConfig();
expCfg.enabledSections.experienceTimeline = true;
expCfg.experienceTimeline.items = [
  { id: 'e1', period: '2025', role: 'Dev | Lead', org: 'Lab\nOne', summary: 'Ship | v3' },
];
const expMd = generateReadmeMarkdown(expCfg);
assert.ok(expMd.includes('| Period | Role | Organization | Highlight |'));
assert.ok(expMd.includes('**Dev \\| Lead**'));
assert.ok(expMd.includes('Lab One'));
assert.ok(expMd.includes('Ship \\| v3'));

// 26. Accordion escapes XSS in summary and blocks </details> / <script> breakout in body
const accCfg = createDefaultConfig();
accCfg.enabledSections.accordion = true;
accCfg.accordion.items = [
  {
    id: 'a1',
    title: 'FAQ <script>alert(1)</script>',
    body: 'Line 1\n</details><script>alert(2)</script>',
    defaultOpen: true,
  },
];
const accMd = generateReadmeMarkdown(accCfg);
assert.ok(accMd.includes('<details open>'));
assert.ok(accMd.includes('<summary><strong>FAQ &lt;script&gt;alert(1)&lt;/script&gt;</strong></summary>'));
assert.ok(accMd.includes('&lt;/details&gt;&lt;script&gt;alert(2)&lt;/script&gt;'));
assert.ok(!accMd.includes('<script>'));

// 27. Custom Badges escape Shields segments, sanitize logo slug, and block javascript: URLs
const cbCfg = createDefaultConfig();
cbCfg.enabledSections.customBadges = true;
cbCfg.customBadges.items = [
  {
    id: 'b1',
    label: 'Open-Source',
    message: 'my_app',
    color: '#8b5cf6',
    logo: 'github&style=evil',
    url: 'javascript:alert(1)',
    style: 'for-the-badge',
  },
  {
    id: 'b2',
    label: 'Docs',
    message: 'Live',
    color: '06b6d4',
    logo: 'vercel',
    url: 'https://fizzdev.vercel.app',
    style: 'flat-square',
  },
];
const builtBadges = buildCustomBadges(cbCfg);
assert.equal(builtBadges.length, 2);
assert.equal(builtBadges[0].href, '');
assert.ok(builtBadges[0].badgeUrl.includes('Open--Source-my__app-8b5cf6'));
assert.ok(!builtBadges[0].badgeUrl.includes('&style=evil'));
const cbMd = generateReadmeMarkdown(cbCfg);
assert.ok(!cbMd.includes('javascript:alert(1)'));
assert.ok(cbMd.includes('href="https://fizzdev.vercel.app/"'));

// 28. Support Links support all 5 platforms & reject javascript:, data:, and mismatched hosts
const slCfg = createDefaultConfig();
slCfg.enabledSections.supportLinks = true;
slCfg.supportLinks = {
  heading: 'Support',
  saweria: '@hafizh',
  trakteer: 'https://trakteer.id/hafizh/tip',
  kofi: 'https://ko-fi.com/hafizh',
  buyMeACoffee: 'javascript:alert(1)',
  githubSponsors: 'https://evil.com/sponsors/phish',
};
const builtSupport = buildSupportLinks(slCfg);
assert.equal(builtSupport.length, 3);
assert.equal(builtSupport[0].href, 'https://saweria.co/hafizh');
assert.equal(builtSupport[1].href, 'https://trakteer.id/hafizh');
assert.equal(builtSupport[2].href, 'https://ko-fi.com/hafizh');
slCfg.supportLinks.buyMeACoffee = 'hafizh';
slCfg.supportLinks.githubSponsors = 'https://github.com/sponsors/hafizh';
const builtSupportFull = buildSupportLinks(slCfg);
assert.equal(builtSupportFull.length, 5);
assert.equal(builtSupportFull[3].href, 'https://buymeacoffee.com/hafizh');
assert.equal(builtSupportFull[4].href, 'https://github.com/sponsors/hafizh');
assert.ok(!generateReadmeMarkdown(slCfg).includes('javascript:'));

// 29. v2 -> v3 migration preserves existing settings & safely handles corrupted v3 fields
const v2Mock = {
  version: 2,
  templateId: 'showcase-builder',
  identity: { githubUsername: 'v2dev', displayName: 'V2 Dev' },
  sectionOrder: ['header', 'about', 'techStack'],
  enabledSections: { header: true, about: true, techStack: true, snake: false },
  calloutAlert: { kind: 'INVALID', title: 123, message: null },
  customBadges: { items: [null, { label: 'OK', message: 'Yes', color: 'not-hex', style: 'evil' }] },
  accordion: { items: [null] },
  experienceTimeline: { items: 'broken' },
};
const v3Migrated = mergeWithDefaults(v2Mock);
assert.equal(v3Migrated.version, 3);
assert.equal(v3Migrated.templateId, 'showcase-builder');
assert.equal(v3Migrated.identity.githubUsername, 'v2dev');
assert.equal(v3Migrated.enabledSections.snake, false);
assert.equal(v3Migrated.sectionOrder.length, 19);
assert.equal(v3Migrated.calloutAlert.kind, 'TIP');
assert.equal(v3Migrated.customBadges.items.length, 1);
assert.equal(v3Migrated.customBadges.items[0].style, 'flat-square');
assert.ok(generateReadmeMarkdown(v3Migrated).length > 0);

// 30. Terminal Hero Card escapes XSS payloads and keeps JSON clean
const xssTerm = createDefaultConfig();
xssTerm.heroCard.layout = 'terminal';
xssTerm.identity.displayName = '<script>alert("x")</script> Very Long Developer Name';
const xssTermSvg = generateHeroCardSvg(xssTerm);
assert.ok(!xssTermSvg.includes('<script>'));
assert.ok(xssTermSvg.includes('&lt;script&gt;'));

// 31. No em dash in UI translations
const translationsSrc = readFileSync(new URL('../src/i18n/translations.ts', import.meta.url), 'utf8');
assert.ok(!translationsSrc.includes('—'), 'Found forbidden em dash in translations.ts');

// 32. Self-hosted banner URLs point to MdStudio /api/banner (zero capsule-render.vercel.app)
const ownBannerCfg = createDefaultConfig();
ownBannerCfg.identity.headerMode = 'capsule';
ownBannerCfg.identity.bannerStyle = 'waving';
ownBannerCfg.identity.footerStyle = 'slice';
const ownBannerMd = generateReadmeMarkdown(ownBannerCfg);
assert.ok(ownBannerMd.includes(BANNER_API_BASE_URL));
assert.ok(!ownBannerMd.includes('capsule-render.vercel.app'));

// 33. Shared bannerSvg engine renders all 10 shapes cleanly for both header and footer
for (const shape of VALID_BANNER_SHAPES) {
  ownBannerCfg.identity.bannerStyle = shape;
  ownBannerCfg.identity.footerStyle = shape;
  const hSvg = generateHeaderBannerSvg(ownBannerCfg);
  const fSvg = generateFooterBannerSvg(ownBannerCfg);
  assert.ok(hSvg.startsWith('<svg') && hSvg.includes('</svg>'), `header shape ${shape} invalid`);
  assert.ok(fSvg.startsWith('<svg') && fSvg.includes('scale(1,-1)'), `footer shape ${shape} missing flip`);
  if (shape === 'waving' || shape === 'blur') {
    assert.ok(hSvg.includes('<animate '), `shape ${shape} missing SMIL motion`);
  }
}

// 34. api/banner.ts GET handler returns hardened SVG with CDN cache & CSP headers
const apiRes = getBannerResponse(
  new Request(
    `${BANNER_API_BASE_URL}?type=shark&section=header&gradMid=73095f&gradEnd=ff14d4&height=220&fontSize=44&text=Hafizh&desc=Dev&animation=fadeIn`
  )
);
assert.equal(apiRes.status, 200);
assert.equal(apiRes.headers.get('Content-Type'), 'image/svg+xml; charset=utf-8');
assert.ok(apiRes.headers.get('Cache-Control')?.includes('s-maxage=604800'));
assert.ok(apiRes.headers.get('Content-Security-Policy')?.includes("default-src 'none'"));
const apiSvgBody = await apiRes.text();
assert.ok(apiSvgBody.includes('Hafizh') && apiSvgBody.includes('#ff14d4') && apiSvgBody.includes('@keyframes bFade'));

// 35. Security regression: parseBannerParams & generateBannerSvg neutralize XSS, bad hex & extreme dimensions
const evilParams = parseBannerParams(
  new URLSearchParams({
    type: 'not-a-shape',
    gradMid: 'zzzzzz',
    gradEnd: '000"/><script>alert(1)</script>',
    height: '999999',
    fontSize: '2',
    text: '<script>alert(1)</script>'.repeat(10),
    desc: 'A & B <img onerror=1>',
    animation: 'evil',
  })
);
assert.equal(evilParams.type, 'waving');
assert.equal(evilParams.height, 320);
assert.equal(evilParams.fontSize, 24);
assert.equal(evilParams.gradEnd, 'f97316');
assert.equal(evilParams.animation, 'none');
assert.ok(evilParams.text.length <= 80);
const evilBannerSvg = generateBannerSvg(evilParams);
assert.ok(!evilBannerSvg.includes('<script>'));
assert.ok(evilBannerSvg.includes('&lt;script&gt;'));

// 36. api/banner.ts HEAD handler & CORP header + techStack/quote injection guards
const headRes = headBannerResponse(new Request(`${BANNER_API_BASE_URL}?type=waving`));
assert.equal(headRes.status, 200);
assert.equal(headRes.headers.get('Cross-Origin-Resource-Policy'), 'cross-origin');
const injCfg = createDefaultConfig();
injCfg.techStack.layout = 'shields-flat';
injCfg.techStack.categories = [{ id: 'x', title: 'X', icons: ['evil" onerror="alert(1)'] }];
injCfg.quote.style = 'codeblock';
injCfg.quote.text = 'Hello ```\n<script>alert(1)</script>';
const injMd = generateReadmeMarkdown(injCfg);
assert.ok(!injMd.includes('onerror="alert(1)"'));
assert.ok(injMd.includes('````text\n'));

console.log('ALL 36 MDSTUDIO V3 + SELF-HOSTED BANNER + SECURITY CHECKS PASSED');
