import { useState } from 'react';
import {
  applyTemplatePreset,
  buildThemeFromHex,
  COLOR_PRESETS,
} from '../../data/presets';
import { getCopy } from '../../i18n/translations';
import type { BannerStyle, Lang, ProfileConfig, SectionId, TemplateId } from '../../types/profile';
import { fetchGitHubProfile } from '../../utils/githubApi';
import { IconArrowDown, IconArrowUp, IconPlus, IconTrash } from '../Icons';

const INPUT_CLS =
  'w-full rounded-md bg-[#1A1D25] border border-[#282C37] px-3 py-2 text-sm text-[#F3F4F6] placeholder-[#6B7280] focus:border-[#FB923C] focus:outline-none transition-colors';

interface PanelProps {
  config: ProfileConfig;
  lang: Lang;
  onChange: (next: ProfileConfig) => void;
  onNotify: (msg: string) => void;
}

export function LayoutPanel({ config, lang, onChange }: PanelProps) {
  const t = getCopy(lang);
  const templates: TemplateId[] = ['modern-hybrid', 'clean-minimal', 'structured-detailed'];

  const moveSection = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= config.sectionOrder.length) return;
    const nextOrder = [...config.sectionOrder];
    [nextOrder[index], nextOrder[target]] = [nextOrder[target], nextOrder[index]];
    onChange({ ...config, sectionOrder: nextOrder });
  };

  const toggleSection = (id: SectionId) => {
    onChange({
      ...config,
      enabledSections: {
        ...config.enabledSections,
        [id]: !config.enabledSections[id],
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Preset Templates */}
      <section className="space-y-2.5">
        <h2 className="text-xs font-semibold text-[#9CA3AF]">{t.labels.presetTemplate}</h2>
        <div className="space-y-2">
          {templates.map((tplId) => {
            const active = config.templateId === tplId;
            return (
              <button
                key={tplId}
                type="button"
                onClick={() => onChange(applyTemplatePreset(config, tplId))}
                className={`w-full text-left p-3 rounded-lg border transition-colors ${
                  active
                    ? 'bg-[#1D1714] border-[#EA580C] text-[#F3F4F6]'
                    : 'bg-[#1A1D25] border-[#262A34] text-[#D1D5DB] hover:border-[#3A4050]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">{t.templates[tplId].name}</span>
                  {active && (
                    <span className="text-xs font-mono text-[#FB923C]">Active</span>
                  )}
                </div>
                <p className="mt-1 text-xs text-[#9CA3AF] leading-relaxed">
                  {t.templates[tplId].desc}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Color Theme */}
      <section className="space-y-3 pt-4 border-t border-[#262A34]">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold text-[#9CA3AF]">{t.labels.colorTheme}</h2>
          <label className="inline-flex items-center gap-2 text-xs text-[#9CA3AF]">
            <span>{t.labels.customHex}</span>
            <input
              type="color"
              value={`#${config.theme.gradEnd}`}
              onChange={(e) =>
                onChange({
                  ...config,
                  theme: buildThemeFromHex(e.target.value, config.theme.alignment),
                })
              }
              className="w-6 h-6 rounded border border-[#282C37] bg-transparent p-0"
              aria-label={t.labels.customHex}
            />
            <span className="font-mono text-[#E5E7EB]">#{config.theme.gradEnd}</span>
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {COLOR_PRESETS.map((preset) => {
            const active = config.theme.preset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() =>
                  onChange({
                    ...config,
                    theme: {
                      preset: preset.id,
                      gradMid: preset.gradMid,
                      gradEnd: preset.gradEnd,
                      accent: preset.accent,
                      primary: preset.primary,
                      ring: preset.ring,
                      fire: preset.fire,
                      alignment: config.theme.alignment,
                    },
                  })
                }
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-md border text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[#1F232D] border-[#EA580C] text-[#F3F4F6]'
                    : 'bg-[#1A1D25] border-[#262A34] text-[#D1D5DB] hover:border-[#3A4050]'
                }`}
              >
                <span
                  className="w-3.5 h-3.5 rounded-full shrink-0 border border-white/15"
                  style={{ backgroundColor: preset.swatch }}
                />
                <span className="truncate">{preset.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Alignment */}
      <section className="space-y-2 pt-4 border-t border-[#262A34]">
        <h2 className="text-xs font-semibold text-[#9CA3AF]">{t.labels.alignment}</h2>
        <div className="grid grid-cols-2 gap-2">
          {(['center', 'left'] as const).map((align) => (
            <button
              key={align}
              type="button"
              onClick={() =>
                onChange({
                  ...config,
                  theme: { ...config.theme, alignment: align },
                })
              }
              className={`h-10 rounded-md border text-xs font-semibold transition-colors ${
                config.theme.alignment === align
                  ? 'bg-[#1F232D] border-[#EA580C] text-[#F3F4F6]'
                  : 'bg-[#1A1D25] border-[#262A34] text-[#9CA3AF] hover:text-[#F3F4F6]'
              }`}
            >
              {align === 'center' ? t.labels.alignCenter : t.labels.alignLeft}
            </button>
          ))}
        </div>
      </section>

      {/* Section Order & Toggle */}
      <section className="space-y-2.5 pt-4 border-t border-[#262A34]">
        <div>
          <h2 className="text-xs font-semibold text-[#9CA3AF]">{t.labels.sectionOrder}</h2>
          <p className="text-xs text-[#6B7280] mt-0.5">{t.labels.sectionHint}</p>
        </div>

        <ul className="space-y-1.5">
          {config.sectionOrder.map((id, idx) => {
            const enabled = config.enabledSections[id];
            return (
              <li
                key={id}
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-md bg-[#1A1D25] border border-[#262A34]"
              >
                <label className="flex items-center gap-2.5 min-w-0 flex-1">
                  <input
                    type="checkbox"
                    checked={enabled}
                    onChange={() => toggleSection(id)}
                    className="w-4 h-4 accent-[#EA580C] rounded"
                  />
                  <span
                    className={`text-sm truncate ${
                      enabled ? 'text-[#F3F4F6] font-medium' : 'text-[#6B7280] line-through'
                    }`}
                  >
                    {t.sectionNames[id]}
                  </span>
                </label>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveSection(idx, -1)}
                    aria-label={`Move ${t.sectionNames[id]} up`}
                    className="w-8 h-8 rounded border border-[#262A34] bg-[#13151B] hover:bg-[#232732] disabled:opacity-35 inline-flex items-center justify-center text-[#D1D5DB]"
                  >
                    <IconArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    disabled={idx === config.sectionOrder.length - 1}
                    onClick={() => moveSection(idx, 1)}
                    aria-label={`Move ${t.sectionNames[id]} down`}
                    className="w-8 h-8 rounded border border-[#262A34] bg-[#13151B] hover:bg-[#232732] disabled:opacity-35 inline-flex items-center justify-center text-[#D1D5DB]"
                  >
                    <IconArrowDown size={14} />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

export function IdentityPanel({ config, lang, onChange, onNotify }: PanelProps) {
  const t = getCopy(lang);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const handleAutoFill = async () => {
    setFetchError(null);
    setLoading(true);
    try {
      const data = await fetchGitHubProfile(config.identity.githubUsername);
      const nextParagraphs = data.bio
        ? [data.bio, ...config.about.paragraphs.slice(1)]
        : config.about.paragraphs;

      const updatedCategories =
        data.detectedIcons.length > 0
          ? [
              {
                id: 'detected',
                title: 'Detected from GitHub',
                icons: data.detectedIcons,
              },
              ...config.techStack.categories.filter((c) => c.id !== 'detected'),
            ]
          : config.techStack.categories;

      onChange({
        ...config,
        identity: {
          ...config.identity,
          githubUsername: data.username,
          displayName: data.displayName,
          subtitle: data.location
            ? `Developer • ${data.location}`
            : config.identity.subtitle,
        },
        about: {
          ...config.about,
          paragraphs: nextParagraphs,
        },
        techStack: {
          ...config.techStack,
          categories: updatedCategories,
        },
        socials: {
          ...config.socials,
          portfolioUrl: data.portfolioUrl || config.socials.portfolioUrl,
          email: data.email || config.socials.email,
          xTwitter: data.twitter || config.socials.xTwitter,
        },
      });
      onNotify(`${t.messages.autoFillSuccess}: @${data.username}`);
    } catch (err) {
      const code = err instanceof Error ? err.message : 'NETWORK_ERROR';
      if (code === 'EMPTY_USERNAME') setFetchError(t.messages.errEmptyUser);
      else if (code === 'USER_NOT_FOUND') setFetchError(t.messages.errNotFound);
      else if (code === 'RATE_LIMITED') setFetchError(t.messages.errRateLimit);
      else setFetchError(t.messages.errNetwork);
    } finally {
      setLoading(false);
    }
  };

  const bannerOptions: BannerStyle[] = ['waving', 'soft', 'rect', 'venom', 'transparent', 'none'];

  return (
    <div className="space-y-5">
      {/* GitHub Username + Auto-Fill */}
      <div className="space-y-2">
        <label htmlFor="gh-username" className="block text-xs font-semibold text-[#D1D5DB]">
          {t.labels.githubUsername}
        </label>
        <div className="flex gap-2">
          <input
            id="gh-username"
            type="text"
            value={config.identity.githubUsername}
            onChange={(e) =>
              onChange({
                ...config,
                identity: { ...config.identity, githubUsername: e.target.value },
              })
            }
            placeholder="octocat"
            className={`${INPUT_CLS} font-mono`}
          />
          <button
            type="button"
            disabled={loading}
            onClick={handleAutoFill}
            className="shrink-0 h-10 px-3 rounded-md bg-[#D94E07] hover:bg-[#EA580C] disabled:opacity-60 text-xs font-semibold text-white transition-colors"
          >
            {loading ? t.actions.fetching : t.actions.autoFill}
          </button>
        </div>
        {fetchError && (
          <p role="alert" className="text-xs text-red-400">
            {fetchError}
          </p>
        )}
      </div>

      {/* Display Name */}
      <div className="space-y-1.5">
        <label htmlFor="display-name" className="block text-xs font-semibold text-[#D1D5DB]">
          {t.labels.displayName}
        </label>
        <input
          id="display-name"
          type="text"
          value={config.identity.displayName}
          onChange={(e) =>
            onChange({
              ...config,
              identity: { ...config.identity, displayName: e.target.value },
            })
          }
          className={INPUT_CLS}
        />
      </div>

      {/* Subtitle */}
      <div className="space-y-1.5">
        <label htmlFor="banner-subtitle" className="block text-xs font-semibold text-[#D1D5DB]">
          {t.labels.subtitle}
        </label>
        <input
          id="banner-subtitle"
          type="text"
          value={config.identity.subtitle}
          onChange={(e) =>
            onChange({
              ...config,
              identity: { ...config.identity, subtitle: e.target.value },
            })
          }
          className={INPUT_CLS}
        />
      </div>

      {/* Header & Footer Banner Style */}
      <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#262A34]">
        <div className="space-y-1.5">
          <label htmlFor="banner-style" className="block text-xs font-semibold text-[#D1D5DB]">
            {t.labels.bannerStyle}
          </label>
          <select
            id="banner-style"
            value={config.identity.bannerStyle}
            onChange={(e) =>
              onChange({
                ...config,
                identity: {
                  ...config.identity,
                  bannerStyle: e.target.value as BannerStyle,
                },
              })
            }
            className={INPUT_CLS}
          >
            {bannerOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="footer-style" className="block text-xs font-semibold text-[#D1D5DB]">
            {t.labels.footerStyle}
          </label>
          <select
            id="footer-style"
            value={config.identity.footerStyle}
            onChange={(e) =>
              onChange({
                ...config,
                identity: {
                  ...config.identity,
                  footerStyle: e.target.value as BannerStyle,
                },
              })
            }
            className={INPUT_CLS}
          >
            {bannerOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Banner Height */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs">
          <label htmlFor="banner-height" className="font-semibold text-[#D1D5DB]">
            {t.labels.bannerHeight}
          </label>
          <span className="font-mono text-[#FB923C]">{config.identity.bannerHeight}px</span>
        </div>
        <input
          id="banner-height"
          type="range"
          min={140}
          max={260}
          step={10}
          value={config.identity.bannerHeight}
          onChange={(e) =>
            onChange({
              ...config,
              identity: { ...config.identity, bannerHeight: Number(e.target.value) },
            })
          }
          className="w-full accent-[#EA580C]"
        />
      </div>

      {/* Typing Lines */}
      <div className="space-y-2.5 pt-3 border-t border-[#262A34]">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[#D1D5DB]">{t.labels.typingLines}</span>
          <button
            type="button"
            onClick={() =>
              onChange({
                ...config,
                identity: {
                  ...config.identity,
                  typingLines: [...config.identity.typingLines, 'New headline...'],
                },
              })
            }
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#262A34] bg-[#1A1D25] hover:bg-[#232732] text-xs font-medium text-[#E5E7EB]"
          >
            <IconPlus size={13} />
            {t.actions.addLine}
          </button>
        </div>

        <div className="space-y-2">
          {config.identity.typingLines.map((line, i) => (
            <div key={i} className="flex gap-2">
              <input
                type="text"
                value={line}
                aria-label={`Typing line ${i + 1}`}
                onChange={(e) => {
                  const next = [...config.identity.typingLines];
                  next[i] = e.target.value;
                  onChange({
                    ...config,
                    identity: { ...config.identity, typingLines: next },
                  });
                }}
                className={INPUT_CLS}
              />
              <button
                type="button"
                aria-label={`Remove line ${i + 1}`}
                disabled={config.identity.typingLines.length <= 1}
                onClick={() => {
                  const next = config.identity.typingLines.filter((_, idx) => idx !== i);
                  onChange({
                    ...config,
                    identity: { ...config.identity, typingLines: next },
                  });
                }}
                className="w-10 h-10 shrink-0 rounded-md border border-[#262A34] bg-[#1A1D25] hover:text-red-400 disabled:opacity-35 inline-flex items-center justify-center text-[#9CA3AF]"
              >
                <IconTrash size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Views & Followers Toggles */}
      <div className="space-y-2 pt-3 border-t border-[#262A34]">
        <label className="flex items-center gap-2.5 text-sm text-[#D1D5DB]">
          <input
            type="checkbox"
            checked={config.identity.showViewsBadge}
            onChange={(e) =>
              onChange({
                ...config,
                identity: { ...config.identity, showViewsBadge: e.target.checked },
              })
            }
            className="w-4 h-4 accent-[#EA580C]"
          />
          {t.labels.showViews}
        </label>

        <label className="flex items-center gap-2.5 text-sm text-[#D1D5DB]">
          <input
            type="checkbox"
            checked={config.identity.showFollowersBadge}
            onChange={(e) =>
              onChange({
                ...config,
                identity: { ...config.identity, showFollowersBadge: e.target.checked },
              })
            }
            className="w-4 h-4 accent-[#EA580C]"
          />
          {t.labels.showFollowers}
        </label>
      </div>
    </div>
  );
}
