import {
  applyTemplatePreset,
  buildThemeFromHex,
  COLOR_PRESETS,
} from '../../data/presets.ts';
import { getCopy } from '../../i18n/translations.ts';
import type { Lang, ProfileConfig, SectionId, TemplateId } from '../../types/profile.ts';
import { IconArrowDown, IconArrowUp } from '../Icons.tsx';

interface LayoutPanelProps {
  config: ProfileConfig;
  lang: Lang;
  onChange: (next: ProfileConfig) => void;
}

function TemplateMiniSchematic({ id, accentHex }: { id: TemplateId; accentHex: string }) {
  const accent = `#${accentHex || 'f97316'}`;

  if (id === 'editorial-hero') {
    return (
      <svg viewBox="0 0 64 46" className="w-16 h-12 shrink-0 rounded border border-[var(--s-border)] bg-[var(--s-panel)]" aria-hidden="true">
        <rect x="3" y="3" width="58" height="16" rx="3" fill="#3f6b53" opacity="0.65" />
        <circle cx="11" cy="14" r="3.5" fill={accent} />
        <rect x="4" y="23" width="26" height="6" rx="1.5" fill="currentColor" opacity="0.22" />
        <rect x="34" y="23" width="26" height="6" rx="1.5" fill="currentColor" opacity="0.22" />
        <rect x="4" y="33" width="56" height="8" rx="1.5" fill="currentColor" opacity="0.14" />
      </svg>
    );
  }

  if (id === 'clean-minimal') {
    return (
      <svg viewBox="0 0 64 46" className="w-16 h-12 shrink-0 rounded border border-[var(--s-border)] bg-[var(--s-panel)]" aria-hidden="true">
        <path d="M3,3 H61 V13 Q32,18 3,13 Z" fill={accent} opacity="0.7" />
        <rect x="10" y="20" width="44" height="3" rx="1" fill="currentColor" opacity="0.24" />
        <rect x="14" y="26" width="36" height="5" rx="1.5" fill="currentColor" opacity="0.18" />
        <rect x="6" y="34" width="24" height="8" rx="1.5" fill="currentColor" opacity="0.15" />
        <rect x="34" y="34" width="24" height="8" rx="1.5" fill="currentColor" opacity="0.15" />
      </svg>
    );
  }

  if (id === 'structured-detailed') {
    return (
      <svg viewBox="0 0 64 46" className="w-16 h-12 shrink-0 rounded border border-[var(--s-border)] bg-[var(--s-panel)]" aria-hidden="true">
        <rect x="3" y="3" width="58" height="10" rx="4" fill={accent} opacity="0.72" />
        <rect x="8" y="16" width="48" height="4" rx="1" fill="currentColor" opacity="0.2" />
        <rect x="4" y="23" width="17" height="10" rx="1.2" fill="currentColor" opacity="0.18" />
        <rect x="23.5" y="23" width="17" height="10" rx="1.2" fill="currentColor" opacity="0.18" />
        <rect x="43" y="23" width="17" height="10" rx="1.2" fill="currentColor" opacity="0.18" />
        <rect x="10" y="36" width="44" height="6" rx="1.2" fill="currentColor" opacity="0.14" />
      </svg>
    );
  }

  if (id === 'showcase-builder') {
    return (
      <svg viewBox="0 0 64 46" className="w-16 h-12 shrink-0 rounded border border-[var(--s-border)] bg-[var(--s-panel)]" aria-hidden="true">
        <path d="M3,3 H61 V11 L3,15 Z" fill={accent} opacity="0.75" />
        <rect x="4" y="18" width="27" height="9" rx="1.5" fill="currentColor" opacity="0.24" />
        <rect x="33" y="18" width="27" height="9" rx="1.5" fill="currentColor" opacity="0.24" />
        <polyline points="6,39 18,34 30,36 44,30 58,32" fill="none" stroke={accent} strokeWidth="1.8" />
      </svg>
    );
  }

  // modern-hybrid
  return (
    <svg viewBox="0 0 64 46" className="w-16 h-12 shrink-0 rounded border border-[var(--s-border)] bg-[var(--s-panel)]" aria-hidden="true">
      <path d="M3,3 H61 V12 C46,16 34,9 20,13 C12,15 6,13 3,12 Z" fill={accent} opacity="0.8" />
      <rect x="10" y="18" width="44" height="4" rx="1" fill="currentColor" opacity="0.22" />
      <rect x="6" y="25" width="52" height="6" rx="1.2" fill="currentColor" opacity="0.18" />
      <rect x="6" y="34" width="24" height="8" rx="1.5" fill="currentColor" opacity="0.16" />
      <rect x="34" y="34" width="24" height="8" rx="1.5" fill="currentColor" opacity="0.16" />
    </svg>
  );
}

