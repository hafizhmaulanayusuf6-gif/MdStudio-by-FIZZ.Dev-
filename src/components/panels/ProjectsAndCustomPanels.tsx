import { getCopy } from '../../i18n/translations.ts';
import type { Lang, ProfileConfig } from '../../types/profile.ts';
import { IconPlus, IconTrash } from '../Icons.tsx';
import { AccordionEditor, ExperienceTimelineEditor } from './InteractiveBlocksPanels.tsx';

interface PanelProps {
  config: ProfileConfig;
  lang: Lang;
  onChange: (next: ProfileConfig) => void;
}

export function ProjectsAndFocusPanel({ config, lang, onChange }: PanelProps) {
  const t = getCopy(lang);

  const addProject = () => {
    onChange({
      ...config,
      featuredProjects: {
        ...config.featuredProjects,
        items: [
          ...config.featuredProjects.items,
          {
            id: `proj-${Date.now()}`,
            repo: 'my-project',
            title: 'My Project',
            description: 'Short description of what this project solves.',
            tech: 'TypeScript, React',
            url: '',
          },
        ],
      },
    });
  };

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
    <div className="space-y-6">
      {/* FEATURED PROJECTS */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--s-muted)]">
            {t.sectionNames.featuredProjects}
          </h3>
          <button
            type="button"
            onClick={addProject}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[var(--s-border)] bg-[var(--s-control)] hover:bg-[var(--s-control-hover)] text-xs font-medium text-[var(--s-ink)]"
          >
            <IconPlus size={13} />
            {t.actions.addProject}
          </button>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="proj-heading" className="block text-xs font-semibold text-[var(--s-ink)]">
            {t.labels.sectionHeading}
          </label>
          <input
            id="proj-heading"
            type="text"
            value={config.featuredProjects.heading}
            onChange={(e) =>
              onChange({
                ...config,
                featuredProjects: { ...config.featuredProjects, heading: e.target.value },
              })
            }
            className="studio-input text-xs"
          />
        </div>

        <div className="space-y-1.5">
          <span className="block text-xs font-semibold text-[var(--s-ink)]">
            {t.labels.projectsMode}
          </span>
          <div className="grid grid-cols-2 gap-1 p-1 rounded-md bg-[var(--s-control)] border border-[var(--s-border)]">
            {(['table', 'repo-pins'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() =>
                  onChange({
                    ...config,
                    featuredProjects: { ...config.featuredProjects, mode },
                  })
                }
                className={`h-8 rounded text-xs font-semibold ${
                  config.featuredProjects.mode === mode
                    ? 'bg-[var(--s-panel)] text-[var(--s-ink)] shadow-xs'
                    : 'text-[var(--s-muted)]'
                }`}
              >
                {mode === 'table' ? t.labels.projTable : t.labels.projPins}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2.5">
          {config.featuredProjects.items.map((proj, idx) => (
            <div
              key={proj.id}
              className="p-3 rounded-lg bg-[var(--s-surface)] border border-[var(--s-border)] space-y-2"
            >
              <div className="flex gap-2">
                <input
                  type="text"
                  value={proj.title}
                  aria-label={`Project ${idx + 1} title`}
                  placeholder="Project Title"
                  onChange={(e) => {
                    const next = config.featuredProjects.items.map((p) =>
                      p.id === proj.id ? { ...p, title: e.target.value } : p
                    );
                    onChange({
                      ...config,
                      featuredProjects: { ...config.featuredProjects, items: next },
                    });
                  }}
                  className="studio-input text-xs font-semibold"
                />
                <button
                  type="button"
                  aria-label={`Delete project ${idx + 1}`}
                  onClick={() => {
                    const next = config.featuredProjects.items.filter((p) => p.id !== proj.id);
                    onChange({
                      ...config,
                      featuredProjects: { ...config.featuredProjects, items: next },
                    });
                  }}
                  className="w-9 h-9 shrink-0 rounded-md border border-[var(--s-border)] bg-[var(--s-panel)] hover:text-[var(--s-danger)] inline-flex items-center justify-center text-[var(--s-muted)]"
                >
                  <IconTrash size={14} />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={proj.repo}
                  aria-label={`Project ${idx + 1} repo name`}
                  placeholder="repo-name"
                  onChange={(e) => {
                    const next = config.featuredProjects.items.map((p) =>
                      p.id === proj.id ? { ...p, repo: e.target.value } : p
                    );
                    onChange({
                      ...config,
                      featuredProjects: { ...config.featuredProjects, items: next },
                    });
                  }}
                  className="studio-input text-xs font-mono"
                />
                <input
                  type="text"
                  value={proj.tech}
                  aria-label={`Project ${idx + 1} tech stack`}
                  placeholder="Flutter, Dart"
                  onChange={(e) => {
                    const next = config.featuredProjects.items.map((p) =>
                      p.id === proj.id ? { ...p, tech: e.target.value } : p
                    );
                    onChange({
                      ...config,
                      featuredProjects: { ...config.featuredProjects, items: next },
                    });
                  }}
                  className="studio-input text-xs"
                />
              </div>
              <input
                type="text"
                value={proj.description}
                aria-label={`Project ${idx + 1} description`}
                placeholder="Short description"
                onChange={(e) => {
                  const next = config.featuredProjects.items.map((p) =>
                    p.id === proj.id ? { ...p, description: e.target.value } : p
                  );
                  onChange({
                    ...config,
                    featuredProjects: { ...config.featuredProjects, items: next },
                  });
                }}
                className="studio-input text-xs"
              />
              <input
                type="url"
                value={proj.url}
                aria-label={`Project ${idx + 1} URL`}
                placeholder="https://github.com/user/repo"
                onChange={(e) => {
                  const next = config.featuredProjects.items.map((p) =>
                    p.id === proj.id ? { ...p, url: e.target.value } : p
                  );
                  onChange({
                    ...config,
                    featuredProjects: { ...config.featuredProjects, items: next },
                  });
                }}
                className="studio-input text-xs font-mono"
              />
            </div>
          ))}
        </div>
      </section>

      {/* FOCUS TABLE */}
      <section className="space-y-3 pt-4 border-t border-[var(--s-border)]">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--s-muted)]">
            {t.sectionNames.focusTable}
          </h3>
          <button
            type="button"
            onClick={addColumn}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[var(--s-border)] bg-[var(--s-control)] hover:bg-[var(--s-control-hover)] text-xs font-medium text-[var(--s-ink)]"
          >
            <IconPlus size={13} />
            {t.actions.addColumn}
          </button>
        </div>

        <input
          type="text"
          value={config.focusTable.heading}
          aria-label="Focus table heading"
          onChange={(e) =>
            onChange({
              ...config,
              focusTable: { ...config.focusTable, heading: e.target.value },
            })
          }
          className="studio-input text-xs"
        />

        <div className="space-y-2.5">
          {config.focusTable.columns.map((col, idx) => (
            <div
              key={col.id}
              className="p-3 rounded-lg bg-[var(--s-surface)] border border-[var(--s-border)] space-y-2"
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
                  className="studio-input text-xs font-semibold"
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
                  className="w-9 h-9 shrink-0 rounded-md border border-[var(--s-border)] bg-[var(--s-panel)] hover:text-[var(--s-danger)] disabled:opacity-35 inline-flex items-center justify-center text-[var(--s-muted)]"
                >
                  <IconTrash size={14} />
                </button>
              </div>
              <textarea
                rows={3}
                value={col.items.join('\n')}
                aria-label={`Column ${idx + 1} items`}
                onChange={(e) => {
                  const next = config.focusTable.columns.map((c) =>
                    c.id === col.id ? { ...c, items: e.target.value.split('\n') } : c
                  );
                  onChange({
                    ...config,
                    focusTable: { ...config.focusTable, columns: next },
                  });
                }}
                className="studio-input font-mono text-xs resize-y"
              />
            </div>
          ))}
        </div>
      </section>

      {/* EXPERIENCE TIMELINE */}
      <ExperienceTimelineEditor config={config} lang={lang} onChange={onChange} />
    </div>
  );
}

