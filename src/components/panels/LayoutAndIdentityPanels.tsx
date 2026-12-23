import { useState } from 'react';
import {
  applyTemplatePreset,
  buildThemeFromHex,
  COLOR_PRESETS,
} from '../../data/presets.ts';
import { getCopy } from '../../i18n/translations.ts';
import type { Lang, ProfileConfig, SectionId, TemplateId } from '../../types/profile.ts';
import { IconArrowDown, IconArrowUp, IconGrip, IconLayoutGrid } from '../Icons.tsx';
import { TemplateWireframe } from '../TemplateGalleryModal.tsx';

interface LayoutPanelProps {
  config: ProfileConfig;
  lang: Lang;
  onChange: (next: ProfileConfig) => void;
  onContinuousChange?: (next: ProfileConfig) => void;
  onOpenGallery: () => void;
}

const QUICK_TEMPLATES: Array<{ id: TemplateId; shortLabel?: string }> = [
  { id: 'editorial-hero' },
  { id: 'bento-creator' },
  { id: 'job-seeker-cv', shortLabel: 'Career & CV' },
  { id: 'modern-hybrid' },
];

export function LayoutPanel({
  config,
  lang,
  onChange,
  onContinuousChange,
  onOpenGallery,
}: LayoutPanelProps) {
  const t = getCopy(lang);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const moveSection = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= config.sectionOrder.length) return;
    const nextOrder = [...config.sectionOrder];
    [nextOrder[index], nextOrder[target]] = [nextOrder[target], nextOrder[index]];
    onChange({ ...config, sectionOrder: nextOrder });
  };

  const reorderSection = (fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return;
    const nextOrder = [...config.sectionOrder];
    const [moved] = nextOrder.splice(fromIndex, 1);
    if (!moved) return;
    nextOrder.splice(toIndex, 0, moved);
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
      {/* 4 Quick Presets + Browse All 10 Templates */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-semibold text-[var(--s-muted)]">{t.labels.quickPresets}</h3>
          <span className="text-[11px] font-mono text-[var(--s-muted)]">
            {t.templates[config.templateId].name}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {QUICK_TEMPLATES.map(({ id: tplId, shortLabel }) => {
            const active = config.templateId === tplId;
            return (
              <button
                key={tplId}
                type="button"
                onClick={() => onChange(applyTemplatePreset(config, tplId))}
                className={`text-left p-2 rounded-lg border flex flex-col gap-1.5 transition-colors min-w-0 ${
                  active
                    ? 'bg-[var(--s-accent-soft)] border-[var(--s-accent-border)] text-[var(--s-ink)]'
                    : 'bg-[var(--s-control)] border-[var(--s-border)] text-[var(--s-ink)] hover:border-[var(--s-border-strong)]'
                }`}
              >
                <TemplateWireframe id={tplId} accentHex={config.theme.gradEnd} />
                <span className="text-xs font-semibold truncate w-full">
                  {shortLabel ?? t.templates[tplId].name}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onOpenGallery}
          className="w-full h-10 px-3 rounded-lg bg-[var(--s-accent)] hover:bg-[var(--s-accent-hover)] active:translate-y-px text-xs font-semibold text-white inline-flex items-center justify-center gap-2 transition-all"
        >
          <IconLayoutGrid size={15} />
          <span>{t.actions.openGallery}</span>
        </button>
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
                (onContinuousChange ?? onChange)({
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

      {/* 19-Section Order & Toggle with Native Drag-and-Drop */}
      <section className="space-y-2.5 pt-4 border-t border-[var(--s-border)]">
        <div>
          <h3 className="text-xs font-semibold text-[var(--s-muted)]">{t.labels.sectionOrder}</h3>
          <p className="text-xs text-[var(--s-muted)] mt-0.5">{t.labels.sectionHint}</p>
        </div>

        <ul className="space-y-1.5">
          {config.sectionOrder.map((id, idx) => {
            const enabled = config.enabledSections[id];
            const isDragging = dragIndex === idx;
            const isOver = dragOverIndex === idx && dragIndex !== null && dragIndex !== idx;
            return (
              <li
                key={id}
                draggable
                onDragStart={(e) => {
                  setDragIndex(idx);
                  e.dataTransfer.effectAllowed = 'move';
                  e.dataTransfer.setData('text/plain', String(idx));
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = 'move';
                  if (dragOverIndex !== idx) setDragOverIndex(idx);
                }}
                onDragLeave={() => {
                  if (dragOverIndex === idx) setDragOverIndex(null);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  const fromRaw = e.dataTransfer.getData('text/plain');
                  const fromIdx = dragIndex ?? (fromRaw ? Number(fromRaw) : -1);
                  if (Number.isInteger(fromIdx) && fromIdx >= 0) {
                    reorderSection(fromIdx, idx);
                  }
                  setDragIndex(null);
                  setDragOverIndex(null);
                }}
                onDragEnd={() => {
                  setDragIndex(null);
                  setDragOverIndex(null);
                }}
                className={`flex items-center justify-between gap-2 px-2 py-2 rounded-md bg-[var(--s-control)] border transition-colors ${
                  isDragging
                    ? 'opacity-45 border-dashed border-[var(--s-accent-border)]'
                    : isOver
                    ? 'border-[var(--s-accent-border)] border-t-2 border-t-[var(--s-accent-border)] bg-[var(--s-accent-soft)]'
                    : 'border-[var(--s-border)]'
                }`}
              >
                <div className="flex items-center gap-1.5 min-w-0 flex-1">
                  <span
                    className="text-[var(--s-muted)] cursor-grab active:cursor-grabbing shrink-0"
                    aria-hidden="true"
                  >
                    <IconGrip size={14} />
                  </span>
                  <label className="flex items-center gap-2 min-w-0 flex-1">
                    <input
                      type="checkbox"
                      checked={enabled}
                      onChange={() => toggleSection(id)}
                      className="w-4 h-4 accent-[#c2410c] rounded shrink-0"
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
                </div>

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
