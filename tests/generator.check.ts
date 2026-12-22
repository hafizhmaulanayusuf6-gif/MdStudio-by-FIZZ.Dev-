import assert from 'node:assert/strict';
import { applyTemplatePreset, createDefaultConfig } from '../src/data/presets.ts';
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
  parseImportedJson,
} from '../src/utils/persistence.ts';

// 1. Shields escaping keeps trailing underscore & hyphens intact
assert.equal(escapeShieldsSegment('@hafizhmaulanayusuf_'), '%40hafizhmaulanayusuf__');
assert.equal(escapeShieldsSegment('fizz-dev'), 'fizz--dev');

// 2. Social handle normalization removes @ and full URL prefixes
assert.equal(normalizeHandle('@hafizhmaulanayusuf_'), 'hafizhmaulanayusuf_');
assert.equal(normalizeHandle('https://instagram.com/hafizhmaulanayusuf_/'), 'hafizhmaulanayusuf_');

// 3. Custom Vercel stats base URL trims trailing slashes & adds protocol
assert.equal(
  normalizeStatsBaseUrl('https://github-readme-stats-ten-gamma-49.vercel.app/'),
  'https://github-readme-stats-ten-gamma-49.vercel.app'
);
assert.equal(normalizeStatsBaseUrl(''), 'https://github-readme-stats.vercel.app');

// 4. Generated README respects custom stats URL, escaped IG badge, and section toggles
const cfg = createDefaultConfig();
cfg.stats.customStatsBaseUrl = 'https://github-readme-stats-ten-gamma-49.vercel.app/';
const md = generateReadmeMarkdown(cfg);
assert.ok(md.includes('https://github-readme-stats-ten-gamma-49.vercel.app/api?username=hafizhmaulanayusuf6-gif'));
assert.ok(md.includes('https://instagram.com/hafizhmaulanayusuf_'));
assert.ok(md.includes('%40hafizhmaulanayusuf__'));
assert.ok(!md.includes('Color not valid'));

// 5. Template switching changes enabled sections & stack layout
const minimal = applyTemplatePreset(cfg, 'clean-minimal');
assert.equal(minimal.enabledSections.focusTable, false);
assert.equal(minimal.techStack.layout, 'skillicons-grid');
const minMd = generateReadmeMarkdown(minimal);
assert.ok(!minMd.includes('What I Focus On'));
assert.ok(minMd.includes('&perline=6'));

// 6. Share URL encode/decode round-trip preserves unicode & custom values
const encoded = encodeConfigToHash(cfg);
const decoded = decodeConfigFromHash(encoded);
assert.ok(decoded !== null);
assert.equal(decoded.identity.displayName, cfg.identity.displayName);
assert.equal(decoded.stats.customStatsBaseUrl, cfg.stats.customStatsBaseUrl);

// 7. JSON import validation catches invalid payloads
assert.equal(parseImportedJson('{bad json').ok, false);
assert.equal(parseImportedJson('{}').ok, false);
assert.equal(parseImportedJson(JSON.stringify(cfg)).ok, true);

// 8. Snake workflow targets configured branch
const yml = generateSnakeWorkflow('master');
assert.ok(yml.includes('- master'));
assert.ok(yml.includes('Platane/snk/svg-only@v3'));

console.log('ALL 8 MDSTUDIO GENERATOR & PERSISTENCE CHECKS PASSED');
