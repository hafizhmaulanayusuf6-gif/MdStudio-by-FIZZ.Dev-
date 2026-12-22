import assert from 'node:assert/strict';
import { applyTemplatePreset, createDefaultConfig } from '../src/data/presets.ts';
import { computeCoverResize, escapeXml, generateHeroCardSvg } from '../src/utils/heroCardSvg.ts';
import {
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

// 13. v1 -> v2 backward-compatible config migration
const v1Mock = { version: 1, identity: { githubUsername: 'legacyuser', displayName: 'Legacy' } };
const migrated = mergeWithDefaults(v1Mock);
assert.equal(migrated.version, 2);
assert.equal(migrated.identity.githubUsername, 'legacyuser');
assert.ok(migrated.sectionOrder.includes('featuredProjects'));
assert.ok(migrated.heroCard.layout === 'top');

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

console.log('ALL 19 MDSTUDIO V2 + SECURITY REGRESSION CHECKS PASSED');
