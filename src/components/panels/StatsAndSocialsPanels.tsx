import { getCopy } from '../../i18n/translations.ts';
import type {
  Lang,
  ProfileConfig,
  SocialBadgeStyle,
  StatsThemeId,
} from '../../types/profile.ts';
import { IconBook, IconCopy, IconDownload } from '../Icons.tsx';
import { CustomBadgesEditor, SupportLinksEditor } from './InteractiveBlocksPanels.tsx';

interface StatsPanelProps {
  config: ProfileConfig;
  lang: Lang;
  onChange: (next: ProfileConfig) => void;
  onOpenGuide: (tab: 'hero' | 'stats' | 'snake') => void;
  onCopySnake: () => void;
  onDownloadSnake: () => void;
}

const STATS_THEMES: Array<{ id: StatsThemeId; label: string }> = [
  { id: 'custom', label: 'Custom Accent' },
  { id: 'tokyonight', label: 'Tokyo Night' },
  { id: 'radical', label: 'Radical' },
  { id: 'dracula', label: 'Dracula' },
  { id: 'gruvbox', label: 'Gruvbox' },
  { id: 'transparent', label: 'Transparent' },
];

export function StatsPanel({
  config,
  lang,
  onChange,
  onOpenGuide,
  onCopySnake,
  onDownloadSnake,
}: StatsPanelProps) {
  const t = getCopy(lang);
  const agEnabled = config.enabledSections.activityGraph;

  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <label htmlFor="stats-heading" className="block text-xs font-semibold text-[var(--s-ink)]">
          {t.labels.sectionHeading}
        </label>
        <input
          id="stats-heading"
          type="text"
          value={config.stats.heading}
          onChange={(e) =>
            onChange({ ...config, stats: { ...config.stats, heading: e.target.value } })
          }
          className="studio-input text-xs"
        />
      </div>

      {/* Custom Stats URL */}
      <div className="space-y-2 p-3 rounded-lg bg-[var(--s-surface)] border border-[var(--s-border)]">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="custom-stats-url" className="text-xs font-semibold text-[var(--s-ink)]">
            {t.labels.customStatsUrl}
          </label>
          <button
            type="button"
            onClick={() => onOpenGuide('stats')}
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--s-accent-text)] hover:underline"
          >
            <IconBook size={12} />
            <span>{t.guide.tabStats}</span>
          </button>
        </div>
        <input
          id="custom-stats-url"
          type="url"
          value={config.stats.customStatsBaseUrl}
          placeholder="https://your-stats.vercel.app"
          onChange={(e) =>
            onChange({
              ...config,
              stats: { ...config.stats, customStatsBaseUrl: e.target.value },
            })
          }
          className="studio-input font-mono text-xs"
        />
        <p className="text-xs text-[var(--s-muted)] leading-relaxed">
          {t.labels.customStatsHelper}
        </p>
      </div>

      {/* Stats Theme Presets */}
      <div className="space-y-2 pt-2 border-t border-[var(--s-border)]">
        <span className="block text-xs font-semibold text-[var(--s-ink)]">
          {t.labels.statsTheme}
        </span>
        <div className="grid grid-cols-2 gap-1.5">
          {STATS_THEMES.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() =>
                onChange({ ...config, stats: { ...config.stats, statsTheme: st.id } })
              }
              className={`h-8 rounded-md border text-xs font-medium transition-colors ${
                config.stats.statsTheme === st.id
                  ? 'bg-[var(--s-accent-soft)] border-[var(--s-accent-border)] text-[var(--s-ink)] font-semibold'
                  : 'bg-[var(--s-control)] border-[var(--s-border)] text-[var(--s-muted)] hover:text-[var(--s-ink)]'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      {/* Border & Radius Controls */}
      <div className="space-y-3 pt-2 border-t border-[var(--s-border)]">
        <label className="flex items-center justify-between text-xs font-medium text-[var(--s-ink)]">
          <span>{t.labels.hideBorder}</span>
          <input
            type="checkbox"
            checked={config.stats.hideBorder}
            onChange={(e) =>
              onChange({
                ...config,
                stats: { ...config.stats, hideBorder: e.target.checked },
              })
            }
            className="w-4 h-4 accent-[#c2410c]"
          />
        </label>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <label htmlFor="stats-radius" className="font-semibold text-[var(--s-ink)]">
              {t.labels.borderRadius}
            </label>
            <span className="font-mono text-[var(--s-accent-text)]">
              {config.stats.borderRadius}px
            </span>
          </div>
          <input
            id="stats-radius"
            type="range"
            min={0}
            max={20}
            value={config.stats.borderRadius}
            onChange={(e) =>
              onChange({
                ...config,
                stats: { ...config.stats, borderRadius: Number(e.target.value) },
              })
            }
            className="w-full accent-[#c2410c]"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <label htmlFor="stats-height" className="font-semibold text-[var(--s-ink)]">
              {t.labels.cardHeight}
            </label>
            <span className="font-mono text-[var(--s-accent-text)]">
              {config.stats.cardHeight}px
            </span>
          </div>
          <input
            id="stats-height"
            type="range"
            min={140}
            max={210}
            step={5}
            value={config.stats.cardHeight}
            onChange={(e) =>
              onChange({
                ...config,
                stats: { ...config.stats, cardHeight: Number(e.target.value) },
              })
            }
            className="w-full accent-[#c2410c]"
          />
        </div>
      </div>

      {/* Card Toggles */}
      <div className="space-y-2 pt-2 border-t border-[var(--s-border)]">
        <label className="flex items-center gap-2.5 text-xs font-medium text-[var(--s-ink)]">
          <input
            type="checkbox"
            checked={config.stats.showStatsCard}
            onChange={(e) =>
              onChange({
                ...config,
                stats: { ...config.stats, showStatsCard: e.target.checked },
              })
            }
            className="w-4 h-4 accent-[#c2410c]"
          />
          {t.labels.showStatsCard}
        </label>

        <label className="flex items-center gap-2.5 text-xs font-medium text-[var(--s-ink)]">
          <input
            type="checkbox"
            checked={config.stats.showTopLangs}
            onChange={(e) =>
              onChange({
                ...config,
                stats: { ...config.stats, showTopLangs: e.target.checked },
              })
            }
            className="w-4 h-4 accent-[#c2410c]"
          />
          {t.labels.showTopLangs}
        </label>

        <label className="flex items-center gap-2.5 text-xs font-medium text-[var(--s-ink)]">
          <input
            type="checkbox"
            checked={config.stats.showStreak}
            onChange={(e) =>
              onChange({
                ...config,
                stats: { ...config.stats, showStreak: e.target.checked },
              })
            }
            className="w-4 h-4 accent-[#c2410c]"
          />
          {t.labels.showStreak}
        </label>
      </div>

      {/* Activity Graph */}
      <div className="space-y-2.5 p-3 rounded-lg bg-[var(--s-surface)] border border-[var(--s-border)]">
        <label className="flex items-center justify-between text-xs font-semibold text-[var(--s-ink)]">
          <span>{t.sectionNames.activityGraph}</span>
          <input
            type="checkbox"
            checked={agEnabled}
            onChange={(e) =>
              onChange({
                ...config,
                enabledSections: {
                  ...config.enabledSections,
                  activityGraph: e.target.checked,
                },
              })
            }
            className="w-4 h-4 accent-[#c2410c]"
          />
        </label>
        {agEnabled && (
          <label className="flex items-center gap-2.5 text-xs text-[var(--s-muted)]">
            <input
              type="checkbox"
              checked={config.activityGraph.areaFill}
              onChange={(e) =>
                onChange({
                  ...config,
                  activityGraph: { ...config.activityGraph, areaFill: e.target.checked },
                })
              }
              className="w-4 h-4 accent-[#c2410c]"
            />
            {t.labels.activityAreaFill}
          </label>
        )}
      </div>

      {/* Snake Workflow Helper */}
      <div className="space-y-3 p-3 rounded-lg bg-[var(--s-surface)] border border-[var(--s-border)]">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[var(--s-ink)]">
            {t.sectionNames.snake}
          </span>
          <button
            type="button"
            onClick={() => onOpenGuide('snake')}
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--s-accent-text)] hover:underline"
          >
            <IconBook size={12} />
            <span>{t.guide.tabSnake}</span>
          </button>
        </div>

        <div className="space-y-1">
          <label htmlFor="snake-branch" className="block text-xs text-[var(--s-muted)]">
            {t.labels.snakeBranch}
          </label>
          <input
            id="snake-branch"
            type="text"
            value={config.stats.snakeBranch}
            onChange={(e) =>
              onChange({
                ...config,
                stats: { ...config.stats, snakeBranch: e.target.value },
              })
            }
            className="studio-input font-mono text-xs"
          />
        </div>

        <p className="text-xs text-[var(--s-muted)] leading-relaxed">{t.labels.snakeNote}</p>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onCopySnake}
            className="inline-flex items-center justify-center gap-1.5 h-9 rounded-md border border-[var(--s-border)] bg-[var(--s-panel)] hover:bg-[var(--s-control-hover)] text-xs font-medium text-[var(--s-ink)]"
          >
            <IconCopy size={13} />
            <span>{t.actions.copySnake}</span>
          </button>
          <button
            type="button"
            onClick={onDownloadSnake}
            className="inline-flex items-center justify-center gap-1.5 h-9 rounded-md bg-[var(--s-accent)] hover:bg-[var(--s-accent-hover)] text-xs font-semibold text-white"
          >
            <IconDownload size={13} />
            <span>{t.actions.downloadSnake}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

interface SocialsPanelProps {
  config: ProfileConfig;
  lang: Lang;
  onChange: (next: ProfileConfig) => void;
}

const BADGE_STYLES: SocialBadgeStyle[] = ['flat-square', 'for-the-badge', 'plastic'];

export function SocialsPanel({ config, lang, onChange }: SocialsPanelProps) {
  const t = getCopy(lang);

  const fields: Array<{
    key: Exclude<keyof ProfileConfig['socials'], 'heading' | 'badgeStyle'>;
    label: string;
    placeholder: string;
  }> = [
    { key: 'email', label: 'Email', placeholder: 'you@gmail.com' },
    { key: 'portfolioUrl', label: 'Portfolio / Website', placeholder: 'https://fizzdev.vercel.app' },
    { key: 'instagram', label: 'Instagram (username)', placeholder: 'hafizhmaulanayusuf_' },
    { key: 'tiktok', label: 'TikTok (username)', placeholder: 'HFZH.dev' },
    { key: 'linkedin', label: 'LinkedIn (username)', placeholder: 'your-linkedin' },
    { key: 'discord', label: 'Discord (username / invite)', placeholder: 'username' },
    { key: 'youtube', label: 'YouTube (handle)', placeholder: 'channelname' },
    { key: 'xTwitter', label: 'X / Twitter (username)', placeholder: 'handle' },
  ];

  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <label htmlFor="socials-heading" className="block text-xs font-semibold text-[var(--s-ink)]">
          {t.labels.sectionHeading}
        </label>
        <input
          id="socials-heading"
          type="text"
          value={config.socials.heading}
          onChange={(e) =>
            onChange({
              ...config,
              socials: { ...config.socials, heading: e.target.value },
            })
          }
          className="studio-input text-xs"
        />
      </div>

      {/* Badge Style */}
      <div className="space-y-1.5">
        <span className="block text-xs font-semibold text-[var(--s-ink)]">
          {t.labels.socialBadgeStyle}
        </span>
        <div className="grid grid-cols-3 gap-1 p-1 rounded-md bg-[var(--s-control)] border border-[var(--s-border)]">
          {BADGE_STYLES.map((style) => (
            <button
              key={style}
              type="button"
              onClick={() =>
                onChange({
                  ...config,
                  socials: { ...config.socials, badgeStyle: style },
                })
              }
              className={`h-8 rounded text-[11px] font-mono font-semibold transition-colors ${
                config.socials.badgeStyle === style
                  ? 'bg-[var(--s-panel)] text-[var(--s-ink)] shadow-xs'
                  : 'text-[var(--s-muted)] hover:text-[var(--s-ink)]'
              }`}
            >
              {style}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {fields.map((field) => (
          <div key={field.key} className="space-y-1">
            <label
              htmlFor={`social-${field.key}`}
              className="block text-xs font-medium text-[var(--s-ink)]"
            >
              {field.label}
            </label>
            <input
              id={`social-${field.key}`}
              type="text"
              value={config.socials[field.key]}
              placeholder={field.placeholder}
              onChange={(e) =>
                onChange({
                  ...config,
                  socials: { ...config.socials, [field.key]: e.target.value },
                })
              }
              className="studio-input font-mono text-xs"
            />
          </div>
        ))}
      </div>

      {/* Support & Sponsor Links */}
      <SupportLinksEditor config={config} lang={lang} onChange={onChange} />

      {/* Custom Shields Badges */}
      <CustomBadgesEditor config={config} lang={lang} onChange={onChange} />

      {/* Closing Quote */}
      <div className="space-y-3 pt-4 border-t border-[var(--s-border)]">
        <div className="space-y-1.5">
          <label htmlFor="quote-text" className="block text-xs font-semibold text-[var(--s-ink)]">
            {t.labels.quoteText}
          </label>
          <input
            id="quote-text"
            type="text"
            value={config.quote.text}
            onChange={(e) =>
              onChange({ ...config, quote: { ...config.quote, text: e.target.value } })
            }
            placeholder="Stay curious. Keep building."
            className="studio-input text-xs"
          />
        </div>

        <div className="space-y-1.5">
          <span className="block text-xs font-semibold text-[var(--s-ink)]">{t.labels.quoteStyle}</span>
          <div className="grid grid-cols-2 gap-1 p-1 rounded-md bg-[var(--s-control)] border border-[var(--s-border)]">
            {(['codeblock', 'italic'] as const).map((style) => (
              <button
                key={style}
                type="button"
                onClick={() => onChange({ ...config, quote: { ...config.quote, style } })}
                className={`h-8 rounded text-xs font-semibold transition-colors ${
                  config.quote.style === style
                    ? 'bg-[var(--s-panel)] text-[var(--s-ink)] shadow-xs'
                    : 'text-[var(--s-muted)] hover:text-[var(--s-ink)]'
                }`}
              >
                {style === 'codeblock' ? t.labels.codeblock : t.labels.italic}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
