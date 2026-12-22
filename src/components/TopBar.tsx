import { useRef } from 'react';
import { getCopy } from '../i18n/translations.ts';
import type { Lang, StudioTheme } from '../types/profile.ts';
import {
  IconBook,
  IconCheck,
  IconCopy,
  IconDownload,
  IconLink,
  IconMoon,
  IconReset,
  IconSun,
  IconUpload,
} from './Icons.tsx';

interface TopBarProps {
  lang: Lang;
  studioTheme: StudioTheme;
  onToggleStudioTheme: () => void;
  onToggleLang: () => void;
  mobileView: 'editor' | 'preview';
  onChangeMobileView: (view: 'editor' | 'preview') => void;
  copiedMd: boolean;
  copiedLink: boolean;
  onCopyMd: () => void;
  onDownloadMd: () => void;
  onShareLink: () => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
  onReset: () => void;
  onOpenGuide: () => void;
}

export function TopBar({
  lang,
  studioTheme,
  onToggleStudioTheme,
  onToggleLang,
  mobileView,
  onChangeMobileView,
  copiedMd,
  copiedLink,
  onCopyMd,
  onDownloadMd,
  onShareLink,
  onExportJson,
  onImportJson,
  onReset,
  onOpenGuide,
}: TopBarProps) {
  const t = getCopy(lang);
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <header className="sticky top-0 z-30 h-[52px] shrink-0 bg-[var(--s-panel)] border-b border-[var(--s-border)] px-3 sm:px-4 flex items-center justify-between gap-2">
      {/* Brand */}
      <div className="flex items-center gap-2.5 min-w-0">
        <div
          className="w-7 h-7 rounded-md bg-[var(--s-accent)] text-white font-mono font-bold text-xs flex items-center justify-center shrink-0 select-none"
          aria-hidden="true"
        >
          M
        </div>
        <div className="flex items-baseline gap-1.5 truncate">
          <h1 className="text-sm sm:text-base font-bold tracking-tight text-[var(--s-ink)]">
            MdStudio
          </h1>
          <span className="text-xs font-mono text-[var(--s-accent-text)] hidden sm:inline">
            {t.brandSub}
          </span>
        </div>
      </div>

      {/* Mobile Edit / Preview Switcher */}
      <div
        className="flex lg:hidden items-center bg-[var(--s-control)] p-0.5 rounded-md border border-[var(--s-border)]"
        role="tablist"
        aria-label="Workspace view"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mobileView === 'editor'}
          onClick={() => onChangeMobileView('editor')}
          className={`px-3 py-1 text-xs font-semibold rounded transition-colors ${
            mobileView === 'editor'
              ? 'bg-[var(--s-panel)] text-[var(--s-ink)] shadow-xs'
              : 'text-[var(--s-muted)] hover:text-[var(--s-ink)]'
          }`}
        >
          {t.actions.editTab}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobileView === 'preview'}
          onClick={() => onChangeMobileView('preview')}
          className={`px-3 py-1 text-xs font-semibold rounded transition-colors ${
            mobileView === 'preview'
              ? 'bg-[var(--s-panel)] text-[var(--s-ink)] shadow-xs'
              : 'text-[var(--s-muted)] hover:text-[var(--s-ink)]'
          }`}
        >
          {t.actions.previewTab}
        </button>
      </div>

      {/* Right Toolbar */}
      <div className="flex items-center gap-1.5">
        {/* Studio Theme Toggle */}
        <button
          type="button"
          onClick={onToggleStudioTheme}
          title={studioTheme === 'dark' ? 'Switch to Warm Light Studio' : 'Switch to Crisp Dark Studio'}
          aria-label="Toggle studio theme"
          className="inline-flex items-center gap-1.5 h-8 sm:h-9 px-2.5 rounded-md border border-[var(--s-border)] bg-[var(--s-control)] hover:bg-[var(--s-control-hover)] text-xs font-medium text-[var(--s-ink)] transition-colors"
        >
          {studioTheme === 'dark' ? <IconSun size={14} /> : <IconMoon size={14} />}
          <span className="hidden md:inline">
            {studioTheme === 'dark' ? t.actions.lightStudio : t.actions.darkStudio}
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenGuide}
          className="hidden md:inline-flex items-center gap-1.5 h-9 px-2.5 rounded-md border border-[var(--s-border)] bg-[var(--s-control)] hover:bg-[var(--s-control-hover)] text-xs font-medium text-[var(--s-ink)] transition-colors"
        >
          <IconBook size={14} className="text-[var(--s-accent-text)]" />
          <span>{t.actions.setupGuide}</span>
        </button>

        <button
          type="button"
          onClick={onShareLink}
          title={t.actions.shareLink}
          aria-label={t.actions.shareLink}
          className="hidden sm:inline-flex items-center gap-1.5 h-9 px-2.5 rounded-md border border-[var(--s-border)] bg-[var(--s-control)] hover:bg-[var(--s-control-hover)] text-xs font-medium text-[var(--s-ink)] transition-colors"
        >
          {copiedLink ? (
            <IconCheck size={14} className="text-emerald-500" />
          ) : (
            <IconLink size={14} />
          )}
          <span className="hidden xl:inline">
            {copiedLink ? t.actions.linkCopied : t.actions.shareLink}
          </span>
        </button>

        <button
          type="button"
          onClick={onExportJson}
          title={t.actions.exportJson}
          aria-label={t.actions.exportJson}
          className="hidden lg:inline-flex items-center justify-center h-9 w-9 rounded-md border border-[var(--s-border)] bg-[var(--s-control)] hover:bg-[var(--s-control-hover)] text-[var(--s-ink)] transition-colors"
        >
          <IconDownload size={15} />
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          title={t.actions.importJson}
          aria-label={t.actions.importJson}
          className="hidden lg:inline-flex items-center justify-center h-9 w-9 rounded-md border border-[var(--s-border)] bg-[var(--s-control)] hover:bg-[var(--s-control-hover)] text-[var(--s-ink)] transition-colors"
        >
          <IconUpload size={15} />
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onImportJson(file);
            e.target.value = '';
          }}
        />

        <button
          type="button"
          onClick={onReset}
          title={t.actions.reset}
          aria-label={t.actions.reset}
          className="hidden sm:inline-flex items-center justify-center h-9 w-9 rounded-md border border-[var(--s-border)] bg-[var(--s-control)] hover:bg-[var(--s-control-hover)] text-[var(--s-ink)] transition-colors"
        >
          <IconReset size={15} />
        </button>

        <button
          type="button"
          onClick={onToggleLang}
          aria-label="Switch interface language"
          className="inline-flex items-center justify-center h-8 sm:h-9 px-2.5 rounded-md border border-[var(--s-border)] bg-[var(--s-control)] hover:bg-[var(--s-control-hover)] text-xs font-mono font-semibold text-[var(--s-ink)] transition-colors"
        >
          {lang.toUpperCase()}
        </button>

        <button
          type="button"
          onClick={onDownloadMd}
          title={t.actions.downloadMd}
          aria-label={t.actions.downloadMd}
          className="hidden sm:inline-flex items-center gap-1.5 h-9 px-2.5 rounded-md border border-[var(--s-border)] bg-[var(--s-control)] hover:bg-[var(--s-control-hover)] text-xs font-medium text-[var(--s-ink)] transition-colors"
        >
          <IconDownload size={14} />
          <span className="hidden xl:inline">{t.actions.downloadMd}</span>
        </button>

        <button
          type="button"
          onClick={onCopyMd}
          className="inline-flex items-center gap-1.5 h-8 sm:h-9 px-3 rounded-md bg-[var(--s-accent)] hover:bg-[var(--s-accent-hover)] active:translate-y-px text-xs font-semibold text-white whitespace-nowrap transition-all"
        >
          {copiedMd ? <IconCheck size={14} /> : <IconCopy size={14} />}
          <span className="sm:hidden">{copiedMd ? t.actions.copied : 'Copy'}</span>
          <span className="hidden sm:inline">
            {copiedMd ? t.actions.copied : t.actions.copyMd}
          </span>
        </button>
      </div>
    </header>
  );
}
