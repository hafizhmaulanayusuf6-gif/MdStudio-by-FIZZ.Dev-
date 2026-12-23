import { getCopy } from '../../i18n/translations.ts';
import type {
  CalloutAlertKind,
  Lang,
  ProfileConfig,
  SocialBadgeStyle,
  SupportLinksConfig,
} from '../../types/profile.ts';
import { sanitizeHex } from '../../utils/heroCardSvg.ts';
import { normalizeUrl } from '../../utils/markdownGenerator.ts';
import { IconPlus, IconTrash } from '../Icons.tsx';

interface BlockEditorProps {
  config: ProfileConfig;
  lang: Lang;
  onChange: (next: ProfileConfig) => void;
}

const ALERT_KINDS: CalloutAlertKind[] = ['NOTE', 'TIP', 'IMPORTANT', 'WARNING', 'CAUTION'];
const BADGE_STYLES: SocialBadgeStyle[] = ['flat-square', 'for-the-badge', 'plastic'];

function SectionToggleBar({
  label,
  checked,
  onToggle,
}: {
  label: string;
  checked: boolean;
  onToggle: (next: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-[var(--s-surface)] border border-[var(--s-border)]">
      <span className="text-xs font-semibold text-[var(--s-ink)]">{label}</span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onToggle(e.target.checked)}
        className="w-4 h-4 accent-[#c2410c]"
      />
    </label>
  );
}

