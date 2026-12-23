import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { TECH_MAP } from '../data/techCatalog.ts';
import { getCopy } from '../i18n/translations.ts';
import type { CalloutAlertKind, Lang, ProfileConfig, SectionId } from '../types/profile.ts';
import {
  bannerSvgToDataUrl,
  generateFooterBannerSvg,
  generateHeaderBannerSvg,
} from '../utils/bannerSvg.ts';
import { generateHeroCardSvg, svgToDataUrl } from '../utils/heroCardSvg.ts';
import {
  buildActivityGraphUrl,
  buildCustomBadges,
  buildRepoPinUrl,
  buildSocialLinks,
  buildStatsCardUrl,
  buildStreakUrl,
  buildSupportLinks,
  buildTopLangsUrl,
  buildTypingSvgUrl,
  escapeShieldsSegment,
  normalizeUrl,
} from '../utils/markdownGenerator.ts';
import { triggerTextDownload } from '../utils/persistence.ts';
import { IconCheck, IconCode, IconCopy, IconDownload, IconEye, IconMoon, IconSun } from './Icons.tsx';

const CALLOUT_STYLES: Record<
  CalloutAlertKind,
  { darkBorder: string; darkText: string; lightBorder: string; lightText: string; path: string }
> = {
  NOTE: {
    darkBorder: '#4493f8',
    darkText: '#4493f8',
    lightBorder: '#0969da',
    lightText: '#0969da',
    path: 'M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm0 3.5a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8Zm-1 3.5h2v4h-2v-4Z',
  },
  TIP: {
    darkBorder: '#3fb950',
    darkText: '#3fb950',
    lightBorder: '#1a7f37',
    lightText: '#1a7f37',
    path: 'M10 2.5a5 5 0 0 0-3 9c.5.4.8 1 .9 1.6l.1.4h4l.1-.4c.1-.6.4-1.2.9-1.6a5 5 0 0 0-3-9Zm-1.8 12.5h3.6v1.2a1.2 1.2 0 0 1-1.2 1.2H9.4a1.2 1.2 0 0 1-1.2-1.2V15Z',
  },
  IMPORTANT: {
    darkBorder: '#ab7df8',
    darkText: '#ab7df8',
    lightBorder: '#8250df',
    lightText: '#8250df',
    path: 'M4 3.5h12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H8.5L5 16.5v-3H4a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1Zm5.2 2.5h1.6v4.2H9.2V6Zm0 5.3h1.6v1.5H9.2v-1.5Z',
  },
  WARNING: {
    darkBorder: '#d29922',
    darkText: '#d29922',
    lightBorder: '#9a6700',
    lightText: '#9a6700',
    path: 'M10 2.8 17.5 16a.8.8 0 0 1-.7 1.2H3.2a.8.8 0 0 1-.7-1.2L10 2.8Zm-.8 4.7v4h1.6v-4H9.2Zm0 5.2v1.6h1.6v-1.6H9.2Z',
  },
  CAUTION: {
    darkBorder: '#f85149',
    darkText: '#f85149',
    lightBorder: '#cf222e',
    lightText: '#cf222e',
    path: 'M6.8 2.8h6.4l4 4v6.4l-4 4H6.8l-4-4V6.8l4-4Zm2.4 3.7v4.3h1.6V6.5H9.2Zm0 5.5v1.6h1.6V12H9.2Z',
  },
};

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  height?: number;
  fallbackTitle: string;
  fallbackNote?: string;
  retryLabel?: string;
}

