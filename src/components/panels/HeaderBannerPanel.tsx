import { useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { getCopy } from '../../i18n/translations.ts';
import type {
  AvatarShape,
  BannerAnimation,
  BannerStyle,
  CoverFade,
  CoverPosition,
  HeaderMode,
  HeroCardBackdrop,
  HeroCardLayout,
  Lang,
  ProfileConfig,
} from '../../types/profile.ts';
import { fetchGitHubAvatarUrl, fetchGitHubProfile } from '../../utils/githubApi.ts';
import { compressUploadedImage, fetchImageAsDataUrl } from '../../utils/heroCardSvg.ts';
import { IconBook, IconDownload, IconPlus, IconTrash, IconUpload } from '../Icons.tsx';

interface HeaderBannerPanelProps {
  config: ProfileConfig;
  lang: Lang;
  onChange: Dispatch<SetStateAction<ProfileConfig>>;
  onNotify: (msg: string) => void;
  onDownloadHeroPng: () => void;
  onDownloadHeroSvg: () => void;
  onOpenGuide: (tab: 'hero' | 'stats' | 'snake') => void;
}

const CAPSULE_SHAPES: BannerStyle[] = [
  'waving',
  'soft',
  'rect',
  'rounded',
  'slice',
  'shark',
  'cylinder',
  'egg',
  'transparent',
  'blur',
];

const ANIMATIONS: BannerAnimation[] = ['none', 'fadeIn', 'scaleIn', 'blink', 'twinkling'];

const BACKDROPS: Array<{ id: HeroCardBackdrop; label: string; grad: string }> = [
  { id: 'misty-mountain', label: 'Misty Mountain', grad: 'linear-gradient(135deg,#9eb3a8,#2d523b)' },
  { id: 'coastal-dusk', label: 'Coastal Dusk', grad: 'linear-gradient(135deg,#93c5fd,#1e3a8a)' },
  { id: 'ember-horizon', label: 'Ember Horizon', grad: 'linear-gradient(135deg,#fdba74,#9a3412)' },
  { id: 'studio-mesh', label: 'Studio Mesh', grad: 'linear-gradient(135deg,#cbd5e1,#334155)' },
  { id: 'midnight-aurora', label: 'Midnight Aurora', grad: 'linear-gradient(135deg,#1e1b4b,#06b6d4)' },
  { id: 'cyber-grid', label: 'Cyber Grid', grad: 'linear-gradient(135deg,#0f172a,#22d3ee)' },
  { id: 'sakura-mist', label: 'Sakura Mist', grad: 'linear-gradient(135deg,#fbcfe8,#be123c)' },
  { id: 'obsidian-waves', label: 'Obsidian Waves', grad: 'linear-gradient(135deg,#3f3f46,#09090b)' },
];

const HERO_LAYOUT_OPTIONS: HeroCardLayout[] = ['top', 'split', 'bento', 'terminal', 'glass'];

export function HeaderBannerPanel({
  config,
  lang,
  onChange,
  onNotify,
  onDownloadHeroPng,
  onDownloadHeroSvg,
  onOpenGuide,
}: HeaderBannerPanelProps) {
  const t = getCopy(lang);
  const [loadingGh, setLoadingGh] = useState(false);
  const [loadingAvatar, setLoadingAvatar] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const avatarFileRef = useRef<HTMLInputElement>(null);
  const coverFileRef = useRef<HTMLInputElement>(null);

  const mapGhError = (err: unknown) => {
    const code = err instanceof Error ? err.message : 'NETWORK_ERROR';
    if (code === 'EMPTY_USERNAME') return t.messages.errEmptyUser;
    if (code === 'USER_NOT_FOUND') return t.messages.errNotFound;
    if (code === 'RATE_LIMITED') return t.messages.errRateLimit;
    return t.messages.errNetwork;
  };

  const handleAutoFill = async () => {
    setFetchError(null);
    setLoadingGh(true);
    try {
      const data = await fetchGitHubProfile(config.identity.githubUsername);
      const fetchedAvatar = data.avatarUrl ? await fetchImageAsDataUrl(data.avatarUrl, 320) : null;

      onChange((prev) => {
        const nextParagraphs = data.bio
          ? [data.bio, ...prev.about.paragraphs.slice(1)]
          : prev.about.paragraphs;
        const updatedCategories =
          data.detectedIcons.length > 0
            ? [
                { id: 'detected', title: 'Detected from GitHub', icons: data.detectedIcons },
                ...prev.techStack.categories.filter((c) => c.id !== 'detected'),
              ]
            : prev.techStack.categories;

        return {
          ...prev,
          identity: {
            ...prev.identity,
            githubUsername: data.username,
            displayName: data.displayName,
            subtitle: data.location ? `Developer • ${data.location}` : prev.identity.subtitle,
          },
          heroCard: {
            ...prev.heroCard,
            avatarDataUrl: fetchedAvatar || prev.heroCard.avatarDataUrl,
            tagline: data.bio || prev.heroCard.tagline,
            location: data.location || prev.heroCard.location,
            ctaUrl: data.portfolioUrl || prev.heroCard.ctaUrl,
            metrics: [
              { value: `${data.publicRepos}`, label: 'repositories' },
              { value: `${data.followers}`, label: 'followers' },
              prev.heroCard.metrics[2] ?? { value: 'Open', label: 'collaboration' },
            ],
          },
          about: { ...prev.about, paragraphs: nextParagraphs },
          techStack: { ...prev.techStack, categories: updatedCategories },
          featuredProjects:
            data.topProjects.length > 0
              ? { ...prev.featuredProjects, items: data.topProjects }
              : prev.featuredProjects,
          socials: {
            ...prev.socials,
            portfolioUrl: data.portfolioUrl || prev.socials.portfolioUrl,
            email: data.email || prev.socials.email,
            xTwitter: data.twitter || prev.socials.xTwitter,
          },
        };
      });
      onNotify(`${t.messages.autoFillSuccess}: @${data.username}`);
    } catch (err) {
      setFetchError(mapGhError(err));
    } finally {
      setLoadingGh(false);
    }
  };

  const handleUploadAvatar = async (file: File) => {
    setPhotoError(null);
    try {
      const dataUrl = await compressUploadedImage(file, 320, 320, 0.92, 'square');
      onChange((prev) => ({
        ...prev,
        heroCard: { ...prev.heroCard, avatarDataUrl: dataUrl },
      }));
      onNotify(t.messages.photoUploaded);
    } catch {
      setPhotoError(t.messages.photoInvalid);
    }
  };

  const handleUploadCover = async (file: File) => {
    setPhotoError(null);
    try {
      const dataUrl = await compressUploadedImage(file, 1680, 720, 0.92, 'cover');
      onChange((prev) => ({
        ...prev,
        heroCard: { ...prev.heroCard, coverDataUrl: dataUrl },
      }));
      onNotify(t.messages.photoUploaded);
    } catch {
      setPhotoError(t.messages.photoInvalid);
    }
  };

  const handleUseGitHubAvatar = async () => {
    setPhotoError(null);
    setLoadingAvatar(true);
    try {
      const avatarUrl = await fetchGitHubAvatarUrl(config.identity.githubUsername);
      const dataUrl = avatarUrl ? await fetchImageAsDataUrl(avatarUrl, 320) : null;
      if (!dataUrl) {
        setPhotoError(t.messages.errNetwork);
      } else {
        onChange((prev) => ({
          ...prev,
          heroCard: { ...prev.heroCard, avatarDataUrl: dataUrl },
        }));
        onNotify(t.messages.photoUploaded);
      }
    } catch (err) {
      setPhotoError(mapGhError(err));
    } finally {
      setLoadingAvatar(false);
    }
  };

  const headerModes: Array<{ id: HeaderMode; label: string }> = [
    { id: 'hero-card', label: t.labels.modeHeroCard },
    { id: 'capsule', label: t.labels.modeCapsule },
    { id: 'custom-image', label: t.labels.modeCustomImg },
    { id: 'none', label: t.labels.modeNone },
  ];

  const footerOptions: BannerStyle[] = ['waving', 'soft', 'rect', 'slice', 'shark', 'none'];

  return (
    <div className="space-y-5">
      {/* GitHub Username + Auto-Fill */}
      <div className="space-y-2">
        <label htmlFor="gh-username" className="block text-xs font-semibold text-[var(--s-ink)]">
          {t.labels.githubUsername}
        </label>
        <div className="flex gap-2">
          <input
            id="gh-username"
            type="text"
            value={config.identity.githubUsername}
            onChange={(e) =>
              onChange({
                ...config,
                identity: { ...config.identity, githubUsername: e.target.value },
              })
            }
            placeholder="octocat"
            className="studio-input font-mono text-xs"
          />
          <button
            type="button"
            disabled={loadingGh}
            onClick={handleAutoFill}
            className="shrink-0 h-10 px-3 rounded-md bg-[var(--s-accent)] hover:bg-[var(--s-accent-hover)] disabled:opacity-60 text-xs font-semibold text-white transition-colors"
          >
            {loadingGh ? t.actions.fetching : t.actions.autoFill}
          </button>
        </div>
        {fetchError && (
          <p role="alert" className="text-xs text-[var(--s-danger)]">
            {fetchError}
          </p>
        )}
      </div>

      {/* Display Name & Subtitle */}
      <div className="space-y-3">
        <div className="space-y-1.5">
          <label htmlFor="display-name" className="block text-xs font-semibold text-[var(--s-ink)]">
            {t.labels.displayName}
          </label>
          <input
            id="display-name"
            type="text"
            value={config.identity.displayName}
            onChange={(e) =>
              onChange({
                ...config,
                identity: { ...config.identity, displayName: e.target.value },
              })
            }
            className="studio-input"
          />
        </div>

        {config.identity.headerMode === 'capsule' && (
          <div className="space-y-1.5">
            <label htmlFor="banner-subtitle" className="block text-xs font-semibold text-[var(--s-ink)]">
              {t.labels.subtitle}
            </label>
            <input
              id="banner-subtitle"
              type="text"
              value={config.identity.subtitle}
              onChange={(e) =>
                onChange({
                  ...config,
                  identity: { ...config.identity, subtitle: e.target.value },
                })
              }
              className="studio-input"
            />
          </div>
        )}
      </div>

      {/* Header Mode Switcher */}
      <div className="space-y-2 pt-3 border-t border-[var(--s-border)]">
        <span className="block text-xs font-semibold text-[var(--s-muted)]">
          {t.labels.headerMode}
        </span>
        <div className="grid grid-cols-2 gap-1.5">
          {headerModes.map((m) => {
            const active = config.identity.headerMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() =>
                  onChange({
                    ...config,
                    identity: { ...config.identity, headerMode: m.id },
                  })
                }
                className={`h-9 rounded-md border text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[var(--s-accent-soft)] border-[var(--s-accent-border)] text-[var(--s-ink)]'
                    : 'bg-[var(--s-control)] border-[var(--s-border)] text-[var(--s-muted)] hover:text-[var(--s-ink)]'
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* MODE 1: HERO PROFILE CARD */}
      {config.identity.headerMode === 'hero-card' && (
        <div className="space-y-4 p-3 rounded-lg bg-[var(--s-surface)] border border-[var(--s-border)]">
          {/* 5 Hero Card Layouts */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-[var(--s-ink)]">
              {t.labels.heroLayout}
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {HERO_LAYOUT_OPTIONS.map((layout) => {
                const active = config.heroCard.layout === layout;
                const label =
                  layout === 'top'
                    ? t.labels.heroTopFade
                    : layout === 'split'
                    ? t.labels.heroSideSplit
                    : layout === 'bento'
                    ? t.labels.heroBento
                    : layout === 'terminal'
                    ? t.labels.heroTerminal
                    : t.labels.heroGlass;
                return (
                  <button
                    key={layout}
                    type="button"
                    onClick={() =>
                      onChange({
                        ...config,
                        heroCard: { ...config.heroCard, layout },
                      })
                    }
                    className={`p-2 rounded-md border text-left space-y-1.5 transition-colors ${
                      layout === 'glass' ? 'col-span-2' : ''
                    } ${
                      active
                        ? 'bg-[var(--s-accent-soft)] border-[var(--s-accent-border)] text-[var(--s-ink)]'
                        : 'bg-[var(--s-panel)] border-[var(--s-border)] text-[var(--s-muted)] hover:border-[var(--s-border-strong)]'
                    }`}
                  >
                    <div className="h-8 rounded overflow-hidden border border-[var(--s-border)] flex flex-col">
                      {layout === 'top' && (
                        <>
                          <div className="h-3.5 bg-emerald-700/60" />
                          <div className="flex-1 px-1.5 flex items-center gap-1">
                            <span className="w-2.5 h-2.5 rounded-full bg-[var(--s-accent)]" />
                            <span className="h-1.5 w-8 rounded bg-current opacity-30" />
                          </div>
                        </>
                      )}
                      {layout === 'split' && (
                        <div className="flex h-full">
                          <div className="w-1/2 p-1.5 flex flex-col justify-center gap-1">
                            <span className="w-2.5 h-2.5 rounded-full bg-[var(--s-accent)]" />
                            <span className="h-1.5 w-7 rounded bg-current opacity-30" />
                          </div>
                          <div className="w-1/2 bg-emerald-700/60" />
                        </div>
                      )}
                      {layout === 'bento' && (
                        <div className="flex gap-1 h-full p-1">
                          <div className="w-3/5 rounded-sm bg-current/15 flex items-end p-0.5">
                            <span className="w-2 h-2 rounded-sm bg-[var(--s-accent)]" />
                          </div>
                          <div className="w-2/5 flex flex-col gap-0.5">
                            <div className="h-1/2 rounded-sm bg-current/20" />
                            <div className="h-1/2 rounded-sm bg-[var(--s-accent)]/35" />
                          </div>
                        </div>
                      )}
                      {layout === 'terminal' && (
                        <div className="flex flex-col h-full bg-[#0f131a] p-1 gap-1">
                          <div className="flex gap-0.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          </div>
                          <div className="flex-1 flex gap-1 items-center">
                            <span className="h-1.5 w-10 rounded bg-sky-400/70" />
                            <span className="h-3 w-3 rounded-sm bg-[var(--s-accent)] ml-auto" />
                          </div>
                        </div>
                      )}
                      {layout === 'glass' && (
                        <div className="relative h-full bg-gradient-to-r from-indigo-900/70 to-cyan-700/70 p-1 flex items-center">
                          <div className="w-full h-full rounded-sm bg-[var(--s-panel)]/80 px-2 flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-sm bg-[var(--s-accent)]" />
                            <span className="h-1.5 w-14 rounded bg-current opacity-45" />
                          </div>
                        </div>
                      )}
                    </div>
                    <span className="block text-xs font-semibold truncate">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Avatar Shape & Cover Fade */}
          <div className="grid grid-cols-1 gap-2.5">
            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-[var(--s-ink)]">
                {t.labels.avatarShape}
              </span>
              <div className="grid grid-cols-2 gap-1 p-1 rounded-md bg-[var(--s-control)] border border-[var(--s-border)]">
                {(['circle', 'squircle'] as AvatarShape[]).map((shape) => (
                  <button
                    key={shape}
                    type="button"
                    onClick={() =>
                      onChange({
                        ...config,
                        heroCard: { ...config.heroCard, avatarShape: shape },
                      })
                    }
                    className={`h-8 rounded text-xs font-semibold transition-colors ${
                      config.heroCard.avatarShape === shape
                        ? 'bg-[var(--s-panel)] text-[var(--s-ink)] shadow-xs'
                        : 'text-[var(--s-muted)]'
                    }`}
                  >
                    {shape === 'circle' ? t.labels.shapeCircle : t.labels.shapeSquircle}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-[var(--s-ink)]">
                {t.labels.coverFade}
              </span>
              <div className="grid grid-cols-3 gap-1 p-1 rounded-md bg-[var(--s-control)] border border-[var(--s-border)]">
                {(['soft', 'medium', 'strong'] as CoverFade[]).map((fade) => (
                  <button
                    key={fade}
                    type="button"
                    onClick={() =>
                      onChange({
                        ...config,
                        heroCard: { ...config.heroCard, coverFade: fade },
                      })
                    }
                    className={`h-8 rounded text-xs font-semibold transition-colors ${
                      config.heroCard.coverFade === fade
                        ? 'bg-[var(--s-panel)] text-[var(--s-ink)] shadow-xs'
                        : 'text-[var(--s-muted)]'
                    }`}
                  >
                    {fade === 'soft'
                      ? t.labels.fadeSoft
                      : fade === 'medium'
                      ? t.labels.fadeMedium
                      : t.labels.fadeStrong}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Card Theme Light vs Dark */}
          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-[var(--s-ink)]">
              {t.labels.heroTheme}
            </span>
            <div className="grid grid-cols-2 gap-1 p-1 rounded-md bg-[var(--s-control)] border border-[var(--s-border)]">
              {(['light', 'dark'] as const).map((cardTheme) => (
                <button
                  key={cardTheme}
                  type="button"
                  onClick={() =>
                    onChange({
                      ...config,
                      heroCard: { ...config.heroCard, cardTheme },
                    })
                  }
                  className={`h-8 rounded text-xs font-semibold transition-colors ${
                    config.heroCard.cardTheme === cardTheme
                      ? 'bg-[var(--s-panel)] text-[var(--s-ink)] shadow-xs'
                      : 'text-[var(--s-muted)]'
                  }`}
                >
                  {cardTheme === 'light' ? t.labels.heroLight : t.labels.heroDark}
                </button>
              ))}
            </div>
          </div>

          {/* Photo Uploads: Avatar & Cover */}
          <div className="space-y-3 pt-2 border-t border-[var(--s-border)]">
            {photoError && (
              <p role="alert" className="text-xs text-[var(--s-danger)]">
                {photoError}
              </p>
            )}

            {/* Avatar Photo */}
            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-[var(--s-ink)]">
                {t.labels.heroAvatarUpload}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {config.heroCard.avatarDataUrl && (
                  <img
                    src={config.heroCard.avatarDataUrl}
                    alt="Uploaded avatar preview"
                    className="w-9 h-9 rounded-full object-cover border border-[var(--s-border)]"
                  />
                )}
                <button
                  type="button"
                  onClick={() => avatarFileRef.current?.click()}
                  className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md border border-[var(--s-border)] bg-[var(--s-panel)] hover:bg-[var(--s-control-hover)] text-xs font-medium text-[var(--s-ink)]"
                >
                  <IconUpload size={13} />
                  <span>{t.actions.uploadPhoto}</span>
                </button>
                <button
                  type="button"
                  disabled={loadingAvatar}
                  onClick={handleUseGitHubAvatar}
                  className="h-8 px-2.5 rounded-md border border-[var(--s-border)] bg-[var(--s-panel)] hover:bg-[var(--s-control-hover)] text-xs font-medium text-[var(--s-ink)] disabled:opacity-50"
                >
                  {loadingAvatar ? '...' : t.actions.useGhAvatar}
                </button>
                {config.heroCard.avatarDataUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...config,
                        heroCard: { ...config.heroCard, avatarDataUrl: '' },
                      })
                    }
                    className="h-8 px-2 rounded-md border border-[var(--s-border)] text-xs text-[var(--s-danger)] hover:bg-red-500/10"
                  >
                    {t.actions.removePhoto}
                  </button>
                )}
                <input
                  ref={avatarFileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleUploadAvatar(f);
                    e.target.value = '';
                  }}
                />
              </div>
            </div>

            {/* Cover Photo */}
            <div className="space-y-2">
              <span className="block text-xs font-semibold text-[var(--s-ink)]">
                {t.labels.heroCoverUpload}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {config.heroCard.coverDataUrl && (
                  <img
                    src={config.heroCard.coverDataUrl}
                    alt="Uploaded cover preview"
                    className="w-14 h-9 rounded object-cover border border-[var(--s-border)]"
                  />
                )}
                <button
                  type="button"
                  onClick={() => coverFileRef.current?.click()}
                  className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md border border-[var(--s-border)] bg-[var(--s-panel)] hover:bg-[var(--s-control-hover)] text-xs font-medium text-[var(--s-ink)]"
                >
                  <IconUpload size={13} />
                  <span>{t.actions.uploadPhoto}</span>
                </button>
                {config.heroCard.coverDataUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...config,
                        heroCard: { ...config.heroCard, coverDataUrl: '' },
                      })
                    }
                    className="h-8 px-2 rounded-md border border-[var(--s-border)] text-xs text-[var(--s-danger)] hover:bg-red-500/10"
                  >
                    {t.actions.removePhoto}
                  </button>
                )}
                <input
                  ref={coverFileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleUploadCover(f);
                    e.target.value = '';
                  }}
                />
              </div>

              {config.heroCard.coverDataUrl && (
                <div className="space-y-1">
                  <span className="block text-xs text-[var(--s-muted)]">
                    {t.labels.coverPosition}
                  </span>
                  <div className="grid grid-cols-3 gap-1">
                    {(['top', 'center', 'bottom'] as CoverPosition[]).map((pos) => (
                      <button
                        key={pos}
                        type="button"
                        onClick={() =>
                          onChange({
                            ...config,
                            heroCard: { ...config.heroCard, coverPosition: pos },
                          })
                        }
                        className={`h-8 rounded border text-xs font-medium ${
                          config.heroCard.coverPosition === pos
                            ? 'bg-[var(--s-accent-soft)] border-[var(--s-accent-border)] text-[var(--s-ink)]'
                            : 'bg-[var(--s-panel)] border-[var(--s-border)] text-[var(--s-muted)]'
                        }`}
                      >
                        {pos === 'top'
                          ? t.labels.posTop
                          : pos === 'center'
                          ? t.labels.posCenter
                          : t.labels.posBottom}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Fallback Pure-SVG Backdrops */}
            {!config.heroCard.coverDataUrl && (
              <div className="space-y-1.5">
                <span className="block text-xs text-[var(--s-muted)]">
                  {t.labels.heroBackdrop}
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {BACKDROPS.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() =>
                        onChange({
                          ...config,
                          heroCard: { ...config.heroCard, backdrop: b.id },
                        })
                      }
                      className={`p-2 rounded-md border text-xs font-medium flex items-center gap-2 text-left ${
                        config.heroCard.backdrop === b.id
                          ? 'bg-[var(--s-accent-soft)] border-[var(--s-accent-border)] text-[var(--s-ink)]'
                          : 'bg-[var(--s-panel)] border-[var(--s-border)] text-[var(--s-ink)]'
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded shrink-0"
                        style={{ background: b.grad }}
                      />
                      <span className="truncate">{b.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Hero Card Text Fields */}
          <div className="space-y-2.5 pt-2 border-t border-[var(--s-border)]">
            <div className="space-y-1">
              <label htmlFor="hero-tagline" className="block text-xs text-[var(--s-muted)]">
                {t.labels.heroTagline}
              </label>
              <input
                id="hero-tagline"
                type="text"
                value={config.heroCard.tagline}
                onChange={(e) =>
                  onChange({
                    ...config,
                    heroCard: { ...config.heroCard, tagline: e.target.value },
                  })
                }
                className="studio-input text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label htmlFor="hero-role" className="block text-xs text-[var(--s-muted)]">
                  {t.labels.heroRole}
                </label>
                <input
                  id="hero-role"
                  type="text"
                  value={config.heroCard.role}
                  onChange={(e) =>
                    onChange({
                      ...config,
                      heroCard: { ...config.heroCard, role: e.target.value },
                    })
                  }
                  className="studio-input text-xs"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="hero-loc" className="block text-xs text-[var(--s-muted)]">
                  {t.labels.heroLocation}
                </label>
                <input
                  id="hero-loc"
                  type="text"
                  value={config.heroCard.location}
                  onChange={(e) =>
                    onChange({
                      ...config,
                      heroCard: { ...config.heroCard, location: e.target.value },
                    })
                  }
                  className="studio-input text-xs"
                />
              </div>
            </div>

            {/* 3 Metrics */}
            <div className="space-y-1.5">
              <span className="block text-xs text-[var(--s-muted)]">{t.labels.heroMetrics}</span>
              <div className="space-y-1.5">
                {config.heroCard.metrics.slice(0, 3).map((m, idx) => (
                  <div key={idx} className="grid grid-cols-2 gap-1.5">
                    <input
                      type="text"
                      value={m.value}
                      aria-label={`Metric ${idx + 1} value`}
                      placeholder="Value"
                      onChange={(e) => {
                        const next = config.heroCard.metrics.map((item, i) =>
                          i === idx ? { ...item, value: e.target.value } : item
                        );
                        onChange({ ...config, heroCard: { ...config.heroCard, metrics: next } });
                      }}
                      className="studio-input text-xs font-semibold"
                    />
                    <input
                      type="text"
                      value={m.label}
                      aria-label={`Metric ${idx + 1} label`}
                      placeholder="Label"
                      onChange={(e) => {
                        const next = config.heroCard.metrics.map((item, i) =>
                          i === idx ? { ...item, label: e.target.value } : item
                        );
                        onChange({ ...config, heroCard: { ...config.heroCard, metrics: next } });
                      }}
                      className="studio-input text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label htmlFor="hero-cta" className="block text-xs text-[var(--s-muted)]">
                  {t.labels.heroCtaLabel}
                </label>
                <input
                  id="hero-cta"
                  type="text"
                  value={config.heroCard.ctaLabel}
                  onChange={(e) =>
                    onChange({
                      ...config,
                      heroCard: { ...config.heroCard, ctaLabel: e.target.value },
                    })
                  }
                  className="studio-input text-xs"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="hero-cta-url" className="block text-xs text-[var(--s-muted)]">
                  {t.labels.heroCtaUrl}
                </label>
                <input
                  id="hero-cta-url"
                  type="text"
                  value={config.heroCard.ctaUrl}
                  onChange={(e) =>
                    onChange({
                      ...config,
                      heroCard: { ...config.heroCard, ctaUrl: e.target.value },
                    })
                  }
                  className="studio-input text-xs font-mono"
                />
              </div>
            </div>
          </div>

          {/* Export Format & Download */}
          <div className="space-y-2.5 pt-2 border-t border-[var(--s-border)]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--s-ink)]">
                {t.labels.heroExportFormat}
              </span>
              <button
                type="button"
                onClick={() => onOpenGuide('hero')}
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--s-accent-text)] hover:underline"
              >
                <IconBook size={12} />
                <span>{t.guide.tabHero}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1 p-1 rounded-md bg-[var(--s-control)] border border-[var(--s-border)]">
              {(['png', 'svg'] as const).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() =>
                    onChange({
                      ...config,
                      heroCard: {
                        ...config.heroCard,
                        exportFormat: fmt,
                        assetPath: `./assets/hero-card.${fmt}`,
                      },
                    })
                  }
                  className={`h-8 rounded text-xs font-semibold uppercase ${
                    config.heroCard.exportFormat === fmt
                      ? 'bg-[var(--s-panel)] text-[var(--s-ink)] shadow-xs'
                      : 'text-[var(--s-muted)]'
                  }`}
                >
                  {fmt === 'png' ? 'PNG 2x (Recommended)' : 'SVG Vector'}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onDownloadHeroPng}
                className="inline-flex items-center justify-center gap-1.5 h-9 rounded-md bg-[var(--s-accent)] hover:bg-[var(--s-accent-hover)] text-xs font-semibold text-white"
              >
                <IconDownload size={13} />
                <span>{t.actions.downloadHeroPng}</span>
              </button>
              <button
                type="button"
                onClick={onDownloadHeroSvg}
                className="inline-flex items-center justify-center gap-1.5 h-9 rounded-md border border-[var(--s-border)] bg-[var(--s-panel)] hover:bg-[var(--s-control-hover)] text-xs font-semibold text-[var(--s-ink)]"
              >
                <IconDownload size={13} />
                <span>{t.actions.downloadHeroSvg}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODE 2: CAPSULE RENDER (10 SHAPES + ANIMATION) */}
      {config.identity.headerMode === 'capsule' && (
        <div className="space-y-4 p-3 rounded-lg bg-[var(--s-surface)] border border-[var(--s-border)]">
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-[var(--s-ink)]">
              {t.labels.bannerStyle}
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {CAPSULE_SHAPES.map((shape) => (
                <button
                  key={shape}
                  type="button"
                  onClick={() =>
                    onChange({
                      ...config,
                      identity: { ...config.identity, bannerStyle: shape },
                    })
                  }
                  className={`h-8 rounded-md border text-xs font-mono transition-colors ${
                    config.identity.bannerStyle === shape
                      ? 'bg-[var(--s-accent-soft)] border-[var(--s-accent-border)] text-[var(--s-ink)] font-semibold'
                      : 'bg-[var(--s-panel)] border-[var(--s-border)] text-[var(--s-muted)] hover:text-[var(--s-ink)]'
                  }`}
                >
                  {shape}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="banner-anim" className="block text-xs font-semibold text-[var(--s-ink)]">
              {t.labels.bannerAnim}
            </label>
            <select
              id="banner-anim"
              value={config.identity.bannerAnimation}
              onChange={(e) =>
                onChange({
                  ...config,
                  identity: {
                    ...config.identity,
                    bannerAnimation: e.target.value as BannerAnimation,
                  },
                })
              }
              className="studio-input text-xs"
            >
              {ANIMATIONS.map((anim) => (
                <option key={anim} value={anim}>
                  {anim}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <label htmlFor="banner-height" className="font-semibold text-[var(--s-ink)]">
                {t.labels.bannerHeight}
              </label>
              <span className="font-mono text-[var(--s-accent-text)]">
                {config.identity.bannerHeight}px
              </span>
            </div>
            <input
              id="banner-height"
              type="range"
              min={140}
              max={280}
              step={10}
              value={config.identity.bannerHeight}
              onChange={(e) =>
                onChange({
                  ...config,
                  identity: { ...config.identity, bannerHeight: Number(e.target.value) },
                })
              }
              className="w-full accent-[#c2410c]"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <label htmlFor="banner-fontsize" className="font-semibold text-[var(--s-ink)]">
                {t.labels.bannerFontSize}
              </label>
              <span className="font-mono text-[var(--s-accent-text)]">
                {config.identity.bannerFontSize}px
              </span>
            </div>
            <input
              id="banner-fontsize"
              type="range"
              min={26}
              max={60}
              step={2}
              value={config.identity.bannerFontSize}
              onChange={(e) =>
                onChange({
                  ...config,
                  identity: { ...config.identity, bannerFontSize: Number(e.target.value) },
                })
              }
              className="w-full accent-[#c2410c]"
            />
          </div>
        </div>
      )}

      {/* MODE 3: CUSTOM IMAGE / GIF */}
      {config.identity.headerMode === 'custom-image' && (
        <div className="space-y-3 p-3 rounded-lg bg-[var(--s-surface)] border border-[var(--s-border)]">
          <div className="space-y-1.5">
            <label htmlFor="custom-banner-url" className="block text-xs font-semibold text-[var(--s-ink)]">
              {t.labels.customBannerUrl}
            </label>
            <input
              id="custom-banner-url"
              type="url"
              value={config.identity.customBannerUrl}
              placeholder="https://example.com/my-banner.gif"
              onChange={(e) =>
                onChange({
                  ...config,
                  identity: { ...config.identity, customBannerUrl: e.target.value },
                })
              }
              className="studio-input font-mono text-xs"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="custom-banner-link" className="block text-xs font-semibold text-[var(--s-ink)]">
              {t.labels.customBannerLink}
            </label>
            <input
              id="custom-banner-link"
              type="url"
              value={config.identity.customBannerLink}
              placeholder="https://fizzdev.vercel.app"
              onChange={(e) =>
                onChange({
                  ...config,
                  identity: { ...config.identity, customBannerLink: e.target.value },
                })
              }
              className="studio-input font-mono text-xs"
            />
          </div>
        </div>
      )}

      {/* Footer Banner Style */}
      <div className="space-y-1.5 pt-3 border-t border-[var(--s-border)]">
        <label htmlFor="footer-style" className="block text-xs font-semibold text-[var(--s-ink)]">
          {t.labels.footerStyle}
        </label>
        <select
          id="footer-style"
          value={config.identity.footerStyle}
          onChange={(e) =>
            onChange({
              ...config,
              identity: { ...config.identity, footerStyle: e.target.value as BannerStyle },
            })
          }
          className="studio-input text-xs"
        >
          {footerOptions.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>

      {/* Typing Lines */}
      <div className="space-y-2.5 pt-3 border-t border-[var(--s-border)]">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[var(--s-ink)]">{t.labels.typingLines}</span>
          <button
            type="button"
            onClick={() =>
              onChange({
                ...config,
                identity: {
                  ...config.identity,
                  typingLines: [...config.identity.typingLines, 'New headline...'],
                },
              })
            }
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[var(--s-border)] bg-[var(--s-control)] hover:bg-[var(--s-control-hover)] text-xs font-medium text-[var(--s-ink)]"
          >
            <IconPlus size={13} />
            {t.actions.addLine}
          </button>
        </div>

        <div className="space-y-2">
          {config.identity.typingLines.map((line, i) => (
            <div key={i} className="flex gap-2">
              <input
                type="text"
                value={line}
                aria-label={`Typing line ${i + 1}`}
                onChange={(e) => {
                  const next = [...config.identity.typingLines];
                  next[i] = e.target.value;
                  onChange({
                    ...config,
                    identity: { ...config.identity, typingLines: next },
                  });
                }}
                className="studio-input text-xs"
              />
              <button
                type="button"
                aria-label={`Remove line ${i + 1}`}
                disabled={config.identity.typingLines.length <= 1}
                onClick={() => {
                  const next = config.identity.typingLines.filter((_, idx) => idx !== i);
                  onChange({
                    ...config,
                    identity: { ...config.identity, typingLines: next },
                  });
                }}
                className="w-9 h-9 shrink-0 rounded-md border border-[var(--s-border)] bg-[var(--s-control)] hover:text-[var(--s-danger)] disabled:opacity-35 inline-flex items-center justify-center text-[var(--s-muted)]"
              >
                <IconTrash size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Views & Followers Toggles */}
      <div className="space-y-2 pt-3 border-t border-[var(--s-border)]">
        <label className="flex items-center gap-2.5 text-xs font-medium text-[var(--s-ink)]">
          <input
            type="checkbox"
            checked={config.identity.showViewsBadge}
            onChange={(e) =>
              onChange({
                ...config,
                identity: { ...config.identity, showViewsBadge: e.target.checked },
              })
            }
            className="w-4 h-4 accent-[#c2410c]"
          />
          {t.labels.showViews}
        </label>
        <label className="flex items-center gap-2.5 text-xs font-medium text-[var(--s-ink)]">
          <input
            type="checkbox"
            checked={config.identity.showFollowersBadge}
            onChange={(e) =>
              onChange({
                ...config,
                identity: { ...config.identity, showFollowersBadge: e.target.checked },
              })
            }
            className="w-4 h-4 accent-[#c2410c]"
          />
          {t.labels.showFollowers}
        </label>
      </div>
    </div>
  );
}
