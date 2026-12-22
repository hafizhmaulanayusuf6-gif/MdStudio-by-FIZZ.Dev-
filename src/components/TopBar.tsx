import { useRef } from 'react';
import { getCopy } from '../i18n/translations';
import type { Lang } from '../types/profile';
import {
  IconBook,
  IconCheck,
  IconCopy,
  IconDownload,
  IconLink,
  IconReset,
  IconUpload,
} from './Icons';

interface TopBarProps {
  lang: Lang;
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
    <header className="sticky top-0 z-30 h-14 bg-[#13151B] border-b border-[#262A34] px-3 sm:px-4 flex items-center justify-between gap-2">
      {/* Brand Mark */}
      <div className="flex items-center gap-2.5 min-w-0">
        <div
          className="w-8 h-8 rounded-md bg-[#D94E07] text-white font-mono font-bold text-sm flex items-center justify-center shrink-0 select-none"
          aria-hidden="true"
        >
          M
        </div>
        <div className="leading-tight truncate">
          <div className="flex items-baseline gap-1.5">
            <h1 className="text-sm sm:text-base font-bold tracking-tight text-[#F3F4F6]">
              MdStudio
            </h1>
            <span className="text-xs font-mono text-[#FB923C] hidden sm:inline">
              {t.brandSub}
            </span>
          </div>
        </div>
      </div>

      {/* Mobile Edit / Preview Switcher */}
      <div
        className="flex lg:hidden items-center bg-[#0C0D10] p-0.5 rounded-md border border-[#262A34]"
        role="tablist"
        aria-label="Workspace view"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mobileView === 'editor'}
          onClick={() => onChangeMobileView('editor')}
          className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors ${
            mobileView === 'editor'
              ? 'bg-[#1F232D] text-[#F3F4F6]'
              : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
          }`}
        >
          {t.actions.editTab}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobileView === 'preview'}
          onClick={() => onChangeMobileView('preview')}
          className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors ${
            mobileView === 'preview'
              ? 'bg-[#1F232D] text-[#F3F4F6]'
              : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
          }`}
        >
          {t.actions.previewTab}
        </button>
      </div>

      {/* Action Controls */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onOpenGuide}
          className="hidden md:inline-flex items-center gap-1.5 h-9 px-2.5 rounded-md border border-[#262A34] bg-[#1A1D25] hover:bg-[#232732] text-xs font-medium text-[#E5E7EB] transition-colors"
        >
          <IconBook size={14} className="text-[#FB923C]" />
          <span>{t.actions.setupGuide}</span>
        </button>

        <button
          type="button"
          onClick={onShareLink}
          title={t.actions.shareLink}
          aria-label={t.actions.shareLink}
          className="hidden sm:inline-flex items-center gap-1.5 h-9 px-2.5 rounded-md border border-[#262A34] bg-[#1A1D25] hover:bg-[#232732] text-xs font-medium text-[#E5E7EB] transition-colors"
        >
          {copiedLink ? <IconCheck size={14} className="text-emerald-400" /> : <IconLink size={14} />}
          <span className="hidden xl:inline">
            {copiedLink ? t.actions.linkCopied : t.actions.shareLink}
          </span>
        </button>

        <button
          type="button"
          onClick={onExportJson}
          title={t.actions.exportJson}
          aria-label={t.actions.exportJson}
          className="hidden md:inline-flex items-center justify-center h-9 w-9 rounded-md border border-[#262A34] bg-[#1A1D25] hover:bg-[#232732] text-[#D1D5DB] transition-colors"
        >
          <IconDownload size={15} />
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          title={t.actions.importJson}
          aria-label={t.actions.importJson}
          className="hidden md:inline-flex items-center justify-center h-9 w-9 rounded-md border border-[#262A34] bg-[#1A1D25] hover:bg-[#232732] text-[#D1D5DB] transition-colors"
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
          className="hidden sm:inline-flex items-center justify-center h-9 w-9 rounded-md border border-[#262A34] bg-[#1A1D25] hover:bg-[#232732] text-[#D1D5DB] transition-colors"
        >
          <IconReset size={15} />
        </button>

        <button
          type="button"
          onClick={onToggleLang}
          aria-label="Switch interface language"
          className="inline-flex items-center justify-center h-9 px-2.5 rounded-md border border-[#262A34] bg-[#1A1D25] hover:bg-[#232732] text-xs font-mono font-semibold text-[#E5E7EB] transition-colors"
        >
          {lang.toUpperCase()}
        </button>

        <button
          type="button"
          onClick={onDownloadMd}
          title={t.actions.downloadMd}
          aria-label={t.actions.downloadMd}
          className="hidden sm:inline-flex items-center gap-1.5 h-9 px-2.5 rounded-md border border-[#262A34] bg-[#1A1D25] hover:bg-[#232732] text-xs font-medium text-[#F3F4F6] transition-colors"
        >
          <IconDownload size={14} />
          <span className="hidden lg:inline">{t.actions.downloadMd}</span>
        </button>

        <button
          type="button"
          onClick={onCopyMd}
          className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md bg-[#D94E07] hover:bg-[#EA580C] active:translate-y-px text-xs font-semibold text-white whitespace-nowrap transition-all"
        >
          {copiedMd ? <IconCheck size={14} /> : <IconCopy size={14} />}
          <span className="sm:hidden">{copiedMd ? t.actions.copied : 'Copy'}</span>
          <span className="hidden sm:inline">{copiedMd ? t.actions.copied : t.actions.copyMd}</span>
        </button>
      </div>
    </header>
  );
}
