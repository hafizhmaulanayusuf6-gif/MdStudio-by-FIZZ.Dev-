import { getCopy } from '../../i18n/translations';
import type { Lang, ProfileConfig } from '../../types/profile';
import { IconBook, IconCopy, IconDownload } from '../Icons';

const INPUT_CLS =
  'w-full rounded-md bg-[#1A1D25] border border-[#282C37] px-3 py-2 text-sm text-[#F3F4F6] placeholder-[#6B7280] focus:border-[#FB923C] focus:outline-none transition-colors';

interface StatsPanelProps {
  config: ProfileConfig;
  lang: Lang;
  onChange: (next: ProfileConfig) => void;
  onOpenGuide: (tab: 'stats' | 'snake') => void;
  onCopySnake: () => void;
  onDownloadSnake: () => void;
}

export function StatsPanel({
  config,
  lang,
  onChange,
  onOpenGuide,
  onCopySnake,
  onDownloadSnake,
}: StatsPanelProps) {
  const t = getCopy(lang);

  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <label htmlFor="stats-heading" className="block text-xs font-semibold text-[#D1D5DB]">
          {t.labels.sectionHeading}
        </label>
        <input
          id="stats-heading"
          type="text"
          value={config.stats.heading}
          onChange={(e) =>
            onChange({ ...config, stats: { ...config.stats, heading: e.target.value } })
          }
          className={INPUT_CLS}
        />
      </div>

      {/* Custom Stats URL */}
      <div className="space-y-2 p-3 rounded-lg bg-[#161922] border border-[#262A34]">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="custom-stats-url" className="text-xs font-semibold text-[#F3F4F6]">
            {t.labels.customStatsUrl}
          </label>
          <button
            type="button"
            onClick={() => onOpenGuide('stats')}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#FB923C] hover:underline"
          >
            <IconBook size={13} />
            <span>{t.guide.tabStats}</span>
          </button>
        </div>
        <input
          id="custom-stats-url"
          type="url"
          value={config.stats.customStatsBaseUrl}
          placeholder="https://github-readme-stats-ten-gamma-49.vercel.app"
          onChange={(e) =>
            onChange({
              ...config,
              stats: { ...config.stats, customStatsBaseUrl: e.target.value },
            })
          }
          className={`${INPUT_CLS} font-mono text-xs`}
        />
        <p className="text-xs text-[#9CA3AF] leading-relaxed">
          {t.labels.customStatsHelper}
        </p>
      </div>

      {/* Card toggles */}
      <div className="space-y-2.5 pt-2 border-t border-[#262A34]">
        <label className="flex items-center gap-2.5 text-sm text-[#D1D5DB]">
          <input
            type="checkbox"
            checked={config.stats.showStatsCard}
            onChange={(e) =>
              onChange({
                ...config,
                stats: { ...config.stats, showStatsCard: e.target.checked },
              })
            }
            className="w-4 h-4 accent-[#EA580C]"
          />
          {t.labels.showStatsCard}
        </label>

        <label className="flex items-center gap-2.5 text-sm text-[#D1D5DB]">
          <input
            type="checkbox"
            checked={config.stats.showTopLangs}
            onChange={(e) =>
              onChange({
                ...config,
                stats: { ...config.stats, showTopLangs: e.target.checked },
              })
            }
            className="w-4 h-4 accent-[#EA580C]"
          />
          {t.labels.showTopLangs}
        </label>

        <label className="flex items-center gap-2.5 text-sm text-[#D1D5DB]">
          <input
            type="checkbox"
            checked={config.stats.showStreak}
            onChange={(e) =>
              onChange({
                ...config,
                stats: { ...config.stats, showStreak: e.target.checked },
              })
            }
            className="w-4 h-4 accent-[#EA580C]"
          />
          {t.labels.showStreak}
        </label>
      </div>

      {/* Card Height */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs">
          <label htmlFor="stats-height" className="font-semibold text-[#D1D5DB]">
            {t.labels.cardHeight}
          </label>
          <span className="font-mono text-[#FB923C]">{config.stats.cardHeight}px</span>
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
          className="w-full accent-[#EA580C]"
        />
      </div>

      {/* Snake Workflow Helper */}
      <div className="space-y-3 p-3 rounded-lg bg-[#161922] border border-[#262A34]">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[#F3F4F6]">
            {t.sectionNames.snake}
          </span>
          <button
            type="button"
            onClick={() => onOpenGuide('snake')}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#FB923C] hover:underline"
          >
            <IconBook size={13} />
            <span>{t.guide.tabSnake}</span>
          </button>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="snake-branch" className="block text-xs text-[#9CA3AF]">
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
            className={`${INPUT_CLS} font-mono text-xs`}
          />
        </div>

        <p className="text-xs text-[#9CA3AF] leading-relaxed">{t.labels.snakeNote}</p>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onCopySnake}
            className="inline-flex items-center justify-center gap-1.5 h-9 rounded-md border border-[#282C37] bg-[#1A1D25] hover:bg-[#232732] text-xs font-medium text-[#F3F4F6]"
          >
            <IconCopy size={13} />
            <span>{t.actions.copySnake}</span>
          </button>
          <button
            type="button"
            onClick={onDownloadSnake}
            className="inline-flex items-center justify-center gap-1.5 h-9 rounded-md bg-[#D94E07] hover:bg-[#EA580C] text-xs font-semibold text-white"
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

export function SocialsPanel({ config, lang, onChange }: SocialsPanelProps) {
  const t = getCopy(lang);

  const fields: Array<{
    key: keyof ProfileConfig['socials'];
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
        <label htmlFor="socials-heading" className="block text-xs font-semibold text-[#D1D5DB]">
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
          className={INPUT_CLS}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {fields.map((field) => (
          <div key={field.key} className="space-y-1.5">
            <label
              htmlFor={`social-${field.key}`}
              className="block text-xs font-medium text-[#D1D5DB]"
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
              className={`${INPUT_CLS} font-mono text-xs`}
            />
          </div>
        ))}
      </div>

      {/* Closing Quote */}
      <div className="space-y-3 pt-4 border-t border-[#262A34]">
        <div className="space-y-1.5">
          <label htmlFor="quote-text" className="block text-xs font-semibold text-[#D1D5DB]">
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
            className={INPUT_CLS}
          />
        </div>

        <div className="space-y-1.5">
          <span className="block text-xs font-semibold text-[#D1D5DB]">{t.labels.quoteStyle}</span>
          <div className="grid grid-cols-2 gap-2">
            {(['codeblock', 'italic'] as const).map((style) => (
              <button
                key={style}
                type="button"
                onClick={() =>
                  onChange({ ...config, quote: { ...config.quote, style } })
                }
                className={`h-9 rounded-md border text-xs font-semibold transition-colors ${
                  config.quote.style === style
                    ? 'bg-[#1F232D] border-[#EA580C] text-[#F3F4F6]'
                    : 'bg-[#1A1D25] border-[#262A34] text-[#9CA3AF] hover:text-[#F3F4F6]'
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
