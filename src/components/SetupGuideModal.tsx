import { useEffect } from 'react';
import { getCopy } from '../i18n/translations.ts';
import type { Lang } from '../types/profile.ts';
import { IconClose, IconCopy, IconDownload } from './Icons.tsx';

export type GuideTab = 'hero' | 'stats' | 'snake';

interface SetupGuideModalProps {
  open: boolean;
  tab: GuideTab;
  onChangeTab: (tab: GuideTab) => void;
  onClose: () => void;
  lang: Lang;
  snakeYaml: string;
  onCopySnake: () => void;
  onDownloadSnake: () => void;
  onDownloadHeroPng: () => void;
  onDownloadHeroSvg: () => void;
}

export function SetupGuideModal({
  open,
  tab,
  onChangeTab,
  onClose,
  lang,
  snakeYaml,
  onCopySnake,
  onDownloadSnake,
  onDownloadHeroPng,
  onDownloadHeroSvg,
}: SetupGuideModalProps) {
  const t = getCopy(lang);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const tabs: Array<{ key: GuideTab; label: string }> = [
    { key: 'hero', label: t.guide.tabHero },
    { key: 'stats', label: t.guide.tabStats },
    { key: 'snake', label: t.guide.tabSnake },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65"
      role="dialog"
      aria-modal="true"
      aria-labelledby="setup-guide-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[85dvh] flex flex-col rounded-xl bg-[var(--s-panel)] border border-[var(--s-border)] overflow-hidden shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--s-border)]">
          <h2 id="setup-guide-title" className="text-sm sm:text-base font-bold text-[var(--s-ink)]">
            {t.guide.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.actions.close}
            className="w-9 h-9 rounded-md border border-[var(--s-border)] bg-[var(--s-control)] hover:bg-[var(--s-control-hover)] inline-flex items-center justify-center text-[var(--s-ink)]"
          >
            <IconClose size={16} />
          </button>
        </div>

        <div className="flex border-b border-[var(--s-border)] px-5 gap-4 overflow-x-auto">
          {tabs.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => onChangeTab(item.key)}
              className={`py-2.5 text-xs font-semibold whitespace-nowrap border-b-2 transition-colors ${
                tab === item.key
                  ? 'border-[var(--s-accent-border)] text-[var(--s-ink)]'
                  : 'border-transparent text-[var(--s-muted)] hover:text-[var(--s-ink)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="p-5 overflow-y-auto space-y-4 text-sm text-[var(--s-ink)]">
          {tab === 'hero' && (
            <>
              <p className="text-xs sm:text-sm text-[var(--s-muted)] leading-relaxed">
                {t.guide.heroIntro}
              </p>
              <ol className="space-y-2.5 list-decimal pl-5 text-xs sm:text-sm leading-relaxed">
                {t.guide.heroSteps.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  onClick={onDownloadHeroPng}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-md bg-[var(--s-accent)] hover:bg-[var(--s-accent-hover)] text-xs font-semibold text-white"
                >
                  <IconDownload size={14} />
                  <span>{t.actions.downloadHeroPng}</span>
                </button>
                <button
                  type="button"
                  onClick={onDownloadHeroSvg}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-md border border-[var(--s-border)] bg-[var(--s-control)] hover:bg-[var(--s-control-hover)] text-xs font-semibold text-[var(--s-ink)]"
                >
                  <IconDownload size={14} />
                  <span>{t.actions.downloadHeroSvg}</span>
                </button>
              </div>
            </>
          )}

          {tab === 'stats' && (
            <>
              <p className="text-xs sm:text-sm text-[var(--s-muted)] leading-relaxed">
                {t.guide.statsIntro}
              </p>
              <ol className="space-y-2.5 list-decimal pl-5 text-xs sm:text-sm leading-relaxed">
                {t.guide.statsSteps.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
              <div className="pt-2">
                <a
                  href="https://github.com/anuraghazra/github-readme-stats"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center h-9 px-3.5 rounded-md bg-[var(--s-accent)] hover:bg-[var(--s-accent-hover)] text-xs font-semibold text-white"
                >
                  Open github-readme-stats repo
                </a>
              </div>
            </>
          )}

          {tab === 'snake' && (
            <>
              <p className="text-xs sm:text-sm text-[var(--s-muted)] leading-relaxed">
                {t.guide.snakeIntro}
              </p>
              <ol className="space-y-2 list-decimal pl-5 text-xs sm:text-sm leading-relaxed">
                {t.guide.snakeSteps.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>

              <div className="rounded-lg border border-[var(--s-border)] bg-[var(--s-surface)] overflow-hidden">
                <div className="flex items-center justify-between px-3 py-2 border-b border-[var(--s-border)]">
                  <span className="text-xs font-mono text-[var(--s-muted)]">
                    .github/workflows/snake.yml
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={onCopySnake}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[var(--s-border)] bg-[var(--s-panel)] hover:bg-[var(--s-control-hover)] text-xs font-medium text-[var(--s-ink)]"
                    >
                      <IconCopy size={13} />
                      <span>{t.actions.copySnake}</span>
                    </button>
                    <button
                      type="button"
                      onClick={onDownloadSnake}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[var(--s-accent)] hover:bg-[var(--s-accent-hover)] text-xs font-semibold text-white"
                    >
                      <IconDownload size={13} />
                      <span>{t.actions.downloadSnake}</span>
                    </button>
                  </div>
                </div>
                <pre className="p-3 text-xs font-mono text-[var(--s-ink)] overflow-x-auto leading-relaxed">
                  <code>{snakeYaml}</code>
                </pre>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