function appendRetryParam(rawUrl: string, attempt: number): string {
  if (attempt <= 0 || !/^https?:\/\//i.test(rawUrl)) return rawUrl;
  const sep = rawUrl.includes('?') ? '&' : '?';
  return `${rawUrl}${sep}_r=${attempt}`;
}

function SmartImage({
  src,
  alt,
  className = '',
  height,
  fallbackTitle,
  fallbackNote,
  retryLabel = 'Retry',
}: SmartImageProps) {
  const [debouncedSrc, setDebouncedSrc] = useState(src);
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading');
  const [attempt, setAttempt] = useState(0);
  const retryTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!/^https?:\/\//i.test(src) || src === debouncedSrc) {
      setDebouncedSrc(src);
      return;
    }
    const timer = window.setTimeout(() => {
      setDebouncedSrc(src);
    }, 320);
    return () => window.clearTimeout(timer);
  }, [src, debouncedSrc]);

  useEffect(() => {
    if (retryTimerRef.current !== null) {
      window.clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }
    setStatus('loading');
    setAttempt(0);
    return () => {
      if (retryTimerRef.current !== null) {
        window.clearTimeout(retryTimerRef.current);
        retryTimerRef.current = null;
      }
    };
  }, [debouncedSrc]);

  const effectiveSrc = appendRetryParam(debouncedSrc, attempt);

  const handleError = () => {
    if (attempt === 0 && /^https?:\/\//i.test(debouncedSrc)) {
      retryTimerRef.current = window.setTimeout(() => {
        retryTimerRef.current = null;
        setAttempt(1);
        setStatus('loading');
      }, 1200);
      return;
    }
    setStatus('error');
  };

  if (status === 'error') {
    return (
      <div
        className="inline-flex flex-col items-center justify-center text-center px-4 py-3 rounded-md border border-dashed border-[#30363d] bg-[#161b22]/60 text-xs text-[#8b949e] max-w-full gap-1.5"
        style={height ? { minHeight: Math.min(height, 150) } : undefined}
      >
        <span className="font-semibold text-[#e6edf3]">{fallbackTitle}</span>
        {fallbackNote && <span className="max-w-xs leading-relaxed">{fallbackNote}</span>}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setStatus('loading');
            setAttempt((n) => n + 1);
          }}
          className="mt-0.5 px-2.5 py-1 rounded border border-[#30363d] bg-[#21262d] text-[#e6edf3] hover:bg-[#30363d] text-[11px] font-medium transition-colors"
        >
          {retryLabel}
        </button>
      </div>
    );
  }

  return (
    <img
      src={effectiveSrc}
      alt={alt}
      height={height}
      onLoad={() => setStatus('loaded')}
      onError={handleError}
      className={`${className} ${status === 'loading' ? 'opacity-65' : 'opacity-100'} transition-opacity`}
    />
  );
}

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
          className="px-1.5 py-0.5 rounded bg-black/15 font-mono text-[0.85em]"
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
  onDownloadHeroPng: () => void;
  onDownloadHeroSvg: () => void;
  onOpenGuide: (tab: 'hero' | 'stats' | 'snake') => void;
  onFocusSection: (sectionId: SectionId) => void;
}