export function LayoutPanel({ config, lang, onChange }: LayoutPanelProps) {
  const t = getCopy(lang);
  const templates: TemplateId[] = [
    'editorial-hero',
    'modern-hybrid',
    'clean-minimal',
    'structured-detailed',
    'showcase-builder',
  ];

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
      {/* 5 Visual Mini-Card Presets */}
      <section className="space-y-2.5">
        <h3 className="text-xs font-semibold text-[var(--s-muted)]">{t.labels.presetTemplate}</h3>
        <div className="space-y-2">
          {templates.map((tplId) => {
            const active = config.templateId === tplId;
            return (
              <button
                key={tplId}
                type="button"
                onClick={() => onChange(applyTemplatePreset(config, tplId))}
                className={`w-full text-left p-2.5 rounded-lg border flex items-center gap-3 transition-colors ${
                  active
                    ? 'bg-[var(--s-accent-soft)] border-[var(--s-accent-border)] text-[var(--s-ink)]'
                    : 'bg-[var(--s-control)] border-[var(--s-border)] text-[var(--s-ink)] hover:border-[var(--s-border-strong)]'
                }`}
              >
                <TemplateMiniSchematic id={tplId} accentHex={config.theme.gradEnd} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold truncate">{t.templates[tplId].name}</span>
                    {active && (
                      <span className="text-[11px] font-mono text-[var(--s-accent-text)] shrink-0">
                        Active
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-[var(--s-muted)] leading-snug">
                    {t.templates[tplId].desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Color Theme */}
      <section className="space-y-3 pt-4 border-t border-[var(--s-border)]">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-semibold text-[var(--s-muted)]">{t.labels.colorTheme}</h3>
          <label className="inline-flex items-center gap-2 text-xs text-[var(--s-muted)]">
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
              className="w-6 h-6 rounded border border-[var(--s-border)] bg-transparent p-0"
              aria-label={t.labels.customHex}
            />
            <span className="font-mono text-[var(--s-ink)]">#{config.theme.gradEnd}</span>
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
                className={`flex items-center gap-2 px-2.5 py-2 rounded-md border text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[var(--s-accent-soft)] border-[var(--s-accent-border)] text-[var(--s-ink)]'
                    : 'bg-[var(--s-control)] border-[var(--s-border)] text-[var(--s-ink)] hover:border-[var(--s-border-strong)]'
                }`}
              >
                <span
                  className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/15"
                  style={{ backgroundColor: preset.swatch }}
                />
                <span className="truncate">{preset.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Alignment */}
      <section className="space-y-2 pt-4 border-t border-[var(--s-border)]">
        <h3 className="text-xs font-semibold text-[var(--s-muted)]">{t.labels.alignment}</h3>
        <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[var(--s-control)] border border-[var(--s-border)]">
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
              className={`h-8 rounded-md text-xs font-semibold transition-colors ${
                config.theme.alignment === align
                  ? 'bg-[var(--s-panel)] text-[var(--s-ink)] shadow-xs'
                  : 'text-[var(--s-muted)] hover:text-[var(--s-ink)]'
              }`}
            >
              {align === 'center' ? t.labels.alignCenter : t.labels.alignLeft}
            </button>
          ))}
        </div>
      </section>

      {/* 14-Section Order & Toggle */}
      <section className="space-y-2.5 pt-4 border-t border-[var(--s-border)]">
        <div>
          <h3 className="text-xs font-semibold text-[var(--s-muted)]">{t.labels.sectionOrder}</h3>
          <p className="text-xs text-[var(--s-muted)] mt-0.5">{t.labels.sectionHint}</p>
        </div>

        <ul className="space-y-1.5">
          {config.sectionOrder.map((id, idx) => {
            const enabled = config.enabledSections[id];
            return (
              <li
                key={id}
                className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-md bg-[var(--s-control)] border border-[var(--s-border)]"
              >
                <label className="flex items-center gap-2.5 min-w-0 flex-1">
                  <input
                    type="checkbox"
                    checked={enabled}
                    onChange={() => toggleSection(id)}
                    className="w-4 h-4 accent-[#c2410c] rounded"
                  />
                  <span
                    className={`text-xs truncate ${
                      enabled
                        ? 'text-[var(--s-ink)] font-medium'
                        : 'text-[var(--s-muted)] line-through'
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
                    className="w-8 h-8 rounded border border-[var(--s-border)] bg-[var(--s-panel)] hover:bg-[var(--s-control-hover)] disabled:opacity-35 inline-flex items-center justify-center text-[var(--s-ink)]"
                  >
                    <IconArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    disabled={idx === config.sectionOrder.length - 1}
                    onClick={() => moveSection(idx, 1)}
                    aria-label={`Move ${t.sectionNames[id]} down`}
                    className="w-8 h-8 rounded border border-[var(--s-border)] bg-[var(--s-panel)] hover:bg-[var(--s-control-hover)] disabled:opacity-35 inline-flex items-center justify-center text-[var(--s-ink)]"
                  >
                    <IconArrowDown size={13} />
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
