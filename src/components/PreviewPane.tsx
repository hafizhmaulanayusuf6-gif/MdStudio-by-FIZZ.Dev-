import { useEffect, useState, type ReactNode } from 'react';
import { TECH_MAP } from '../data/techCatalog';
import { getCopy } from '../i18n/translations';
import type { Lang, ProfileConfig, SectionId } from '../types/profile';
import {
  buildFooterBannerUrl,
  buildHeaderBannerUrl,
  buildSocialLinks,
  buildStatsCardUrl,
  buildStreakUrl,
  buildTopLangsUrl,
  buildTypingSvgUrl,
  escapeShieldsSegment,
} from '../utils/markdownGenerator';
import { IconCheck, IconCode, IconCopy, IconDownload, IconEye, IconMoon, IconSun } from './Icons';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  height?: number;
  fallbackTitle: string;
  fallbackNote?: string;
}

function SmartImage({
  src,
  alt,
  className = '',
  height,
  fallbackTitle,
  fallbackNote,
}: SmartImageProps) {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading');

  useEffect(() => {
    setStatus('loading');
  }, [src]);

  if (status === 'error') {
    return (
      <div
        className="inline-flex flex-col items-center justify-center text-center px-4 py-3 rounded-md border border-dashed border-[#30363d] bg-[#161b22]/60 text-xs text-[#8b949e] max-w-full"
        style={height ? { minHeight: Math.min(height, 150) } : undefined}
      >
        <span className="font-semibold text-[#e6edf3]">{fallbackTitle}</span>
        {fallbackNote && <span className="mt-1 max-w-xs leading-relaxed">{fallbackNote}</span>}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      height={height}
      onLoad={() => setStatus('loaded')}
      onError={() => setStatus('error')}
      className={`${className} ${status === 'loading' ? 'opacity-60' : 'opacity-100'} transition-opacity`}
    />
  );
}

/** Safely renders simple Markdown inline tokens (**bold**, *italic*, `code`) without raw HTML injection. */
function renderInlineMarkdown(text: string): ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith('**') && token.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith('*') && token.endsWith('*')) {
      return <em key={idx}>{token.slice(1, -1)}</em>;
    }
    if (token.startsWith('`') && token.endsWith('`')) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded bg-black/15 dark:bg-white/10 font-mono text-[0.85em]"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    return <span key={idx}>{token}</span>;
  });
}

interface PreviewPaneProps {
  config: ProfileConfig;
  markdown: string;
  lang: Lang;
  copiedMd: boolean;
  onCopyMd: () => void;
  onDownloadMd: () => void;
  onOpenGuide: (tab: 'stats' | 'snake') => void;
}

