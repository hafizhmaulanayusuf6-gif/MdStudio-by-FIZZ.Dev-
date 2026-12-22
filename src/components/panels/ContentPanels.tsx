import { useMemo, useState } from 'react';
import { TECH_CATALOG, TECH_MAP } from '../../data/techCatalog';
import { getCopy } from '../../i18n/translations';
import type { Lang, ProfileConfig, StackLayout } from '../../types/profile';
import { IconPlus, IconSearch, IconTrash } from '../Icons';

const INPUT_CLS =
  'w-full rounded-md bg-[#1A1D25] border border-[#282C37] px-3 py-2 text-sm text-[#F3F4F6] placeholder-[#6B7280] focus:border-[#FB923C] focus:outline-none transition-colors';

interface PanelProps {
  config: ProfileConfig;
  lang: Lang;
  onChange: (next: ProfileConfig) => void;
}

export function AboutPanel({ config, lang, onChange }: PanelProps) {
  const t = getCopy(lang);

  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <label htmlFor="about-heading" className="block text-xs font-semibold text-[#D1D5DB]">
          {t.labels.sectionHeading}
        </label>
        <input
          id="about-heading"
          type="text"
          value={config.about.heading}
          onChange={(e) =>
            onChange({ ...config, about: { ...config.about, heading: e.target.value } })
          }
          className={INPUT_CLS}
        />
      </div>

      <div className="space-y-1.5">
        <span className="block text-xs font-semibold text-[#D1D5DB]">{t.labels.aboutMode}</span>
        <div className="grid grid-cols-3 gap-2">
          {(['paragraphs', 'bullets', 'both'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => onChange({ ...config, about: { ...config.about, style: mode } })}
              className={`h-9 rounded-md border text-xs font-semibold transition-colors ${
                config.about.style === mode
                  ? 'bg-[#1F232D] border-[#EA580C] text-[#F3F4F6]'
                  : 'bg-[#1A1D25] border-[#262A34] text-[#9CA3AF] hover:text-[#F3F4F6]'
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
        <div className="space-y-2.5 pt-3 border-t border-[#262A34]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#D1D5DB]">{t.labels.paragraphs}</span>
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...config,
                  about: {
                    ...config.about,
                    paragraphs: [...config.about.paragraphs, ''],
                  },
                })
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#262A34] bg-[#1A1D25] hover:bg-[#232732] text-xs font-medium text-[#E5E7EB]"
            >
              <IconPlus size={13} />
              {t.actions.addParagraph}
            </button>
          </div>
          {config.about.paragraphs.map((para, idx) => (
            <div key={idx} className="space-y-1">
              <div className="flex gap-2 items-start">
                <textarea
                  rows={3}
                  value={para}
                  aria-label={`Paragraph ${idx + 1}`}
                  onChange={(e) => {
                    const next = [...config.about.paragraphs];
                    next[idx] = e.target.value;
                    onChange({ ...config, about: { ...config.about, paragraphs: next } });
                  }}
                  className={`${INPUT_CLS} resize-y`}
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
                  className="w-9 h-9 shrink-0 rounded-md border border-[#262A34] bg-[#1A1D25] hover:text-red-400 inline-flex items-center justify-center text-[#9CA3AF]"
                >
                  <IconTrash size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {(config.about.style === 'bullets' || config.about.style === 'both') && (
        <div className="space-y-2.5 pt-3 border-t border-[#262A34]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#D1D5DB]">{t.labels.bullets}</span>
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...config,
                  about: { ...config.about, bullets: [...config.about.bullets, ''] },
                })
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#262A34] bg-[#1A1D25] hover:bg-[#232732] text-xs font-medium text-[#E5E7EB]"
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
                className={INPUT_CLS}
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
                className="w-10 h-10 shrink-0 rounded-md border border-[#262A34] bg-[#1A1D25] hover:text-red-400 inline-flex items-center justify-center text-[#9CA3AF]"
              >
                <IconTrash size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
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
        icons: exists
          ? cat.icons.filter((i) => i !== iconId)
          : [...cat.icons, iconId],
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
        <label htmlFor="stack-heading" className="block text-xs font-semibold text-[#D1D5DB]">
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
          className={INPUT_CLS}
        />
      </div>

      {/* Layout style */}
      <div className="space-y-2">
        <span className="block text-xs font-semibold text-[#D1D5DB]">{t.labels.stackLayout}</span>
        <div className="grid grid-cols-2 gap-2">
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
                  ? 'bg-[#1F232D] border-[#EA580C] text-[#F3F4F6]'
                  : 'bg-[#1A1D25] border-[#262A34] text-[#9CA3AF] hover:text-[#F3F4F6]'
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
            <label htmlFor="stack-perline" className="font-semibold text-[#D1D5DB]">
              {t.labels.iconsPerLine}
            </label>
            <span className="font-mono text-[#FB923C]">{config.techStack.perLine}</span>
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
            className="w-full accent-[#EA580C]"
          />
        </div>
      )}

      {/* Categories Selector */}
      <div className="space-y-2.5 pt-3 border-t border-[#262A34]">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[#D1D5DB]">Categories</span>
          <button
            type="button"
            onClick={addCategory}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#262A34] bg-[#1A1D25] hover:bg-[#232732] text-xs font-medium text-[#E5E7EB]"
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
                    ? 'bg-[#D94E07] border-[#D94E07] text-white'
                    : 'bg-[#1A1D25] border-[#262A34] text-[#D1D5DB] hover:border-[#3A4050]'
                }`}
              >
                {cat.title} ({cat.icons.length})
              </button>
            );
          })}
        </div>

        {selectedCategory && (
          <div className="space-y-2.5 p-3 rounded-lg bg-[#161922] border border-[#262A34]">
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
                className={INPUT_CLS}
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
                className="w-10 h-10 shrink-0 rounded-md border border-[#262A34] bg-[#1A1D25] hover:text-red-400 disabled:opacity-35 inline-flex items-center justify-center text-[#9CA3AF]"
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
                    className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-[#232732] hover:bg-red-950/60 border border-[#323846] text-xs font-mono text-[#E5E7EB]"
                    title="Click to remove"
                  >
                    <span>{TECH_MAP[iconId]?.label ?? iconId}</span>
                    <span className="text-[#9CA3AF]">x</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Searchable Catalog */}
      <div className="space-y-2.5 pt-2 border-t border-[#262A34]">
        <div className="relative">
          <IconSearch
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6B7280] pointer-events-none"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.labels.searchTech}
            aria-label={t.labels.searchTech}
            className={`${INPUT_CLS} pl-9`}
          />
        </div>

        {filteredCatalog.length === 0 ? (
          <p className="text-xs text-[#9CA3AF] py-3 text-center">{t.labels.noTechMatch}</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-60 overflow-y-auto pr-1">
            {filteredCatalog.map((item) => {
              const active = selectedCategory?.icons.includes(item.id) ?? false;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleIconInCategory(item.id)}
                  className={`flex items-center gap-2 px-2.5 py-2 rounded-md border text-xs font-medium text-left transition-colors ${
                    active
                      ? 'bg-[#1D1714] border-[#EA580C] text-[#F3F4F6]'
                      : 'bg-[#1A1D25] border-[#262A34] text-[#D1D5DB] hover:border-[#3A4050]'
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

export function FocusTablePanel({ config, lang, onChange }: PanelProps) {
  const t = getCopy(lang);

  const addColumn = () => {
    onChange({
      ...config,
      focusTable: {
        ...config.focusTable,
        columns: [
          ...config.focusTable.columns,
          { id: `col-${Date.now()}`, title: 'New Topic', items: ['Item 1', 'Item 2'] },
        ],
      },
    });
  };

  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <label htmlFor="focus-heading" className="block text-xs font-semibold text-[#D1D5DB]">
          {t.labels.sectionHeading}
        </label>
        <input
          id="focus-heading"
          type="text"
          value={config.focusTable.heading}
          onChange={(e) =>
            onChange({
              ...config,
              focusTable: { ...config.focusTable, heading: e.target.value },
            })
          }
          className={INPUT_CLS}
        />
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-[#262A34]">
        <span className="text-xs font-semibold text-[#D1D5DB]">
          Columns ({config.focusTable.columns.length})
        </span>
        <button
          type="button"
          onClick={addColumn}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#262A34] bg-[#1A1D25] hover:bg-[#232732] text-xs font-medium text-[#E5E7EB]"
        >
          <IconPlus size={13} />
          {t.actions.addColumn}
        </button>
      </div>

      <div className="space-y-3">
        {config.focusTable.columns.map((col, idx) => (
          <div
            key={col.id}
            className="p-3 rounded-lg bg-[#161922] border border-[#262A34] space-y-2.5"
          >
            <div className="flex gap-2">
              <input
                type="text"
                value={col.title}
                aria-label={`Column ${idx + 1} title`}
                onChange={(e) => {
                  const next = config.focusTable.columns.map((c) =>
                    c.id === col.id ? { ...c, title: e.target.value } : c
                  );
                  onChange({
                    ...config,
                    focusTable: { ...config.focusTable, columns: next },
                  });
                }}
                className={INPUT_CLS}
              />
              <button
                type="button"
                aria-label={`Delete column ${idx + 1}`}
                disabled={config.focusTable.columns.length <= 1}
                onClick={() => {
                  const next = config.focusTable.columns.filter((c) => c.id !== col.id);
                  onChange({
                    ...config,
                    focusTable: { ...config.focusTable, columns: next },
                  });
                }}
                className="w-10 h-10 shrink-0 rounded-md border border-[#262A34] bg-[#1A1D25] hover:text-red-400 disabled:opacity-35 inline-flex items-center justify-center text-[#9CA3AF]"
              >
                <IconTrash size={14} />
              </button>
            </div>
            <textarea
              rows={4}
              value={col.items.join('\n')}
              aria-label={`Column ${idx + 1} items (one per line)`}
              placeholder="One item per line"
              onChange={(e) => {
                const next = config.focusTable.columns.map((c) =>
                  c.id === col.id ? { ...c, items: e.target.value.split('\n') } : c
                );
                onChange({
                  ...config,
                  focusTable: { ...config.focusTable, columns: next },
                });
              }}
              className={`${INPUT_CLS} font-mono text-xs resize-y`}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
