import { useEffect, useRef, useState } from 'react';
import { TEMPLATE_CATALOG } from '../data/presets.ts';
import { getCopy } from '../i18n/translations.ts';
import type { Lang, TemplateCategory, TemplateId } from '../types/profile.ts';
import { IconClose } from './Icons.tsx';

interface TemplateGalleryModalProps {
  open: boolean;
  currentTemplateId: TemplateId;
  accentHex: string;
  lang: Lang;
  onSelect: (templateId: TemplateId) => void;
  onClose: () => void;
}

const CATEGORIES: Array<'all' | TemplateCategory> = [
  'all',
  'hero',
  'minimal',
  'career',
  'developer',
  'showcase',
];

export function TemplateWireframe({ id, accentHex }: { id: TemplateId; accentHex: string }) {
  const accent = `#${accentHex || 'f97316'}`;

  if (id === 'bento-creator') {
    return (
      <svg viewBox="0 0 120 74" className="w-full h-20 rounded-md border border-[var(--s-border)] bg-[var(--s-panel)]" aria-hidden="true">
        <rect x="6" y="6" width="60" height="62" rx="5" fill="currentColor" opacity="0.1" />
        <rect x="6" y="6" width="60" height="22" rx="5" fill={accent} opacity="0.65" />
        <rect x="12" y="20" width="12" height="12" rx="3.5" fill="var(--s-panel)" stroke={accent} strokeWidth="1.5" />
        <rect x="12" y="39" width="38" height="4" rx="1.5" fill="currentColor" opacity="0.32" />
        <rect x="12" y="47" width="46" height="3" rx="1" fill="currentColor" opacity="0.18" />
        <rect x="12" y="55" width="24" height="7" rx="3.5" fill={accent} opacity="0.8" />
        <rect x="72" y="6" width="19" height="18" rx="4" fill="currentColor" opacity="0.14" />
        <rect x="95" y="6" width="19" height="18" rx="4" fill="currentColor" opacity="0.14" />
        <rect x="72" y="28" width="42" height="19" rx="4" fill="currentColor" opacity="0.12" />
        <rect x="72" y="51" width="42" height="17" rx="4" fill={accent} opacity="0.22" />
      </svg>
    );
  }

  if (id === 'terminal-hacker') {
    return (
      <svg viewBox="0 0 120 74" className="w-full h-20 rounded-md border border-[var(--s-border)] bg-[#0f131a]" aria-hidden="true">
        <rect x="6" y="6" width="108" height="10" rx="2" fill="#1e2433" />
        <circle cx="13" cy="11" r="2" fill="#ef4444" />
        <circle cx="20" cy="11" r="2" fill="#f59e0b" />
        <circle cx="27" cy="11" r="2" fill="#10b981" />
        <rect x="12" y="24" width="32" height="3" rx="1" fill={accent} />
        <rect x="16" y="32" width="48" height="3" rx="1" fill="#7dd3fc" opacity="0.7" />
        <rect x="16" y="40" width="40" height="3" rx="1" fill="#86efac" opacity="0.7" />
        <rect x="16" y="48" width="52" height="3" rx="1" fill={accent} opacity="0.65" />
        <rect x="78" y="22" width="34" height="44" rx="4" fill="#1b2230" />
        <rect x="88" y="28" width="14" height="14" rx="4" fill={accent} opacity="0.85" />
        <rect x="84" y="48" width="22" height="3" rx="1" fill="#e5e7eb" opacity="0.45" />
        <rect x="86" y="55" width="18" height="6" rx="3" fill={accent} opacity="0.75" />
      </svg>
    );
  }

  if (id === 'aesthetic-visual') {
    return (
      <svg viewBox="0 0 120 74" className="w-full h-20 rounded-md border border-[var(--s-border)] bg-[var(--s-panel)]" aria-hidden="true">
        <rect x="4" y="4" width="112" height="66" rx="6" fill={accent} opacity="0.28" />
        <rect x="12" y="12" width="96" height="50" rx="6" fill="var(--s-panel)" opacity="0.78" stroke={accent} strokeWidth="0.9" strokeOpacity="0.4" />
        <rect x="20" y="20" width="16" height="16" rx="4.5" fill={accent} opacity="0.88" />
        <rect x="42" y="23" width="44" height="4.5" rx="1.5" fill="currentColor" opacity="0.34" />
        <rect x="42" y="31" width="32" height="3" rx="1" fill="currentColor" opacity="0.2" />
        <rect x="20" y="44" width="22" height="7" rx="2" fill="currentColor" opacity="0.16" />
        <rect x="46" y="44" width="22" height="7" rx="2" fill="currentColor" opacity="0.16" />
        <rect x="80" y="44" width="20" height="9" rx="4.5" fill={accent} opacity="0.8" />
      </svg>
    );
  }

  if (id === 'job-seeker-cv') {
    return (
      <svg viewBox="0 0 120 74" className="w-full h-20 rounded-md border border-[var(--s-border)] bg-[var(--s-panel)]" aria-hidden="true">
        <rect x="6" y="6" width="56" height="24" rx="3" fill="currentColor" opacity="0.08" />
        <rect x="62" y="6" width="52" height="24" rx="3" fill={accent} opacity="0.45" />
        <circle cx="17" cy="18" r="5" fill={accent} />
        <rect x="27" y="14" width="28" height="3.5" rx="1" fill="currentColor" opacity="0.3" />
        <rect x="27" y="20" width="20" height="2.5" rx="1" fill="currentColor" opacity="0.18" />
        <rect x="6" y="34" width="108" height="9" rx="2" fill={accent} opacity="0.18" stroke={accent} strokeWidth="0.8" strokeOpacity="0.5" />
        <rect x="6" y="47" width="108" height="5" rx="1.2" fill="currentColor" opacity="0.16" />
        <rect x="6" y="55" width="108" height="5" rx="1.2" fill="currentColor" opacity="0.12" />
        <rect x="6" y="63" width="84" height="5" rx="1.2" fill="currentColor" opacity="0.12" />
      </svg>
    );
  }

  if (id === 'oss-maintainer') {
    return (
      <svg viewBox="0 0 120 74" className="w-full h-20 rounded-md border border-[var(--s-border)] bg-[var(--s-panel)]" aria-hidden="true">
        <rect x="6" y="6" width="108" height="13" rx="2.5" fill={accent} opacity="0.72" />
        <rect x="6" y="24" width="24" height="5" rx="1.5" fill="currentColor" opacity="0.22" />
        <rect x="34" y="24" width="24" height="5" rx="1.5" fill="currentColor" opacity="0.22" />
        <rect x="62" y="24" width="24" height="5" rx="1.5" fill={accent} opacity="0.5" />
        <rect x="6" y="34" width="52" height="16" rx="3" fill="currentColor" opacity="0.14" />
        <rect x="62" y="34" width="52" height="16" rx="3" fill="currentColor" opacity="0.14" />
        <rect x="6" y="54" width="108" height="7" rx="2" fill="currentColor" opacity="0.1" />
        <rect x="6" y="64" width="44" height="4.5" rx="1.5" fill={accent} opacity="0.45" />
      </svg>
    );
  }

  if (id === 'editorial-hero') {
    return (
      <svg viewBox="0 0 120 74" className="w-full h-20 rounded-md border border-[var(--s-border)] bg-[var(--s-panel)]" aria-hidden="true">
        <rect x="6" y="6" width="108" height="24" rx="4" fill="#3f6b53" opacity="0.65" />
        <circle cx="20" cy="24" r="6" fill={accent} />
        <rect x="8" y="36" width="48" height="12" rx="2" fill="currentColor" opacity="0.18" />
        <rect x="64" y="36" width="48" height="12" rx="2" fill="currentColor" opacity="0.18" />
        <rect x="8" y="53" width="104" height="14" rx="2" fill="currentColor" opacity="0.12" />
      </svg>
    );
  }

  if (id === 'clean-minimal') {
    return (
      <svg viewBox="0 0 120 74" className="w-full h-20 rounded-md border border-[var(--s-border)] bg-[var(--s-panel)]" aria-hidden="true">
        <path d="M6,6 H114 V22 Q60,30 6,22 Z" fill={accent} opacity="0.72" />
        <rect x="22" y="32" width="76" height="4" rx="1.5" fill="currentColor" opacity="0.24" />
        <rect x="28" y="41" width="64" height="8" rx="2" fill="currentColor" opacity="0.16" />
        <rect x="12" y="54" width="44" height="14" rx="2" fill="currentColor" opacity="0.14" />
        <rect x="64" y="54" width="44" height="14" rx="2" fill="currentColor" opacity="0.14" />
      </svg>
    );
  }

  if (id === 'structured-detailed') {
    return (
      <svg viewBox="0 0 120 74" className="w-full h-20 rounded-md border border-[var(--s-border)] bg-[var(--s-panel)]" aria-hidden="true">
        <rect x="6" y="6" width="108" height="16" rx="5" fill={accent} opacity="0.72" />
        <rect x="16" y="27" width="88" height="5" rx="1.5" fill="currentColor" opacity="0.2" />
        <rect x="8" y="38" width="32" height="16" rx="2" fill="currentColor" opacity="0.16" />
        <rect x="44" y="38" width="32" height="16" rx="2" fill="currentColor" opacity="0.16" />
        <rect x="80" y="38" width="32" height="16" rx="2" fill="currentColor" opacity="0.16" />
        <rect x="20" y="59" width="80" height="9" rx="2" fill="currentColor" opacity="0.12" />
      </svg>
    );
  }

  if (id === 'showcase-builder') {
    return (
      <svg viewBox="0 0 120 74" className="w-full h-20 rounded-md border border-[var(--s-border)] bg-[var(--s-panel)]" aria-hidden="true">
        <path d="M6,6 H114 V18 L6,25 Z" fill={accent} opacity="0.75" />
        <rect x="8" y="30" width="49" height="16" rx="2.5" fill="currentColor" opacity="0.22" />
        <rect x="63" y="30" width="49" height="16" rx="2.5" fill="currentColor" opacity="0.22" />
        <polyline points="10,64 32,56 52,60 78,49 110,54" fill="none" stroke={accent} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  // modern-hybrid
  return (
    <svg viewBox="0 0 120 74" className="w-full h-20 rounded-md border border-[var(--s-border)] bg-[var(--s-panel)]" aria-hidden="true">
      <path d="M6,6 H114 V20 C88,26 64,14 38,22 C24,25 14,22 6,20 Z" fill={accent} opacity="0.8" />
      <rect x="20" y="30" width="80" height="5" rx="1.5" fill="currentColor" opacity="0.22" />
      <rect x="12" y="40" width="96" height="10" rx="2" fill="currentColor" opacity="0.16" />
      <rect x="12" y="54" width="44" height="14" rx="2" fill="currentColor" opacity="0.14" />
      <rect x="64" y="54" width="44" height="14" rx="2" fill="currentColor" opacity="0.14" />
    </svg>
  );
}

export function TemplateGalleryModal({
  open,
  currentTemplateId,
  accentHex,
  lang,
  onSelect,
  onClose,
}: TemplateGalleryModalProps) {
  const t = getCopy(lang);
  const [category, setCategory] = useState<'all' | TemplateCategory>('all');
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    prevFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      prevFocusRef.current?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  const filtered =
    category === 'all'
      ? TEMPLATE_CATALOG
      : TEMPLATE_CATALOG.filter((item) => item.category === category);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/65"
      role="dialog"
      aria-modal="true"
      aria-labelledby="template-gallery-title"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        className="w-full max-w-4xl max-h-[88dvh] flex flex-col rounded-xl bg-[var(--s-panel)] border border-[var(--s-border)] overflow-hidden shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-[var(--s-border)]">
          <div>
            <h2 id="template-gallery-title" className="text-sm sm:text-base font-bold text-[var(--s-ink)]">
              {t.labels.galleryTitle}
            </h2>
            <p className="text-xs text-[var(--s-muted)] mt-0.5">{t.labels.gallerySubtitle}</p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={t.actions.close}
            className="w-9 h-9 shrink-0 rounded-md border border-[var(--s-border)] bg-[var(--s-control)] hover:bg-[var(--s-control-hover)] inline-flex items-center justify-center text-[var(--s-ink)]"
          >
            <IconClose size={16} />
          </button>
        </div>

        {/* Category Filter Tabs */}
        <div
          className="flex items-center gap-1.5 px-5 py-3 border-b border-[var(--s-border)] overflow-x-auto shrink-0"
          role="tablist"
          aria-label={t.labels.galleryTitle}
        >
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 min-h-[36px] rounded-md border text-xs font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-[var(--s-accent)] border-[var(--s-accent)] text-white'
                    : 'bg-[var(--s-control)] border-[var(--s-border)] text-[var(--s-muted)] hover:text-[var(--s-ink)]'
                }`}
              >
                {t.templateCategories[cat]}
              </button>
            );
          })}
        </div>

        {/* Template Grid */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {filtered.length === 0 ? (
            <p className="py-12 text-center text-sm text-[var(--s-muted)]">
              {t.labels.quickFilterEmpty}
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filtered.map((item) => {
                const active = item.id === currentTemplateId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelect(item.id);
                      onClose();
                    }}
                    className={`text-left p-3 rounded-lg border flex flex-col gap-2.5 transition-colors ${
                      active
                        ? 'bg-[var(--s-accent-soft)] border-[var(--s-accent-border)]'
                        : 'bg-[var(--s-surface)] border-[var(--s-border)] hover:border-[var(--s-border-strong)]'
                    }`}
                  >
                    <TemplateWireframe id={item.id} accentHex={accentHex} />

                    <div className="space-y-1 flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[var(--s-ink)] truncate">
                          {t.templates[item.id].name}
                        </span>
                        <div className="flex items-center gap-1 shrink-0">
                          {item.isNew && (
                            <span className="px-1.5 py-0.5 rounded bg-[var(--s-control)] border border-[var(--s-border-strong)] text-[11px] font-medium text-[var(--s-accent-text)]">
                              {t.labels.newTag}
                            </span>
                          )}
                          {active && (
                            <span className="text-[11px] font-mono text-[var(--s-accent-text)]">
                              {t.labels.activeTag}
                            </span>
                          )}
                        </div>
                      </div>
                      <p className="text-xs text-[var(--s-muted)] leading-snug">
                        {t.templates[item.id].desc}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1 pt-1">
                      {item.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-1.5 py-0.5 rounded bg-[var(--s-control)] border border-[var(--s-border)] text-[11px] font-mono text-[var(--s-muted)]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
