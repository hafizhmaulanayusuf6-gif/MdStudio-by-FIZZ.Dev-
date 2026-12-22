import assert from 'node:assert/strict';
import { applyTemplatePreset, createDefaultConfig } from '../src/data/presets.ts';
import { escapeXml, generateHeroCardSvg } from '../src/utils/heroCardSvg.ts';
import {
  escapeShieldsSegment,
  generateReadmeMarkdown,
  generateSnakeWorkflow,
  normalizeHandle,
  normalizeStatsBaseUrl,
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
  normalizeStatsBaseUrl('https://github-readme-stats-ten-gamma-49.vercel.app/'),
  'https://github-readme-stats-ten-gamma-49.vercel.app'
);
assert.equal(normalizeStatsBaseUrl(''), 'https://github-readme-stats.vercel.app');

// 4. Stats theme, hideBorder, borderRadius & social badge style
const cfg = createDefaultConfig();
cfg.stats.customStatsBaseUrl = 'https://github-readme-stats-ten-gamma-49.vercel.app/';
cfg.stats.statsTheme = 'tokyonight';
cfg.stats.hideBorder = true;
cfg.stats.borderRadius = 12;
cfg.socials.badgeStyle = 'for-the-badge';
const md = generateReadmeMarkdown(cfg);
assert.ok(md.includes('https://github-readme-stats-ten-gamma-49.vercel.app/api?username=hafizhmaulanayusuf6-gif'));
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
assert.ok(showcaseMd.includes('github-readme-activity-graph.vercel.app'));
assert.ok(showcaseMd.includes('Currently Working On'));
assert.ok(showcaseMd.includes('Featured Projects'));

// 10. Featured Projects repo-pins mode uses custom Vercel stats URL
showcase.featuredProjects.mode = 'repo-pins';
const pinMd = generateReadmeMarkdown(showcase);
assert.ok(pinMd.includes('https://github-readme-stats-ten-gamma-49.vercel.app/api/pin/?username='));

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

// 14. JSON validation & Snake workflow branch
assert.equal(parseImportedJson('{bad json').ok, false);
assert.equal(parseImportedJson('{}').ok, false);
assert.equal(parseImportedJson(JSON.stringify(heroCfg)).ok, true);
const yml = generateSnakeWorkflow('master');
assert.ok(yml.includes('- master'));
assert.ok(yml.includes('Platane/snk/svg-only@v3'));

console.log('ALL 14 MDSTUDIO V2 CHECKS PASSED');