export function CustomMarkdownPanel({ config, lang, onChange }: PanelProps) {
  const t = getCopy(lang);
  const enabled = config.enabledSections.customMarkdown;

  const appendSnippet = (snippet: string) => {
    const current = config.customMarkdown.content.trim();
    const next = current ? `${current}\n\n${snippet}` : snippet;
    onChange({
      ...config,
      enabledSections: { ...config.enabledSections, customMarkdown: true },
      customMarkdown: { content: next },
    });
  };

  return (
    <div className="space-y-5">
      {/* COLLAPSIBLE ACCORDION (<details>) */}
      <AccordionEditor config={config} lang={lang} onChange={onChange} />

      <div className="space-y-4">
      <label className="flex items-center justify-between p-3 rounded-lg bg-[var(--s-surface)] border border-[var(--s-border)]">
        <span className="text-xs font-semibold text-[var(--s-ink)]">
          {t.sectionNames.customMarkdown}
        </span>
        <input
          type="checkbox"
          checked={enabled}
          onChange={(e) =>
            onChange({
              ...config,
              enabledSections: { ...config.enabledSections, customMarkdown: e.target.checked },
            })
          }
          className="w-4 h-4 accent-[#c2410c]"
        />
      </label>

      <div className="space-y-1.5">
        <label htmlFor="custom-md-area" className="block text-xs font-semibold text-[var(--s-ink)]">
          {t.labels.customMdLabel}
        </label>
        <textarea
          id="custom-md-area"
          rows={10}
          value={config.customMarkdown.content}
          onChange={(e) =>
            onChange({
              ...config,
              customMarkdown: { content: e.target.value },
            })
          }
          className="studio-input font-mono text-xs resize-y leading-relaxed"
        />
        <p className="text-xs text-[var(--s-muted)] leading-relaxed">{t.labels.customMdHint}</p>
      </div>

      <div className="space-y-2 pt-2 border-t border-[var(--s-border)]">
        <span className="block text-xs font-semibold text-[var(--s-muted)]">Quick Snippets</span>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => appendSnippet('### Highlights\n\n- Built and shipped real-world apps\n- Open to freelance & collaborations')}
            className="px-2.5 py-1.5 rounded-md border border-[var(--s-border)] bg-[var(--s-control)] hover:bg-[var(--s-control-hover)] text-xs text-[var(--s-ink)]"
          >
            + Highlights List
          </button>
          <button
            type="button"
            onClick={() => appendSnippet('> *"Code is read more often than it is written."*')}
            className="px-2.5 py-1.5 rounded-md border border-[var(--s-border)] bg-[var(--s-control)] hover:bg-[var(--s-control-hover)] text-xs text-[var(--s-ink)]"
          >
            + Blockquote
          </button>
          <button
            type="button"
            onClick={() =>
              appendSnippet(
                '<p align="center">\n  <img src="https://img.shields.io/badge/Status-Open%20to%20Collaborate-c2410c?style=for-the-badge" alt="Status" />\n</p>'
              )
            }
            className="px-2.5 py-1.5 rounded-md border border-[var(--s-border)] bg-[var(--s-control)] hover:bg-[var(--s-control-hover)] text-xs text-[var(--s-ink)]"
          >
            + Status Badge
          </button>
        </div>
      </div>
      </div>
    </div>
  );
}
