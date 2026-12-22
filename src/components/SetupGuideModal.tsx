import { useEffect } from 'react';
import { getCopy } from '../i18n/translations';
import type { Lang } from '../types/profile';
import { IconClose, IconCopy, IconDownload } from './Icons';

interface SetupGuideModalProps {
  open: boolean;
  tab: 'stats' | 'snake';
  onChangeTab: (tab: 'stats' | 'snake') => void;
  onClose: () => void;
  lang: Lang;
  snakeYaml: string;
  onCopySnake: () => void;
  onDownloadSnake: () => void;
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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
      role="dialog"
      aria-modal="true"
      aria-labelledby="setup-guide-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[85dvh] flex flex-col rounded-xl bg-[#13151B] border border-[#282C37] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#262A34]">
          <h2 id="setup-guide-title" className="text-sm sm:text-base font-bold text-[#F3F4F6]">
            {t.guide.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.actions.close}
            className="w-9 h-9 rounded-md border border-[#262A34] bg-[#1A1D25] hover:bg-[#232732] inline-flex items-center justify-center text-[#D1D5DB]"
          >
            <IconClose size={16} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-[#262A34] px-5 gap-4">
          {(['stats', 'snake'] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => onChangeTab(key)}
              className={`py-2.5 text-xs font-semibold border-b-2 transition-colors ${
                tab === key
                  ? 'border-[#EA580C] text-[#F3F4F6]'
                  : 'border-transparent text-[#9CA3AF] hover:text-[#E5E7EB]'
              }`}
            >
              {key === 'stats' ? t.guide.tabStats : t.guide.tabSnake}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4 text-sm text-[#D1D5DB]">
          {tab === 'stats' ? (
            <>
              <p className="text-xs sm:text-sm text-[#9CA3AF] leading-relaxed">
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
                  className="inline-flex items-center h-9 px-3.5 rounded-md bg-[#D94E07] hover:bg-[#EA580C] text-xs font-semibold text-white"
                >
                  Open github-readme-stats repo
                </a>
              </div>
            </>
          ) : (
            <>
              <p className="text-xs sm:text-sm text-[#9CA3AF] leading-relaxed">
                {t.guide.snakeIntro}
              </p>
              <ol className="space-y-2 list-decimal pl-5 text-xs sm:text-sm leading-relaxed">
                {t.guide.snakeSteps.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>

              <div className="rounded-lg border border-[#262A34] bg-[#0C0D10] overflow-hidden">
                <div className="flex items-center justify-between px-3 py-2 border-b border-[#262A34]">
                  <span className="text-xs font-mono text-[#9CA3AF]">
                    .github/workflows/snake.yml
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={onCopySnake}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#262A34] bg-[#1A1D25] hover:bg-[#232732] text-xs font-medium text-[#E5E7EB]"
                    >
                      <IconCopy size={13} />
                      <span>{t.actions.copySnake}</span>
                    </button>
                    <button
                      type="button"
                      onClick={onDownloadSnake}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#D94E07] hover:bg-[#EA580C] text-xs font-semibold text-white"
                    >
                      <IconDownload size={13} />
                      <span>{t.actions.downloadSnake}</span>
                    </button>
                  </div>
                </div>
                <pre className="p-3 text-xs font-mono text-[#E5E7EB] overflow-x-auto leading-relaxed">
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