export function CalloutAlertEditor({ config, lang, onChange }: BlockEditorProps) {
  const t = getCopy(lang);
  const enabled = config.enabledSections.calloutAlert;

  return (
    <section className="space-y-3 pt-4 border-t border-[var(--s-border)]">
      <SectionToggleBar
        label={t.sectionNames.calloutAlert}
        checked={enabled}
        onToggle={(next) =>
          onChange({
            ...config,
            enabledSections: { ...config.enabledSections, calloutAlert: next },
          })
        }
      />

      {enabled && (
        <div className="space-y-2.5">
          <div className="space-y-1">
            <label htmlFor="callout-kind" className="block text-xs text-[var(--s-muted)]">
              {t.labels.alertKind}
            </label>
            <select
              id="callout-kind"
              value={config.calloutAlert.kind}
              onChange={(e) =>
                onChange({
                  ...config,
                  calloutAlert: {
                    ...config.calloutAlert,
                    kind: e.target.value as CalloutAlertKind,
                  },
                })
              }
              className="studio-input font-mono text-xs"
            >
              {ALERT_KINDS.map((kind) => (
                <option key={kind} value={kind}>
                  {kind}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label htmlFor="callout-title" className="block text-xs text-[var(--s-muted)]">
              {t.labels.alertTitle}
            </label>
            <input
              id="callout-title"
              type="text"
              value={config.calloutAlert.title}
              onChange={(e) =>
                onChange({
                  ...config,
                  calloutAlert: { ...config.calloutAlert, title: e.target.value },
                })
              }
              className="studio-input text-xs font-semibold"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="callout-message" className="block text-xs text-[var(--s-muted)]">
              {t.labels.alertMessage}
            </label>
            <textarea
              id="callout-message"
              rows={3}
              value={config.calloutAlert.message}
              onChange={(e) =>
                onChange({
                  ...config,
                  calloutAlert: { ...config.calloutAlert, message: e.target.value },
                })
              }
              className="studio-input text-xs resize-y"
            />
          </div>
        </div>
      )}
    </section>
  );
}

export function ExperienceTimelineEditor({ config, lang, onChange }: BlockEditorProps) {
  const t = getCopy(lang);
  const enabled = config.enabledSections.experienceTimeline;

  const addItem = () => {
    onChange({
      ...config,
      enabledSections: { ...config.enabledSections, experienceTimeline: true },
      experienceTimeline: {
        ...config.experienceTimeline,
        items: [
          ...config.experienceTimeline.items,
          {
            id: `exp-${Date.now()}`,
            period: '2026',
            role: 'Software Developer',
            org: 'Team / School',
            summary: 'Key project or responsibility delivered.',
          },
        ],
      },
    });
  };

  return (
    <section className="space-y-3 pt-4 border-t border-[var(--s-border)]">
      <SectionToggleBar
        label={t.sectionNames.experienceTimeline}
        checked={enabled}
        onToggle={(next) =>
          onChange({
            ...config,
            enabledSections: { ...config.enabledSections, experienceTimeline: next },
          })
        }
      />

      {enabled && (
        <div className="space-y-3">
          <div className="flex items-end gap-2">
            <div className="flex-1 space-y-1">
              <label htmlFor="exp-heading" className="block text-xs text-[var(--s-muted)]">
                {t.labels.sectionHeading}
              </label>
              <input
                id="exp-heading"
                type="text"
                value={config.experienceTimeline.heading}
                onChange={(e) =>
                  onChange({
                    ...config,
                    experienceTimeline: { ...config.experienceTimeline, heading: e.target.value },
                  })
                }
                className="studio-input text-xs"
              />
            </div>
            <button
              type="button"
              onClick={addItem}
              className="inline-flex items-center gap-1 h-9 px-2.5 shrink-0 rounded-md border border-[var(--s-border)] bg-[var(--s-control)] hover:bg-[var(--s-control-hover)] text-xs font-medium text-[var(--s-ink)]"
            >
              <IconPlus size={13} />
              <span>{t.actions.addExperience}</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {config.experienceTimeline.items.map((item, idx) => (
              <div
                key={item.id}
                className="p-3 rounded-lg bg-[var(--s-surface)] border border-[var(--s-border)] space-y-2"
              >
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={item.period}
                    aria-label={`${t.labels.expPeriod} ${idx + 1}`}
                    placeholder="2024 - Present"
                    onChange={(e) => {
                      const next = config.experienceTimeline.items.map((row) =>
                        row.id === item.id ? { ...row, period: e.target.value } : row
                      );
                      onChange({
                        ...config,
                        experienceTimeline: { ...config.experienceTimeline, items: next },
                      });
                    }}
                    className="studio-input font-mono text-xs"
                  />
                  <button
                    type="button"
                    aria-label={`Delete experience ${idx + 1}`}
                    onClick={() => {
                      const next = config.experienceTimeline.items.filter(
                        (row) => row.id !== item.id
                      );
                      onChange({
                        ...config,
                        experienceTimeline: { ...config.experienceTimeline, items: next },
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
                    value={item.role}
                    aria-label={`${t.labels.expRole} ${idx + 1}`}
                    placeholder={t.labels.expRole}
                    onChange={(e) => {
                      const next = config.experienceTimeline.items.map((row) =>
                        row.id === item.id ? { ...row, role: e.target.value } : row
                      );
                      onChange({
                        ...config,
                        experienceTimeline: { ...config.experienceTimeline, items: next },
                      });
                    }}
                    className="studio-input text-xs font-semibold"
                  />
                  <input
                    type="text"
                    value={item.org}
                    aria-label={`${t.labels.expOrg} ${idx + 1}`}
                    placeholder={t.labels.expOrg}
                    onChange={(e) => {
                      const next = config.experienceTimeline.items.map((row) =>
                        row.id === item.id ? { ...row, org: e.target.value } : row
                      );
                      onChange({
                        ...config,
                        experienceTimeline: { ...config.experienceTimeline, items: next },
                      });
                    }}
                    className="studio-input text-xs"
                  />
                </div>

                <input
                  type="text"
                  value={item.summary}
                  aria-label={`${t.labels.expSummary} ${idx + 1}`}
                  placeholder={t.labels.expSummary}
                  onChange={(e) => {
                    const next = config.experienceTimeline.items.map((row) =>
                      row.id === item.id ? { ...row, summary: e.target.value } : row
                    );
                    onChange({
                      ...config,
                      experienceTimeline: { ...config.experienceTimeline, items: next },
                    });
                  }}
                  className="studio-input text-xs"
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export function AccordionEditor({ config, lang, onChange }: BlockEditorProps) {
  const t = getCopy(lang);
  const enabled = config.enabledSections.accordion;

  const addItem = () => {
    onChange({
      ...config,
      enabledSections: { ...config.enabledSections, accordion: true },
      accordion: {
        ...config.accordion,
        items: [
          ...config.accordion.items,
          {
            id: `acc-${Date.now()}`,
            title: 'FAQ Item',
            body: 'Write details revealed when visitors click this row.',
            defaultOpen: false,
          },
        ],
      },
    });
  };

  return (
    <section className="space-y-3 pb-4 border-b border-[var(--s-border)]">
      <SectionToggleBar
        label={t.sectionNames.accordion}
        checked={enabled}
        onToggle={(next) =>
          onChange({
            ...config,
            enabledSections: { ...config.enabledSections, accordion: next },
          })
        }
      />

      {enabled && (
        <div className="space-y-3">
          <div className="flex items-end gap-2">
            <div className="flex-1 space-y-1">
              <label htmlFor="acc-heading" className="block text-xs text-[var(--s-muted)]">
                {t.labels.sectionHeading}
              </label>
              <input
                id="acc-heading"
                type="text"
                value={config.accordion.heading}
                onChange={(e) =>
                  onChange({
                    ...config,
                    accordion: { ...config.accordion, heading: e.target.value },
                  })
                }
                className="studio-input text-xs"
              />
            </div>
            <button
              type="button"
              onClick={addItem}
              className="inline-flex items-center gap-1 h-9 px-2.5 shrink-0 rounded-md border border-[var(--s-border)] bg-[var(--s-control)] hover:bg-[var(--s-control-hover)] text-xs font-medium text-[var(--s-ink)]"
            >
              <IconPlus size={13} />
              <span>{t.actions.addAccordion}</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {config.accordion.items.map((item, idx) => (
              <div
                key={item.id}
                className="p-3 rounded-lg bg-[var(--s-surface)] border border-[var(--s-border)] space-y-2"
              >
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={item.title}
                    aria-label={`${t.labels.accSummary} ${idx + 1}`}
                    placeholder={t.labels.accSummary}
                    onChange={(e) => {
                      const next = config.accordion.items.map((row) =>
                        row.id === item.id ? { ...row, title: e.target.value } : row
                      );
                      onChange({
                        ...config,
                        accordion: { ...config.accordion, items: next },
                      });
                    }}
                    className="studio-input text-xs font-semibold"
                  />
                  <button
                    type="button"
                    aria-label={`Delete accordion ${idx + 1}`}
                    onClick={() => {
                      const next = config.accordion.items.filter((row) => row.id !== item.id);
                      onChange({
                        ...config,
                        accordion: { ...config.accordion, items: next },
                      });
                    }}
                    className="w-9 h-9 shrink-0 rounded-md border border-[var(--s-border)] bg-[var(--s-panel)] hover:text-[var(--s-danger)] inline-flex items-center justify-center text-[var(--s-muted)]"
                  >
                    <IconTrash size={14} />
                  </button>
                </div>

                <textarea
                  rows={3}
                  value={item.body}
                  aria-label={`${t.labels.accBody} ${idx + 1}`}
                  placeholder={t.labels.accBody}
                  onChange={(e) => {
                    const next = config.accordion.items.map((row) =>
                      row.id === item.id ? { ...row, body: e.target.value } : row
                    );
                    onChange({
                      ...config,
                      accordion: { ...config.accordion, items: next },
                    });
                  }}
                  className="studio-input font-mono text-xs resize-y"
                />

                <label className="inline-flex items-center gap-2 text-xs text-[var(--s-muted)]">
                  <input
                    type="checkbox"
                    checked={item.defaultOpen}
                    onChange={(e) => {
                      const next = config.accordion.items.map((row) =>
                        row.id === item.id ? { ...row, defaultOpen: e.target.checked } : row
                      );
                      onChange({
                        ...config,
                        accordion: { ...config.accordion, items: next },
                      });
                    }}
                    className="w-4 h-4 accent-[#c2410c]"
                  />
                  <span>{t.labels.accDefaultOpen}</span>
                </label>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export function CustomBadgesEditor({ config, lang, onChange }: BlockEditorProps) {
  const t = getCopy(lang);
  const enabled = config.enabledSections.customBadges;

  const addBadge = () => {
    onChange({
      ...config,
      enabledSections: { ...config.enabledSections, customBadges: true },
      customBadges: {
        ...config.customBadges,
        items: [
          ...config.customBadges.items,
          {
            id: `badge-${Date.now()}`,
            label: 'Role',
            message: 'Developer',
            color: config.theme.primary,
            logo: '',
            url: '',
            style: 'flat-square',
          },
        ],
      },
    });
  };

  return (
    <section className="space-y-3 pt-4 border-t border-[var(--s-border)]">
      <SectionToggleBar
        label={t.sectionNames.customBadges}
        checked={enabled}
        onToggle={(next) =>
          onChange({
            ...config,
            enabledSections: { ...config.enabledSections, customBadges: next },
          })
        }
      />

      {enabled && (
        <div className="space-y-3">
          <div className="flex items-end gap-2">
            <div className="flex-1 space-y-1">
              <label htmlFor="badges-heading" className="block text-xs text-[var(--s-muted)]">
                {t.labels.sectionHeading}
              </label>
              <input
                id="badges-heading"
                type="text"
                value={config.customBadges.heading}
                onChange={(e) =>
                  onChange({
                    ...config,
                    customBadges: { ...config.customBadges, heading: e.target.value },
                  })
                }
                className="studio-input text-xs"
              />
            </div>
            <button
              type="button"
              onClick={addBadge}
              className="inline-flex items-center gap-1 h-9 px-2.5 shrink-0 rounded-md border border-[var(--s-border)] bg-[var(--s-control)] hover:bg-[var(--s-control-hover)] text-xs font-medium text-[var(--s-ink)]"
            >
              <IconPlus size={13} />
              <span>{t.actions.addBadge}</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {config.customBadges.items.map((badge, idx) => {
              const safeColor = `#${sanitizeHex(badge.color, config.theme.primary)}`;
              const hasBadUrl = Boolean(badge.url.trim()) && !normalizeUrl(badge.url);
              return (
                <div
                  key={badge.id}
                  className="p-3 rounded-lg bg-[var(--s-surface)] border border-[var(--s-border)] space-y-2"
                >
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={badge.label}
                      aria-label={`${t.labels.badgeLabel} ${idx + 1}`}
                      placeholder={t.labels.badgeLabel}
                      onChange={(e) => {
                        const next = config.customBadges.items.map((row) =>
                          row.id === badge.id ? { ...row, label: e.target.value } : row
                        );
                        onChange({
                          ...config,
                          customBadges: { ...config.customBadges, items: next },
                        });
                      }}
                      className="studio-input text-xs"
                    />
                    <input
                      type="text"
                      value={badge.message}
                      aria-label={`${t.labels.badgeMessage} ${idx + 1}`}
                      placeholder={t.labels.badgeMessage}
                      onChange={(e) => {
                        const next = config.customBadges.items.map((row) =>
                          row.id === badge.id ? { ...row, message: e.target.value } : row
                        );
                        onChange({
                          ...config,
                          customBadges: { ...config.customBadges, items: next },
                        });
                      }}
                      className="studio-input text-xs font-semibold"
                    />
                    <button
                      type="button"
                      aria-label={`Delete badge ${idx + 1}`}
                      onClick={() => {
                        const next = config.customBadges.items.filter((row) => row.id !== badge.id);
                        onChange({
                          ...config,
                          customBadges: { ...config.customBadges, items: next },
                        });
                      }}
                      className="w-9 h-9 shrink-0 rounded-md border border-[var(--s-border)] bg-[var(--s-panel)] hover:text-[var(--s-danger)] inline-flex items-center justify-center text-[var(--s-muted)]"
                    >
                      <IconTrash size={14} />
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <label className="flex items-center gap-1.5 px-2 rounded-md bg-[var(--s-control)] border border-[var(--s-border)] h-9">
                      <input
                        type="color"
                        value={safeColor}
                        aria-label={`${t.labels.badgeColor} ${idx + 1}`}
                        onChange={(e) => {
                          const next = config.customBadges.items.map((row) =>
                            row.id === badge.id
                              ? { ...row, color: sanitizeHex(e.target.value, config.theme.primary) }
                              : row
                          );
                          onChange({
                            ...config,
                            customBadges: { ...config.customBadges, items: next },
                          });
                        }}
                        className="w-5 h-5 rounded border-0 bg-transparent p-0 shrink-0"
                      />
                      <span className="font-mono text-[11px] text-[var(--s-ink)] truncate">
                        {safeColor}
                      </span>
                    </label>
                    <input
                      type="text"
                      value={badge.logo}
                      aria-label={`${t.labels.badgeLogo} ${idx + 1}`}
                      placeholder={t.labels.badgeLogo}
                      onChange={(e) => {
                        const next = config.customBadges.items.map((row) =>
                          row.id === badge.id ? { ...row, logo: e.target.value } : row
                        );
                        onChange({
                          ...config,
                          customBadges: { ...config.customBadges, items: next },
                        });
                      }}
                      className="studio-input font-mono text-xs"
                    />
                    <select
                      value={badge.style}
                      aria-label={`${t.labels.badgeStyle} ${idx + 1}`}
                      onChange={(e) => {
                        const next = config.customBadges.items.map((row) =>
                          row.id === badge.id
                            ? { ...row, style: e.target.value as SocialBadgeStyle }
                            : row
                        );
                        onChange({
                          ...config,
                          customBadges: { ...config.customBadges, items: next },
                        });
                      }}
                      className="studio-input font-mono text-[11px] px-1.5"
                    >
                      {BADGE_STYLES.map((style) => (
                        <option key={style} value={style}>
                          {style}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <input
                      type="url"
                      value={badge.url}
                      aria-label={`${t.labels.badgeUrl} ${idx + 1}`}
                      aria-invalid={hasBadUrl || undefined}
                      placeholder={t.labels.badgeUrl}
                      onChange={(e) => {
                        const next = config.customBadges.items.map((row) =>
                          row.id === badge.id ? { ...row, url: e.target.value } : row
                        );
                        onChange({
                          ...config,
                          customBadges: { ...config.customBadges, items: next },
                        });
                      }}
                      className="studio-input font-mono text-xs"
                    />
                    {hasBadUrl && (
                      <p role="alert" className="text-xs text-[var(--s-danger)]">
                        {t.labels.badgeUrlInvalid}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}

const SUPPORT_FIELDS: Array<{
  key: Exclude<keyof SupportLinksConfig, 'heading'>;
  label: string;
  placeholder: string;
}> = [
  { key: 'saweria', label: 'Saweria', placeholder: 'username / saweria.co/username' },
  { key: 'trakteer', label: 'Trakteer', placeholder: 'username / trakteer.id/username' },
  { key: 'kofi', label: 'Ko-fi', placeholder: 'username / ko-fi.com/username' },
  { key: 'buyMeACoffee', label: 'Buy Me a Coffee', placeholder: 'username' },
  { key: 'githubSponsors', label: 'GitHub Sponsors', placeholder: 'username' },
];

export function SupportLinksEditor({ config, lang, onChange }: BlockEditorProps) {
  const t = getCopy(lang);
  const enabled = config.enabledSections.supportLinks;

  return (
    <section className="space-y-3 pt-4 border-t border-[var(--s-border)]">
      <SectionToggleBar
        label={t.sectionNames.supportLinks}
        checked={enabled}
        onToggle={(next) =>
          onChange({
            ...config,
            enabledSections: { ...config.enabledSections, supportLinks: next },
          })
        }
      />

      {enabled && (
        <div className="space-y-2.5">
          <div className="space-y-1">
            <label htmlFor="support-heading" className="block text-xs text-[var(--s-muted)]">
              {t.labels.sectionHeading}
            </label>
            <input
              id="support-heading"
              type="text"
              value={config.supportLinks.heading}
              onChange={(e) =>
                onChange({
                  ...config,
                  supportLinks: { ...config.supportLinks, heading: e.target.value },
                })
              }
              className="studio-input text-xs"
            />
          </div>

          {SUPPORT_FIELDS.map((field) => (
            <div key={field.key} className="space-y-1">
              <label
                htmlFor={`support-${field.key}`}
                className="block text-xs font-medium text-[var(--s-ink)]"
              >
                {field.label}
              </label>
              <input
                id={`support-${field.key}`}
                type="text"
                value={config.supportLinks[field.key]}
                placeholder={field.placeholder}
                onChange={(e) =>
                  onChange({
                    ...config,
                    supportLinks: { ...config.supportLinks, [field.key]: e.target.value },
                  })
                }
                className="studio-input font-mono text-xs"
              />
            </div>
          ))}

          <p className="text-xs text-[var(--s-muted)] leading-relaxed">{t.labels.supportHint}</p>
        </div>
      )}
    </section>
  );
}