export function PreviewPane({
  config,
  markdown,
  lang,
  copiedMd,
  onCopyMd,
  onDownloadMd,
  onDownloadHeroPng,
  onDownloadHeroSvg,
  onOpenGuide,
  onFocusSection,
}: PreviewPaneProps) {
  const t = getCopy(lang);
  const [paneMode, setPaneMode] = useState<'preview' | 'code'>('preview');
  const [ghMode, setGhMode] = useState<'dark' | 'light'>('dark');

  const heroCardDataUrl = useMemo(() => {
    if (config.identity.headerMode !== 'hero-card') return '';
    return svgToDataUrl(generateHeroCardSvg(config));
  }, [
    config.identity.headerMode,
    config.identity.displayName,
    config.identity.githubUsername,
    config.heroCard,
    config.theme,
    config.techStack.categories,
  ]);

  const headerBannerSvg = useMemo(() => {
    if (config.identity.headerMode !== 'capsule' || config.identity.bannerStyle === 'none') {
      return '';
    }
    return generateHeaderBannerSvg(config);
  }, [
    config.identity.headerMode,
    config.identity.bannerStyle,
    config.identity.bannerHeight,
    config.identity.bannerFontSize,
    config.identity.bannerAnimation,
    config.identity.displayName,
    config.identity.githubUsername,
    config.identity.subtitle,
    config.theme.gradMid,
    config.theme.gradEnd,
  ]);

  const headerBannerDataUrl = useMemo(
    () => (headerBannerSvg ? bannerSvgToDataUrl(headerBannerSvg) : ''),
    [headerBannerSvg]
  );

  const footerBannerDataUrl = useMemo(() => {
    if (config.identity.footerStyle === 'none') return '';
    return bannerSvgToDataUrl(generateFooterBannerSvg(config));
  }, [config.identity.footerStyle, config.theme.gradMid, config.theme.gradEnd]);

  const activeSections = config.sectionOrder.filter((id) => config.enabledSections[id]);
  const alignCls = config.theme.alignment === 'center' ? 'text-center items-center' : 'text-left items-start';
  const justifyCls = config.theme.alignment === 'center' ? 'justify-center' : 'justify-start';
  const user = config.identity.githubUsername.trim() || 'octocat';

  const renderPreviewSection = (id: SectionId) => {
    switch (id) {
      case 'header': {
        const mode = config.identity.headerMode;
        if (mode === 'none') return null;

        if (mode === 'hero-card') {
          return (
            <div className="space-y-2">
              <div className="w-full overflow-hidden rounded-xl">
                <img
                  src={heroCardDataUrl}
                  alt={config.identity.displayName || user}
                  width={840}
                  height={360}
                  className="w-full h-auto block"
                />
              </div>
              <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={onDownloadHeroPng}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-current/20 text-xs font-medium hover:opacity-80"
                >
                  <IconDownload size={12} />
                  <span>{t.actions.downloadHeroPng}</span>
                </button>
                <button
                  type="button"
                  onClick={onDownloadHeroSvg}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-current/20 text-xs font-medium hover:opacity-80"
                >
                  <IconDownload size={12} />
                  <span>{t.actions.downloadHeroSvg}</span>
                </button>
              </div>
            </div>
          );
        }

        if (mode === 'custom-image') {
          const safeUrl = normalizeUrl(config.identity.customBannerUrl);
          if (!safeUrl) {
            return (
              <div className="rounded-lg border border-dashed border-current/25 p-8 text-center text-xs font-mono opacity-75">
                Custom Banner URL is empty or invalid. Paste an https:// image or GIF URL in the Header tab.
              </div>
            );
          }
          return (
            <div className="w-full overflow-hidden rounded-md">
              <SmartImage retryLabel={t.actions.retryLoad}
                src={safeUrl}
                alt={config.identity.displayName || user}
                className="w-full h-auto block"
                fallbackTitle="Custom Banner Image"
                fallbackNote="Could not load image URL. Check that it is publicly accessible."
              />
            </div>
          );
        }

        if (config.identity.bannerStyle === 'none') return null;
        return (
          <div className="space-y-2">
            <div className="w-full overflow-hidden rounded-md">
              <img
                src={headerBannerDataUrl}
                alt={config.identity.displayName || user}
                width={854}
                height={config.identity.bannerHeight || 200}
                className="w-full h-auto block"
              />
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (headerBannerSvg) {
                    triggerTextDownload('banner-header.svg', headerBannerSvg, 'image/svg+xml;charset=utf-8');
                  }
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-current/20 text-xs font-medium hover:opacity-80"
              >
                <IconDownload size={12} />
                <span>{t.actions.downloadHeroSvg}</span>
              </button>
            </div>
          </div>
        );
      }

      case 'typingAndBadges': {
        return (
          <div className={`flex flex-col gap-3 ${alignCls}`}>
            <SmartImage retryLabel={t.actions.retryLoad}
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

      case 'calloutAlert': {
        const { kind, title, message } = config.calloutAlert;
        const lines = message.replace(/\r\n?/g, '\n').split('\n');
        const hasMsg = lines.some((l) => l.trim().length > 0);
        if (!title.trim() && !hasMsg) return null;
        const meta = CALLOUT_STYLES[kind] ?? CALLOUT_STYLES.NOTE;
        const borderColor = ghMode === 'dark' ? meta.darkBorder : meta.lightBorder;
        const labelColor = ghMode === 'dark' ? meta.darkText : meta.lightText;
        return (
          <div
            className="border-l-4 pl-4 py-2 space-y-1.5 text-sm leading-relaxed"
            style={{ borderLeftColor: borderColor }}
          >
            <div
              className="flex items-center gap-1.5 text-xs font-semibold"
              style={{ color: labelColor }}
            >
              <svg width={15} height={15} viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path d={meta.path} />
              </svg>
              <span>{kind}</span>
            </div>
            {title.trim() && <p className="font-semibold">{title.trim()}</p>}
            {hasMsg && (
              <div className="space-y-1">
                {lines.map((line, i) =>
                  line.trim() ? <p key={i}>{renderInlineMarkdown(line)}</p> : <div key={i} className="h-2" />
                )}
              </div>
            )}
          </div>
        );
      }

      case 'currentlyWorking': {
        const cw = config.currentlyWorking;
        const rows = [
          ['Currently working on:', cw.workingOn],
          ['Currently learning:', cw.learning],
          ['Open to collaborate on:', cw.collaborateOn],
          ['Ask me about:', cw.askMeAbout],
        ].filter(([, val]) => val.trim());
        if (rows.length === 0) return null;
        return (
          <div className="space-y-2.5 text-sm leading-relaxed">
            <h3 className="text-lg font-semibold">{cw.heading || 'Currently Working On'}</h3>
            <ul className="list-disc pl-5 space-y-1">
              {rows.map(([label, val]) => (
                <li key={label}>
                  <strong>{label}</strong> {val}
                </li>
              ))}
            </ul>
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
              <SmartImage retryLabel={t.actions.retryLoad}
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
                    <SmartImage retryLabel={t.actions.retryLoad}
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

      case 'featuredProjects': {
        const fp = config.featuredProjects;
        const valid = fp.items.filter((p) => p.title.trim() || p.repo.trim());
        if (valid.length === 0) return null;

        if (fp.mode === 'repo-pins') {
          return (
            <div className={`flex flex-col gap-3 ${alignCls}`}>
              <h3 className="text-lg font-semibold">{fp.heading || 'Featured Projects'}</h3>
              <div className={`flex flex-wrap gap-3 ${justifyCls}`}>
                {valid
                  .filter((p) => p.repo.trim())
                  .map((p) => (
                    <a
                      key={p.id}
                      href={
                        normalizeUrl(p.url) ||
                        `https://github.com/${encodeURIComponent(user)}/${encodeURIComponent(p.repo.trim())}`
                      }
                      target="_blank"
                      rel="noreferrer"
                    >
                      <SmartImage retryLabel={t.actions.retryLoad}
                        src={buildRepoPinUrl(config, p.repo, ghMode)}
                        alt={p.title || p.repo}
                        className="max-w-full rounded"
                        fallbackTitle={p.title || p.repo}
                        fallbackNote={p.description}
                      />
                    </a>
                  ))}
              </div>
            </div>
          );
        }

        return (
          <div className="space-y-3">
            <h3 className="text-lg font-semibold">{fp.heading || 'Featured Projects'}</h3>
            <div className="overflow-x-auto">
              <table className="gh-table w-full text-xs border-collapse text-left">
                <thead>
                  <tr>
                    <th className="px-3 py-2 font-semibold">Project</th>
                    <th className="px-3 py-2 font-semibold">Description</th>
                    <th className="px-3 py-2 font-semibold">Tech</th>
                  </tr>
                </thead>
                <tbody>
                  {valid.map((p) => {
                    const safeUrl = normalizeUrl(p.url);
                    return (
                      <tr key={p.id}>
                        <td className="px-3 py-2 font-semibold whitespace-nowrap">
                          {safeUrl ? (
                            <a
                              href={safeUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="underline"
                            >
                              {p.title || p.repo}
                            </a>
                          ) : (
                            p.title || p.repo
                          )}
                        </td>
                        <td className="px-3 py-2">{p.description}</td>
                        <td className="px-3 py-2 font-mono whitespace-nowrap">{p.tech || '-'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        );
      }

      case 'experienceTimeline': {
        const valid = config.experienceTimeline.items.filter(
          (item) => item.period.trim() || item.role.trim() || item.org.trim() || item.summary.trim()
        );
        if (valid.length === 0) return null;
        return (
          <div className="space-y-3">
            <h3 className="text-lg font-semibold">
              {config.experienceTimeline.heading || 'Experience & Education'}
            </h3>
            <div className="overflow-x-auto">
              <table className="gh-table w-full text-xs border-collapse text-left">
                <thead>
                  <tr>
                    <th className="px-3 py-2 font-semibold whitespace-nowrap">Period</th>
                    <th className="px-3 py-2 font-semibold">Role</th>
                    <th className="px-3 py-2 font-semibold">Organization</th>
                    <th className="px-3 py-2 font-semibold">Highlight</th>
                  </tr>
                </thead>
                <tbody>
                  {valid.map((item) => (
                    <tr key={item.id}>
                      <td className="px-3 py-2 font-mono whitespace-nowrap">{item.period || '-'}</td>
                      <td className="px-3 py-2 font-semibold whitespace-nowrap">{item.role || '-'}</td>
                      <td className="px-3 py-2 whitespace-nowrap">{item.org || '-'}</td>
                      <td className="px-3 py-2">{item.summary || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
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
                  <SmartImage retryLabel={t.actions.retryLoad}
                    src={buildStatsCardUrl(config, ghMode)}
                    alt={`${user} GitHub Stats`}
                    height={cardHeight}
                    className="max-w-full rounded"
                    fallbackTitle="GitHub Stats Card"
                    fallbackNote={t.labels.statsFallbackHint}
                  />
                )}
                {showTopLangs && (
                  <SmartImage retryLabel={t.actions.retryLoad}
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
                <SmartImage retryLabel={t.actions.retryLoad}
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
                className="text-xs text-[var(--s-accent-text)] hover:underline"
              >
                {t.labels.statsFallbackHint}
              </button>
            )}
          </div>
        );
      }

      case 'activityGraph': {
        return (
          <div className={`flex flex-col gap-3 ${alignCls}`}>
            <h3 className="text-lg font-semibold">
              {config.activityGraph.heading || 'Activity Graph'}
            </h3>
            <SmartImage retryLabel={t.actions.retryLoad}
              src={buildActivityGraphUrl(config, ghMode)}
              alt="GitHub Activity Graph"
              className="w-full h-auto rounded-md"
              fallbackTitle="GitHub Activity Graph"
            />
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
            <SmartImage retryLabel={t.actions.retryLoad}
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
                  <img
                    src={item.badgeUrl}
                    alt={item.alt}
                    className={config.socials.badgeStyle === 'for-the-badge' ? 'h-7' : 'h-6'}
                  />
                </a>
              ))}
            </div>
          </div>
        );
      }

      case 'customBadges': {
        const badges = buildCustomBadges(config);
        if (badges.length === 0) return null;
        return (
          <div className={`flex flex-col gap-3 ${alignCls}`}>
            {config.customBadges.heading.trim() && (
              <h3 className="text-lg font-semibold">{config.customBadges.heading.trim()}</h3>
            )}
            <div className={`flex flex-wrap gap-2 ${justifyCls}`}>
              {badges.map((badge) => {
                const img = (
                  <SmartImage retryLabel={t.actions.retryLoad}
                    src={badge.badgeUrl}
                    alt={badge.alt}
                    className={badge.style === 'for-the-badge' ? 'h-7' : 'h-6'}
                    fallbackTitle={badge.alt}
                  />
                );
                return badge.href ? (
                  <a
                    key={badge.id}
                    href={badge.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block hover:opacity-90 transition-opacity"
                  >
                    {img}
                  </a>
                ) : (
                  <span key={badge.id} className="inline-block">
                    {img}
                  </span>
                );
              })}
            </div>
          </div>
        );
      }

      case 'supportLinks': {
        const links = buildSupportLinks(config);
        if (links.length === 0) return null;
        return (
          <div className={`flex flex-col gap-3 ${alignCls}`}>
            <h3 className="text-lg font-semibold">
              {config.supportLinks.heading || 'Support My Work'}
            </h3>
            <div className={`flex flex-wrap gap-2 ${justifyCls}`}>
              {links.map((item) => (
                <a
                  key={item.key}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block hover:opacity-90 transition-opacity"
                >
                  <SmartImage retryLabel={t.actions.retryLoad}
                    src={item.badgeUrl}
                    alt={item.alt}
                    className={config.socials.badgeStyle === 'for-the-badge' ? 'h-7' : 'h-6'}
                    fallbackTitle={item.alt}
                  />
                </a>
              ))}
            </div>
          </div>
        );
      }

      case 'accordion': {
        const valid = config.accordion.items.filter((item) => item.title.trim());
        if (valid.length === 0) return null;
        const borderCls = ghMode === 'dark' ? 'border-[#30363d]' : 'border-[#d0d7de]';
        const headerBgCls = ghMode === 'dark' ? 'bg-[#161b22]' : 'bg-[#f6f8fa]';
        return (
          <div className="space-y-3 text-left">
            {config.accordion.heading.trim() && (
              <h3 className="text-lg font-semibold">{config.accordion.heading.trim()}</h3>
            )}
            <div className="space-y-2">
              {valid.map((item) => (
                <details
                  key={`${item.id}-${item.defaultOpen}`}
                  open={item.defaultOpen}
                  className={`rounded-md border overflow-hidden ${borderCls}`}
                >
                  <summary
                    className={`px-3.5 py-2.5 text-sm font-semibold select-none ${headerBgCls}`}
                  >
                    {item.title.trim()}
                  </summary>
                  <div className="px-4 py-3 text-sm leading-relaxed space-y-1.5">
                    {item.body
                      .replace(/\r\n?/g, '\n')
                      .split('\n')
                      .map((line, i) => {
                        const trimmed = line.trim();
                        if (!trimmed) return <div key={i} className="h-1.5" />;
                        if (trimmed.startsWith('- ')) {
                          return (
                            <div key={i} className="pl-3 flex gap-2">
                              <span aria-hidden="true">•</span>
                              <span>{renderInlineMarkdown(trimmed.slice(2))}</span>
                            </div>
                          );
                        }
                        return <p key={i}>{renderInlineMarkdown(trimmed)}</p>;
                      })}
                  </div>
                </details>
              ))}
            </div>
          </div>
        );
      }

      case 'customMarkdown': {
        const raw = config.customMarkdown.content.trim();
        if (!raw) return null;
        const lines = raw.split('\n');
        return (
          <div className="space-y-2 text-sm leading-relaxed">
            {lines.map((line, i) => {
              const trimmed = line.trim();
              if (!trimmed) return null;
              if (trimmed.startsWith('### ')) {
                return (
                  <h3 key={i} className="text-base font-semibold">
                    {renderInlineMarkdown(trimmed.slice(4))}
                  </h3>
                );
              }
              if (trimmed.startsWith('> ')) {
                return (
                  <blockquote
                    key={i}
                    className={`border-l-4 pl-3 py-0.5 italic opacity-85 ${
                      ghMode === 'dark' ? 'border-[#30363d]' : 'border-[#d0d7de]'
                    }`}
                  >
                    {renderInlineMarkdown(trimmed.slice(2))}
                  </blockquote>
                );
              }
              if (trimmed.startsWith('- ')) {
                return (
                  <div key={i} className="pl-3 flex gap-2">
                    <span aria-hidden="true">•</span>
                    <span>{renderInlineMarkdown(trimmed.slice(2))}</span>
                  </div>
                );
              }
              return <p key={i}>{renderInlineMarkdown(trimmed)}</p>;
            })}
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
            <img
              src={footerBannerDataUrl}
              alt=""
              width={854}
              height={100}
              className="w-full h-auto block"
            />
          </div>
        );
      }

      default:
        return null;
    }
  };

  return (
    <main className="flex-1 flex flex-col min-w-0 h-full min-h-0">
      {/* Preview Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 bg-[var(--s-panel)] border-b border-[var(--s-border)] shrink-0">
        <div
          className="inline-flex bg-[var(--s-control)] p-0.5 rounded-md border border-[var(--s-border)]"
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
                ? 'bg-[var(--s-panel)] text-[var(--s-ink)] shadow-xs'
                : 'text-[var(--s-muted)] hover:text-[var(--s-ink)]'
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
                ? 'bg-[var(--s-panel)] text-[var(--s-ink)] shadow-xs'
                : 'text-[var(--s-muted)] hover:text-[var(--s-ink)]'
            }`}
          >
            <IconCode size={14} />
            <span>{t.actions.rawCode}</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden sm:inline text-xs font-mono text-[var(--s-muted)]">
            {markdown.length} chars
          </span>

          {paneMode === 'preview' && (
            <button
              type="button"
              onClick={() => setGhMode((m) => (m === 'dark' ? 'light' : 'dark'))}
              className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md border border-[var(--s-border)] bg-[var(--s-control)] hover:bg-[var(--s-control-hover)] text-xs font-medium text-[var(--s-ink)]"
            >
              {ghMode === 'dark' ? <IconMoon size={13} /> : <IconSun size={13} />}
              <span>{ghMode === 'dark' ? t.labels.previewDark : t.labels.previewLight}</span>
            </button>
          )}
        </div>
      </div>

      {/* Independent Scroll Preview Canvas */}
      <div className="flex-1 overflow-y-auto studio-canvas-dots p-3 sm:p-6">
        {paneMode === 'preview' ? (
          <div
            className={`max-w-4xl mx-auto rounded-xl border overflow-hidden shadow-md transition-colors ${
              ghMode === 'dark' ? 'gh-preview-dark' : 'gh-preview-light'
            }`}
          >
            <div
              className={`px-4 py-2.5 border-b text-xs font-mono flex items-center justify-between ${
                ghMode === 'dark'
                  ? 'border-[#30363d] text-[#8b949e]'
                  : 'border-[#d0d7de] text-[#57606a]'
              }`}
            >
              <span>
                {user} /{' '}
                <strong className={ghMode === 'dark' ? 'text-[#e6edf3]' : 'text-[#1f2328]'}>
                  README
                </strong>
                .md
              </span>
              <span>{activeSections.length} sections</span>
            </div>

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
                    !(prev === 'about' && id === 'calloutAlert') &&
                    !(prev === 'githubStats' && id === 'snake');
                  return (
                    <div key={id} className="space-y-6">
                      {showHr && <hr className="gh-hr border-t" />}
                      <div
                        className="group/sec relative -mx-2 px-2 py-1.5 rounded-lg border border-transparent hover:border-[#ea580c]/55 focus-within:border-[#ea580c]/55 transition-colors"
                        onClick={(e) => {
                          const target = e.target as HTMLElement | null;
                          if (target?.closest('a, button, summary, details, input, select, textarea')) {
                            return;
                          }
                          onFocusSection(id);
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => onFocusSection(id)}
                          aria-label={`${t.actions.editSection}: ${t.sectionNames[id]}`}
                          className="absolute top-1.5 right-1.5 z-10 px-2 py-1 rounded bg-[#c2410c] text-white text-[11px] font-semibold leading-none opacity-80 lg:opacity-0 lg:group-hover/sec:opacity-100 lg:group-focus-within/sec:opacity-100 focus:opacity-100 transition-opacity shadow-xs"
                        >
                          {t.actions.editSection}
                        </button>
                        {content}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto rounded-xl border border-[var(--s-border)] bg-[var(--s-panel)] overflow-hidden shadow-sm">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-[var(--s-border)]">
              <span className="text-xs font-mono text-[var(--s-muted)]">README.md</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onDownloadMd}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-[var(--s-border)] bg-[var(--s-control)] hover:bg-[var(--s-control-hover)] text-xs font-medium text-[var(--s-ink)]"
                >
                  <IconDownload size={13} />
                  <span>{t.actions.downloadMd}</span>
                </button>
                <button
                  type="button"
                  onClick={onCopyMd}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[var(--s-accent)] hover:bg-[var(--s-accent-hover)] text-xs font-semibold text-white"
                >
                  {copiedMd ? <IconCheck size={13} /> : <IconCopy size={13} />}
                  <span>{copiedMd ? t.actions.copied : t.actions.copyMd}</span>
                </button>
              </div>
            </div>
            <pre className="p-4 text-xs font-mono text-[var(--s-ink)] overflow-x-auto leading-relaxed whitespace-pre-wrap break-all">
              <code>{markdown}</code>
            </pre>
          </div>
        )}
      </div>
    </main>
  );
}