export function PreviewPane({
  config,
  markdown,
  lang,
  copiedMd,
  onCopyMd,
  onDownloadMd,
  onOpenGuide,
}: PreviewPaneProps) {
  const t = getCopy(lang);
  const [paneMode, setPaneMode] = useState<'preview' | 'code'>('preview');
  const [ghMode, setGhMode] = useState<'dark' | 'light'>('dark');

  const activeSections = config.sectionOrder.filter((id) => config.enabledSections[id]);
  const alignCls = config.theme.alignment === 'center' ? 'text-center items-center' : 'text-left items-start';
  const justifyCls = config.theme.alignment === 'center' ? 'justify-center' : 'justify-start';
  const user = config.identity.githubUsername.trim() || 'octocat';

  const renderPreviewSection = (id: SectionId) => {
    switch (id) {
      case 'header': {
        if (config.identity.bannerStyle === 'none') return null;
        return (
          <div className="w-full overflow-hidden rounded-md">
            <SmartImage
              src={buildHeaderBannerUrl(config)}
              alt={config.identity.displayName || user}
              className="w-full h-auto block"
              fallbackTitle={config.identity.displayName || user}
              fallbackNote={config.identity.subtitle}
            />
          </div>
        );
      }

      case 'typingAndBadges': {
        return (
          <div className={`flex flex-col gap-3 ${alignCls}`}>
            <SmartImage
              src={buildTypingSvgUrl(config)}
              alt="Typing animation"
              className="max-w-full h-auto"
              fallbackTitle={config.identity.typingLines[0] || 'Developer'}
            />
            {(config.identity.showViewsBadge || config.identity.showFollowersBadge) && (
              <div className={`flex flex-wrap gap-2 ${justifyCls}`}>
                {config.identity.showViewsBadge && (
                  <img
                    src={`https://komarev.com/ghpvc/?username=${encodeURIComponent(user)}&label=Views&color=${config.theme.primary}&style=flat-square`}
                    alt="Profile Views"
                    height={20}
                    className="h-5"
                  />
                )}
                {config.identity.showFollowersBadge && (
                  <img
                    src={`https://img.shields.io/github/followers/${encodeURIComponent(user)}?label=Followers&style=flat-square&color=${config.theme.primary}&labelColor=161b22`}
                    alt="Followers"
                    height={20}
                    className="h-5"
                  />
                )}
              </div>
            )}
          </div>
        );
      }

      case 'about': {
        const paras = config.about.paragraphs.filter((p) => p.trim());
        const bullets = config.about.bullets.filter((b) => b.trim());
        if (paras.length === 0 && bullets.length === 0) return null;
        return (
          <div className="space-y-3 text-sm leading-relaxed">
            <h3 className="text-lg font-semibold">{config.about.heading || 'About Me'}</h3>
            {(config.about.style === 'paragraphs' || config.about.style === 'both') &&
              paras.map((p, i) => <p key={i}>{renderInlineMarkdown(p)}</p>)}
            {(config.about.style === 'bullets' || config.about.style === 'both') &&
              bullets.length > 0 && (
                <ul className="list-disc pl-5 space-y-1">
                  {bullets.map((b, i) => (
                    <li key={i}>{renderInlineMarkdown(b)}</li>
                  ))}
                </ul>
              )}
          </div>
        );
      }

      case 'techStack': {
        const allIcons = config.techStack.categories.flatMap((c) => c.icons).filter(Boolean);
        if (allIcons.length === 0) return null;
        const unique = Array.from(new Set(allIcons));
        const layout = config.techStack.layout;

        return (
          <div className={`flex flex-col gap-4 ${alignCls}`}>
            <h3 className="text-lg font-semibold">{config.techStack.heading || 'Tech Stack'}</h3>

            {layout === 'skillicons-grid' && (
              <SmartImage
                src={`https://skillicons.dev/icons?i=${unique.join(',')}&perline=${config.techStack.perLine}&theme=${ghMode}`}
                alt="Tech Stack"
                className="max-w-full h-auto"
                fallbackTitle="Tech Stack Icons"
              />
            )}

            {layout === 'skillicons-categorized' &&
              config.techStack.categories
                .filter((c) => c.icons.length > 0)
                .map((cat) => (
                  <div key={cat.id} className={`flex flex-col gap-2 ${alignCls}`}>
                    <span className="text-xs font-semibold opacity-85">{cat.title}</span>
                    <SmartImage
                      src={`https://skillicons.dev/icons?i=${cat.icons.join(',')}&theme=${ghMode}`}
                      alt={cat.title}
                      className="max-w-full h-auto"
                      fallbackTitle={cat.title}
                    />
                  </div>
                ))}

            {(layout === 'shields-flat' || layout === 'shields-badge') && (
              <div className={`flex flex-wrap gap-1.5 ${justifyCls}`}>
                {unique.map((iconId) => {
                  const meta = TECH_MAP[iconId];
                  const label = meta ? meta.label : iconId;
                  const color = meta ? meta.color : '161b22';
                  const logo = meta ? meta.shieldLogo : iconId;
                  const styleParam = layout === 'shields-badge' ? 'for-the-badge' : 'flat-square';
                  return (
                    <img
                      key={iconId}
                      src={`https://img.shields.io/badge/${escapeShieldsSegment(label)}-${color}?style=${styleParam}&logo=${logo}&logoColor=white`}
                      alt={label}
                      className={layout === 'shields-badge' ? 'h-7' : 'h-6'}
                    />
                  );
                })}
              </div>
            )}
          </div>
        );
      }

      case 'focusTable': {
        const cols = config.focusTable.columns.filter(
          (c) => c.title.trim() || c.items.some((i) => i.trim())
        );
        if (cols.length === 0) return null;
        return (
          <div className={`flex flex-col gap-3 ${alignCls}`}>
            <h3 className="text-lg font-semibold">{config.focusTable.heading || 'What I Focus On'}</h3>
            <div className="w-full overflow-x-auto">
              <table
                className={`gh-table text-xs border-collapse ${
                  config.theme.alignment === 'center' ? 'mx-auto' : ''
                }`}
              >
                <thead>
                  <tr>
                    {cols.map((col) => (
                      <th key={col.id} className="px-4 py-2.5 font-semibold min-w-[130px] text-center">
                        {col.title}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    {cols.map((col) => (
                      <td key={col.id} className="px-4 py-2.5 align-top text-center leading-6">
                        {col.items
                          .filter((i) => i.trim())
                          .map((item, idx) => (
                            <div key={idx}>{item}</div>
                          ))}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        );
      }

      case 'githubStats': {
        const { showStatsCard, showTopLangs, showStreak, cardHeight } = config.stats;
        if (!showStatsCard && !showTopLangs && !showStreak) return null;
        return (
          <div className={`flex flex-col gap-3 ${alignCls}`}>
            <h3 className="text-lg font-semibold">{config.stats.heading || 'GitHub Stats'}</h3>

            {(showStatsCard || showTopLangs) && (
              <div className={`flex flex-wrap gap-2.5 ${justifyCls}`}>
                {showStatsCard && (
                  <SmartImage
                    src={buildStatsCardUrl(config, ghMode)}
                    alt={`${user} GitHub Stats`}
                    height={cardHeight}
                    className="max-w-full rounded"
                    fallbackTitle="GitHub Stats Card"
                    fallbackNote={t.labels.statsFallbackHint}
                  />
                )}
                {showTopLangs && (
                  <SmartImage
                    src={buildTopLangsUrl(config, ghMode)}
                    alt="Most Used Languages"
                    height={cardHeight}
                    className="max-w-full rounded"
                    fallbackTitle="Most Used Languages"
                    fallbackNote={t.labels.statsFallbackHint}
                  />
                )}
              </div>
            )}

            {showStreak && (
              <div className={`flex ${justifyCls} w-full`}>
                <SmartImage
                  src={buildStreakUrl(config, ghMode)}
                  alt="GitHub Streak"
                  height={cardHeight}
                  className="max-w-full rounded"
                  fallbackTitle="GitHub Streak"
                />
              </div>
            )}

            {!config.stats.customStatsBaseUrl.trim() && (
              <button
                type="button"
                onClick={() => onOpenGuide('stats')}
                className="text-xs text-[#FB923C] hover:underline"
              >
                {t.labels.statsFallbackHint}
              </button>
            )}
          </div>
        );
      }

      case 'snake': {
        const encoded = encodeURIComponent(user);
        const snakeUrl =
          ghMode === 'dark'
            ? `https://raw.githubusercontent.com/${encoded}/${encoded}/output/github-contribution-grid-snake-dark.svg`
            : `https://raw.githubusercontent.com/${encoded}/${encoded}/output/github-contribution-grid-snake.svg`;
        return (
          <div className={`flex flex-col gap-2 ${alignCls}`}>
            <SmartImage
              src={snakeUrl}
              alt="Contribution snake animation"
              className="max-w-full h-auto"
              fallbackTitle={t.sectionNames.snake}
              fallbackNote={t.labels.snakePreviewNote}
            />
          </div>
        );
      }

      case 'socials': {
        const links = buildSocialLinks(config);
        if (links.length === 0) return null;
        return (
          <div className={`flex flex-col gap-3 ${alignCls}`}>
            <h3 className="text-lg font-semibold">{config.socials.heading || 'Reach Me'}</h3>
            <div className={`flex flex-wrap gap-2 ${justifyCls}`}>
              {links.map((item) => (
                <a
                  key={item.key}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block hover:opacity-90 transition-opacity"
                >
                  <img src={item.badgeUrl} alt={item.alt} className="h-6" />
                </a>
              ))}
            </div>
          </div>
        );
      }

      case 'quote': {
        const text = config.quote.text.trim();
        if (!text) return null;
        if (config.quote.style === 'italic') {
          return (
            <div className={config.theme.alignment === 'center' ? 'text-center' : 'text-left'}>
              <p className="text-xs italic opacity-80">"{text}"</p>
            </div>
          );
        }
        return (
          <pre
            className={`rounded-md p-3.5 text-xs font-mono overflow-x-auto border ${
              ghMode === 'dark'
                ? 'bg-[#161b22] border-[#30363d] text-[#e6edf3]'
                : 'bg-[#f6f8fa] border-[#d0d7de] text-[#1f2328]'
            }`}
          >
            {text}
          </pre>
        );
      }

      case 'footer': {
        if (config.identity.footerStyle === 'none') return null;
        return (
          <div className="w-full overflow-hidden rounded-md pt-2">
            <SmartImage
              src={buildFooterBannerUrl(config)}
              alt=""
              className="w-full h-auto block"
              fallbackTitle="Footer Banner"
            />
          </div>
        );
      }

      default:
        return null;
    }
  };

  return (
    <main className="flex-1 flex flex-col bg-[#0C0D10] lg:h-[calc(100dvh-3.5rem)] min-w-0">
      {/* Preview Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-[#13151B] border-b border-[#262A34] shrink-0">
        <div
          className="inline-flex bg-[#0C0D10] p-0.5 rounded-md border border-[#262A34]"
          role="tablist"
          aria-label="Output mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={paneMode === 'preview'}
            onClick={() => setPaneMode('preview')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-colors ${
              paneMode === 'preview'
                ? 'bg-[#1F232D] text-[#F3F4F6]'
                : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
            }`}
          >
            <IconEye size={14} />
            <span>{t.actions.livePreview}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={paneMode === 'code'}
            onClick={() => setPaneMode('code')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-colors ${
              paneMode === 'code'
                ? 'bg-[#1F232D] text-[#F3F4F6]'
                : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
            }`}
          >
            <IconCode size={14} />
            <span>{t.actions.rawCode}</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden sm:inline text-xs font-mono text-[#9CA3AF]">
            {markdown.length} chars
          </span>

          {paneMode === 'preview' && (
            <button
              type="button"
              onClick={() => setGhMode((m) => (m === 'dark' ? 'light' : 'dark'))}
              className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md border border-[#262A34] bg-[#1A1D25] hover:bg-[#232732] text-xs font-medium text-[#E5E7EB]"
            >
              {ghMode === 'dark' ? <IconMoon size={13} /> : <IconSun size={13} />}
              <span>{ghMode === 'dark' ? t.labels.previewDark : t.labels.previewLight}</span>
            </button>
          )}
        </div>
      </div>

      {/* Preview / Code Canvas */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-6">
        {paneMode === 'preview' ? (
          <div
            className={`max-w-4xl mx-auto rounded-xl border overflow-hidden transition-colors ${
              ghMode === 'dark' ? 'gh-preview-dark' : 'gh-preview-light'
            }`}
          >
            {/* Simulated GitHub File Header */}
            <div
              className={`px-4 py-2.5 border-b text-xs font-mono flex items-center justify-between ${
                ghMode === 'dark'
                  ? 'border-[#30363d] text-[#8b949e]'
                  : 'border-[#d0d7de] text-[#57606a]'
              }`}
            >
              <span>
                {user} / <strong className={ghMode === 'dark' ? 'text-[#e6edf3]' : 'text-[#1f2328]'}>README</strong>.md
              </span>
              <span>{activeSections.length} sections</span>
            </div>

            {/* Rendered README Sections */}
            <div className="p-4 sm:p-8 space-y-6">
              {activeSections.length === 0 ? (
                <div className="py-12 text-center text-sm opacity-75">
                  {t.labels.emptyPreview}
                </div>
              ) : (
                activeSections.map((id, idx) => {
                  const content = renderPreviewSection(id);
                  if (!content) return null;
                  const prev = activeSections[idx - 1];
                  const showHr =
                    idx > 0 &&
                    prev !== 'header' &&
                    id !== 'footer' &&
                    id !== 'quote' &&
                    !(prev === 'githubStats' && id === 'snake');
                  return (
                    <div key={id} className="space-y-6">
                      {showHr && <hr className="gh-hr border-t" />}
                      {content}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto rounded-xl border border-[#262A34] bg-[#13151B] overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#262A34]">
              <span className="text-xs font-mono text-[#9CA3AF]">README.md</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onDownloadMd}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-[#262A34] bg-[#1A1D25] hover:bg-[#232732] text-xs font-medium text-[#E5E7EB]"
                >
                  <IconDownload size={13} />
                  <span>{t.actions.downloadMd}</span>
                </button>
                <button
                  type="button"
                  onClick={onCopyMd}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#D94E07] hover:bg-[#EA580C] text-xs font-semibold text-white"
                >
                  {copiedMd ? <IconCheck size={13} /> : <IconCopy size={13} />}
                  <span>{copiedMd ? t.actions.copied : t.actions.copyMd}</span>
                </button>
              </div>
            </div>
            <pre className="p-4 text-xs font-mono text-[#E5E7EB] overflow-x-auto leading-relaxed whitespace-pre-wrap break-all">
              <code>{markdown}</code>
            </pre>
          </div>
        )}
      </div>
    </main>
  );
}
