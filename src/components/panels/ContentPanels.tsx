import { useMemo, useState } from 'react';
import { TECH_CATALOG, TECH_MAP } from '../../data/techCatalog.ts';
import { getCopy } from '../../i18n/translations.ts';
import type { Lang, ProfileConfig, StackLayout } from '../../types/profile.ts';
import { IconPlus, IconSearch, IconTrash } from '../Icons.tsx';
import { CalloutAlertEditor } from './InteractiveBlocksPanels.tsx';

interface PanelProps {
  config: ProfileConfig;
  lang: Lang;
  onChange: (next: ProfileConfig) => void;
}

export function AboutPanel({ config, lang, onChange }: PanelProps) {
  const t = getCopy(lang);
  const cwEnabled = config.enabledSections.currentlyWorking;

  return (
    <div className="space-y-6">
      {/* ABOUT ME */}
      <section className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="about-heading" className="block text-xs font-semibold text-[var(--s-ink)]">
            {t.labels.sectionHeading}
          </label>
          <input
            id="about-heading"
            type="text"
            value={config.about.heading}
            onChange={(e) =>
              onChange({ ...config, about: { ...config.about, heading: e.target.value } })
            }
            className="studio-input text-xs"
          />
        </div>

        <div className="space-y-1.5">
          <span className="block text-xs font-semibold text-[var(--s-ink)]">{t.labels.aboutMode}</span>
          <div className="grid grid-cols-3 gap-1 p-1 rounded-md bg-[var(--s-control)] border border-[var(--s-border)]">
            {(['paragraphs', 'bullets', 'both'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => onChange({ ...config, about: { ...config.about, style: mode } })}
                className={`h-8 rounded text-xs font-semibold transition-colors ${
                  config.about.style === mode
                    ? 'bg-[var(--s-panel)] text-[var(--s-ink)] shadow-xs'
                    : 'text-[var(--s-muted)] hover:text-[var(--s-ink)]'
                }`}
              >
                {mode === 'paragraphs'
                  ? t.labels.paragraphs
                  : mode === 'bullets'
                  ? t.labels.bullets
                  : t.labels.both}
              </button>
            ))}
          </div>
        </div>

        {(config.about.style === 'paragraphs' || config.about.style === 'both') && (
          <div className="space-y-2.5 pt-2 border-t border-[var(--s-border)]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--s-ink)]">{t.labels.paragraphs}</span>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...config,
                    about: { ...config.about, paragraphs: [...config.about.paragraphs, ''] },
                  })
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[var(--s-border)] bg-[var(--s-control)] hover:bg-[var(--s-control-hover)] text-xs font-medium text-[var(--s-ink)]"
              >
                <IconPlus size={13} />
                {t.actions.addParagraph}
              </button>
            </div>
            {config.about.paragraphs.map((para, idx) => (
              <div key={idx} className="flex gap-2 items-start">
                <textarea
                  rows={3}
                  value={para}
                  aria-label={`Paragraph ${idx + 1}`}
                  onChange={(e) => {
                    const next = [...config.about.paragraphs];
                    next[idx] = e.target.value;
                    onChange({ ...config, about: { ...config.about, paragraphs: next } });
                  }}
                  className="studio-input text-xs resize-y"
                />
                <button
                  type="button"
                  aria-label={`Delete paragraph ${idx + 1}`}
                  onClick={() =>
                    onChange({
                      ...config,
                      about: {
                        ...config.about,
                        paragraphs: config.about.paragraphs.filter((_, i) => i !== idx),
                      },
                    })
                  }
                  className="w-9 h-9 shrink-0 rounded-md border border-[var(--s-border)] bg-[var(--s-control)] hover:text-[var(--s-danger)] inline-flex items-center justify-center text-[var(--s-muted)]"
                >
                  <IconTrash size={14} />
                </button>
              </div>
            ))}
          </div>
        )}

        {(config.about.style === 'bullets' || config.about.style === 'both') && (
          <div className="space-y-2.5 pt-2 border-t border-[var(--s-border)]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--s-ink)]">{t.labels.bullets}</span>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...config,
                    about: { ...config.about, bullets: [...config.about.bullets, ''] },
                  })
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[var(--s-border)] bg-[var(--s-control)] hover:bg-[var(--s-control-hover)] text-xs font-medium text-[var(--s-ink)]"
              >
                <IconPlus size={13} />
                {t.actions.addBullet}
              </button>
            </div>
            {config.about.bullets.map((item, idx) => (
              <div key={idx} className="flex gap-2">
                <input
                  type="text"
                  value={item}
                  aria-label={`Bullet ${idx + 1}`}
                  onChange={(e) => {
                    const next = [...config.about.bullets];
                    next[idx] = e.target.value;
                    onChange({ ...config, about: { ...config.about, bullets: next } });
                  }}
                  className="studio-input text-xs"
                />
                <button
                  type="button"
                  aria-label={`Delete bullet ${idx + 1}`}
                  onClick={() =>
                    onChange({
                      ...config,
                      about: {
                        ...config.about,
                        bullets: config.about.bullets.filter((_, i) => i !== idx),
                      },
                    })
                  }
                  className="w-9 h-9 shrink-0 rounded-md border border-[var(--s-border)] bg-[var(--s-control)] hover:text-[var(--s-danger)] inline-flex items-center justify-center text-[var(--s-muted)]"
                >
                  <IconTrash size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* CURRENTLY WORKING ON / LEARNING */}
      <section className="space-y-3 pt-4 border-t border-[var(--s-border)]">
        <label className="flex items-center justify-between p-2.5 rounded-lg bg-[var(--s-surface)] border border-[var(--s-border)]">
          <span className="text-xs font-semibold text-[var(--s-ink)]">
            {t.sectionNames.currentlyWorking}
          </span>
          <input
            type="checkbox"
            checked={cwEnabled}
            onChange={(e) =>
              onChange({
                ...config,
                enabledSections: {
                  ...config.enabledSections,
                  currentlyWorking: e.target.checked,
                },
              })
            }
            className="w-4 h-4 accent-[#c2410c]"
          />
        </label>

        {cwEnabled && (
          <div className="space-y-2.5">
            {(
              [
                ['workingOn', t.labels.workingOn],
                ['learning', t.labels.learning],
                ['collaborateOn', t.labels.collaborateOn],
                ['askMeAbout', t.labels.askMeAbout],
              ] as const
            ).map(([key, label]) => (
              <div key={key} className="space-y-1">
                <label htmlFor={`cw-${key}`} className="block text-xs text-[var(--s-muted)]">
                  {label}
                </label>
                <input
                  id={`cw-${key}`}
                  type="text"
                  value={config.currentlyWorking[key]}
                  onChange={(e) =>
                    onChange({
                      ...config,
                      currentlyWorking: {
                        ...config.currentlyWorking,
                        [key]: e.target.value,
                      },
                    })
                  }
                  className="studio-input text-xs"
                />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* GITHUB CALLOUT ALERT */}
      <CalloutAlertEditor config={config} lang={lang} onChange={onChange} />
    </div>
  );
}

export function TechStackPanel({ config, lang, onChange }: PanelProps) {
  const t = getCopy(lang);
  const [query, setQuery] = useState('');
  const [activeCategoryId, setActiveCategoryId] = useState(
    config.techStack.categories[0]?.id ?? 'mobile'
  );

  const selectedCategory =
    config.techStack.categories.find((c) => c.id === activeCategoryId) ??
    config.techStack.categories[0];

  const filteredCatalog = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return TECH_CATALOG;
    return TECH_CATALOG.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [query]);

  const toggleIconInCategory = (iconId: string) => {
    if (!selectedCategory) return;
    const exists = selectedCategory.icons.includes(iconId);
    const nextCats = config.techStack.categories.map((cat) => {
      if (cat.id !== selectedCategory.id) return cat;
      return {
        ...cat,
        icons: exists ? cat.icons.filter((i) => i !== iconId) : [...cat.icons, iconId],
      };
    });
    onChange({
      ...config,
      techStack: { ...config.techStack, categories: nextCats },
    });
  };

  const addCategory = () => {
    const id = `cat-${Date.now()}`;
    const nextCats = [
      ...config.techStack.categories,
      { id, title: 'New Category', icons: [] },
    ];
    onChange({
      ...config,
      techStack: { ...config.techStack, categories: nextCats },
    });
    setActiveCategoryId(id);
  };

  const layoutOptions: Array<{ id: StackLayout; label: string }> = [
    { id: 'skillicons-categorized', label: 'SkillIcons (Per Kategori)' },
    { id: 'skillicons-grid', label: 'SkillIcons (1 Grid)' },
    { id: 'shields-flat', label: 'Shields Flat' },
    { id: 'shields-badge', label: 'Shields For-The-Badge' },
  ];

  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <label htmlFor="stack-heading" className="block text-xs font-semibold text-[var(--s-ink)]">
          {t.labels.sectionHeading}
        </label>
        <input
          id="stack-heading"
          type="text"
          value={config.techStack.heading}
          onChange={(e) =>
            onChange({
              ...config,
              techStack: { ...config.techStack, heading: e.target.value },
            })
          }
          className="studio-input text-xs"
        />
      </div>

      {/* Layout style */}
      <div className="space-y-2">
        <span className="block text-xs font-semibold text-[var(--s-ink)]">{t.labels.stackLayout}</span>
        <div className="grid grid-cols-2 gap-1.5">
          {layoutOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() =>
                onChange({
                  ...config,
                  techStack: { ...config.techStack, layout: opt.id },
                })
              }
              className={`px-2.5 py-2 rounded-md border text-xs font-medium transition-colors text-left ${
                config.techStack.layout === opt.id
                  ? 'bg-[var(--s-accent-soft)] border-[var(--s-accent-border)] text-[var(--s-ink)]'
                  : 'bg-[var(--s-control)] border-[var(--s-border)] text-[var(--s-muted)] hover:text-[var(--s-ink)]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {config.techStack.layout === 'skillicons-grid' && (
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <label htmlFor="stack-perline" className="font-semibold text-[var(--s-ink)]">
              {t.labels.iconsPerLine}
            </label>
            <span className="font-mono text-[var(--s-accent-text)]">
              {config.techStack.perLine}
            </span>
          </div>
          <input
            id="stack-perline"
            type="range"
            min={4}
            max={12}
            value={config.techStack.perLine}
            onChange={(e) =>
              onChange({
                ...config,
                techStack: { ...config.techStack, perLine: Number(e.target.value) },
              })
            }
            className="w-full accent-[#c2410c]"
          />
        </div>
      )}

      {/* Categories */}
      <div className="space-y-2.5 pt-3 border-t border-[var(--s-border)]">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[var(--s-ink)]">Categories</span>
          <button
            type="button"
            onClick={addCategory}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[var(--s-border)] bg-[var(--s-control)] hover:bg-[var(--s-control-hover)] text-xs font-medium text-[var(--s-ink)]"
          >
            <IconPlus size={13} />
            {t.actions.addCategory}
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {config.techStack.categories.map((cat) => {
            const active = selectedCategory?.id === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategoryId(cat.id)}
                className={`px-2.5 py-1.5 rounded-md border text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[var(--s-accent)] border-[var(--s-accent)] text-white'
                    : 'bg-[var(--s-control)] border-[var(--s-border)] text-[var(--s-ink)] hover:border-[var(--s-border-strong)]'
                }`}
              >
                {cat.title} ({cat.icons.length})
              </button>
            );
          })}
        </div>

        {selectedCategory && (
          <div className="space-y-2.5 p-3 rounded-lg bg-[var(--s-surface)] border border-[var(--s-border)]">
            <div className="flex gap-2">
              <input
                type="text"
                value={selectedCategory.title}
                aria-label="Category title"
                onChange={(e) => {
                  const nextCats = config.techStack.categories.map((c) =>
                    c.id === selectedCategory.id ? { ...c, title: e.target.value } : c
                  );
                  onChange({
                    ...config,
                    techStack: { ...config.techStack, categories: nextCats },
                  });
                }}
                className="studio-input text-xs"
              />
              <button
                type="button"
                aria-label="Delete category"
                disabled={config.techStack.categories.length <= 1}
                onClick={() => {
                  const nextCats = config.techStack.categories.filter(
                    (c) => c.id !== selectedCategory.id
                  );
                  onChange({
                    ...config,
                    techStack: { ...config.techStack, categories: nextCats },
                  });
                  setActiveCategoryId(nextCats[0]?.id ?? '');
                }}
                className="w-9 h-9 shrink-0 rounded-md border border-[var(--s-border)] bg-[var(--s-panel)] hover:text-[var(--s-danger)] disabled:opacity-35 inline-flex items-center justify-center text-[var(--s-muted)]"
              >
                <IconTrash size={14} />
              </button>
            </div>

            {selectedCategory.icons.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {selectedCategory.icons.map((iconId) => (
                  <button
                    key={iconId}
                    type="button"
                    onClick={() => toggleIconInCategory(iconId)}
                    className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-[var(--s-panel)] hover:border-red-500 border border-[var(--s-border)] text-xs font-mono text-[var(--s-ink)]"
                    title="Click to remove"
                  >
                    <span>{TECH_MAP[iconId]?.label ?? iconId}</span>
                    <span className="text-[var(--s-muted)]">x</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Searchable Catalog */}
      <div className="space-y-2.5 pt-2 border-t border-[var(--s-border)]">
        <div className="relative">
          <IconSearch
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--s-muted)] pointer-events-none"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.labels.searchTech}
            aria-label={t.labels.searchTech}
            className="studio-input text-xs pl-9"
          />
        </div>

        {filteredCatalog.length === 0 ? (
          <p className="text-xs text-[var(--s-muted)] py-3 text-center">{t.labels.noTechMatch}</p>
        ) : (
          <div className="grid grid-cols-2 gap-1.5 max-h-60 overflow-y-auto pr-1">
            {filteredCatalog.map((item) => {
              const active = selectedCategory?.icons.includes(item.id) ?? false;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleIconInCategory(item.id)}
                  className={`flex items-center gap-2 px-2.5 py-2 rounded-md border text-xs font-medium text-left transition-colors ${
                    active
                      ? 'bg-[var(--s-accent-soft)] border-[var(--s-accent-border)] text-[var(--s-ink)]'
                      : 'bg-[var(--s-control)] border-[var(--s-border)] text-[var(--s-ink)] hover:border-[var(--s-border-strong)]'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: `#${item.color}` }}
                  />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
