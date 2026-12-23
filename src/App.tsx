import { useEffect, useMemo, useRef, useState } from 'react';
import { EditorSidebar, type EditorTab } from './components/EditorSidebar.tsx';
import { PreviewPane } from './components/PreviewPane.tsx';
import { SetupGuideModal, type GuideTab } from './components/SetupGuideModal.tsx';
import { TemplateGalleryModal } from './components/TemplateGalleryModal.tsx';
import { TopBar } from './components/TopBar.tsx';
import { applyTemplatePreset, createDefaultConfig } from './data/presets.ts';
import { getCopy } from './i18n/translations.ts';
import type { Lang, SectionId, StudioTheme, TemplateId } from './types/profile.ts';
import { useConfigHistory } from './utils/useConfigHistory.ts';
import { generateHeroCardSvg, renderHeroCardPngBlob } from './utils/heroCardSvg.ts';
import {
  generateReadmeMarkdown,
  generateSnakeWorkflow,
} from './utils/markdownGenerator.ts';
import {
  encodeConfigToHash,
  loadInitialConfig,
  loadStudioTheme,
  parseImportedJson,
  saveConfigToStorage,
  saveStudioTheme,
  triggerBlobDownload,
  triggerTextDownload,
} from './utils/persistence.ts';

const SECTION_TO_TAB: Record<SectionId, EditorTab> = {
  header: 'header',
  typingAndBadges: 'header',
  about: 'about',
  calloutAlert: 'about',
  currentlyWorking: 'about',
  techStack: 'stack',
  featuredProjects: 'projects',
  experienceTimeline: 'projects',
  focusTable: 'projects',
  githubStats: 'stats',
  activityGraph: 'stats',
  snake: 'stats',
  socials: 'socials',
  customBadges: 'socials',
  supportLinks: 'socials',
  accordion: 'custom',
  customMarkdown: 'custom',
  quote: 'socials',
  footer: 'header',
};

export function App() {
  const [initial] = useState(() => loadInitialConfig());
  const {
    config,
    setConfig,
    commitDiscrete,
    undo,
    redo,
    canUndo,
    canRedo,
    resetHistory,
  } = useConfigHistory(initial.config);
  const [studioTheme, setStudioTheme] = useState<StudioTheme>(() => loadStudioTheme());
  const [lang, setLang] = useState<Lang>('id');
  const [activeTab, setActiveTab] = useState<EditorTab>('templates');
  const [mobileView, setMobileView] = useState<'editor' | 'preview'>('editor');
  const [copiedMd, setCopiedMd] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [guideTab, setGuideTab] = useState<GuideTab>('hero');
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(
    initial.fromShareLink ? getCopy('id').messages.loadedFromLink : null
  );

  const t = getCopy(lang);
  const markdown = useMemo(() => generateReadmeMarkdown(config), [config]);
  const snakeYaml = useMemo(
    () => generateSnakeWorkflow(config.stats.snakeBranch),
    [config.stats.snakeBranch]
  );

  const warnedStorageRef = useRef(false);

  useEffect(() => {
    const status = saveConfigToStorage(config);
    if (status === 'stripped-photos') {
      if (!warnedStorageRef.current) {
        warnedStorageRef.current = true;
        setToast(getCopy(lang).messages.storageFullPhotos);
      }
    } else if (status === 'saved') {
      warnedStorageRef.current = false;
    }
  }, [config, lang]);

  useEffect(() => {
    document.documentElement.setAttribute('data-studio-theme', studioTheme);
    saveStudioTheme(studioTheme);
  }, [studioTheme]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(id);
  }, [toast]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      const key = e.key.toLowerCase();
      if (key === 'z' && !e.shiftKey) {
        if (!canUndo) return;
        e.preventDefault();
        undo();
      } else if ((key === 'z' && e.shiftKey) || key === 'y') {
        if (!canRedo) return;
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [canUndo, canRedo, undo, redo]);

  const notify = (msg: string) => setToast(msg);

  const handleSelectTemplate = (templateId: TemplateId) => {
    commitDiscrete((prev) => applyTemplatePreset(prev, templateId));
    notify(`${t.messages.templateApplied}: ${t.templates[templateId].name}`);
  };

  const handleFocusSection = (sectionId: SectionId) => {
    setActiveTab(SECTION_TO_TAB[sectionId]);
    if (window.innerWidth < 1024) {
      setMobileView('editor');
    }
  };

  const handleCopyMd = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopiedMd(true);
      notify(`${t.actions.copied}: README.md`);
      window.setTimeout(() => setCopiedMd(false), 1800);
    } catch {
      notify('Clipboard blocked. Use Download .md instead.');
    }
  };

  const handleDownloadMd = () => {
    triggerTextDownload('README.md', markdown, 'text/markdown;charset=utf-8');
  };

  const handleCopySnake = async () => {
    try {
      await navigator.clipboard.writeText(snakeYaml);
      notify(`${t.actions.copied}: snake.yml`);
    } catch {
      handleDownloadSnake();
    }
  };

  const handleDownloadSnake = () => {
    triggerTextDownload('snake.yml', snakeYaml, 'text/yaml;charset=utf-8');
  };

  const handleDownloadHeroSvg = () => {
    const svg = generateHeroCardSvg(config);
    triggerTextDownload('hero-card.svg', svg, 'image/svg+xml;charset=utf-8');
    notify(t.messages.heroSvgDone);
  };

  const handleDownloadHeroPng = async () => {
    try {
      const blob = await renderHeroCardPngBlob(config);
      triggerBlobDownload('hero-card.png', blob);
      notify(t.messages.heroPngDone);
    } catch {
      handleDownloadHeroSvg();
    }
  };

  const handleShareLink = async () => {
    const encoded = encodeConfigToHash(config);
    const shareUrl = `${window.location.origin}${window.location.pathname}#cfg=${encoded}`;
    window.history.replaceState(null, '', `#cfg=${encoded}`);
    const hasPhotos = Boolean(config.heroCard.avatarDataUrl || config.heroCard.coverDataUrl);
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      notify(hasPhotos ? t.messages.shareNotePhoto : t.actions.linkCopied);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      notify('URL updated in address bar.');
    }
  };

  const handleExportJson = () => {
    const user = config.identity.githubUsername.trim() || 'profile';
    triggerTextDownload(
      `mdstudio-${user}.json`,
      JSON.stringify(config, null, 2),
      'application/json;charset=utf-8'
    );
  };

  const handleImportJson = async (file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      notify(t.messages.importInvalid);
      return;
    }
    try {
      const text = await file.text();
      const res = parseImportedJson(text);
      if (res.ok) {
        commitDiscrete(res.config);
        notify(t.messages.importSuccess);
      } else {
        notify(t.messages.importInvalid);
      }
    } catch {
      notify(t.messages.importInvalid);
    }
  };

  const handleReset = () => {
    if (!window.confirm(t.messages.resetConfirm)) return;
    resetHistory(createDefaultConfig());
    if (window.location.hash.startsWith('#cfg=')) {
      window.history.replaceState(null, '', window.location.pathname);
    }
  };

  const openGuide = (tab: GuideTab) => {
    setGuideTab(tab);
    setGuideOpen(true);
  };

  return (
    <div className="min-h-[100dvh] lg:h-[100dvh] lg:overflow-hidden flex flex-col bg-[var(--s-canvas)] text-[var(--s-ink)]">
      <TopBar
        lang={lang}
        studioTheme={studioTheme}
        onToggleStudioTheme={() => setStudioTheme((m) => (m === 'dark' ? 'light' : 'dark'))}
        onToggleLang={() => setLang((l) => (l === 'id' ? 'en' : 'id'))}
        mobileView={mobileView}
        onChangeMobileView={setMobileView}
        copiedMd={copiedMd}
        copiedLink={copiedLink}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={undo}
        onRedo={redo}
        onCopyMd={handleCopyMd}
        onDownloadMd={handleDownloadMd}
        onShareLink={handleShareLink}
        onExportJson={handleExportJson}
        onImportJson={handleImportJson}
        onReset={handleReset}
        onOpenGuide={() => openGuide(config.identity.headerMode === 'hero-card' ? 'hero' : 'stats')}
      />

      {/* 3-Zone Locked Desktop Workspace (Icon Rail + Inspector + Preview Canvas) */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 min-w-0 lg:overflow-hidden">
        <div
          className={
            mobileView === 'editor'
              ? 'flex flex-col flex-1 lg:flex-none lg:h-full min-h-0'
              : 'hidden lg:flex lg:flex-col lg:h-full min-h-0'
          }
        >
          <EditorSidebar
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            config={config}
            lang={lang}
            onChange={setConfig}
            onDiscreteChange={commitDiscrete}
            onOpenGallery={() => setGalleryOpen(true)}
            onNotify={notify}
            onOpenGuide={openGuide}
            onCopySnake={handleCopySnake}
            onDownloadSnake={handleDownloadSnake}
            onDownloadHeroPng={handleDownloadHeroPng}
            onDownloadHeroSvg={handleDownloadHeroSvg}
          />
        </div>

        <div
          className={
            mobileView === 'preview'
              ? 'flex flex-col flex-1 min-w-0 lg:h-full min-h-0'
              : 'hidden lg:flex lg:flex-col lg:flex-1 min-w-0 lg:h-full min-h-0'
          }
        >
          <PreviewPane
            config={config}
            markdown={markdown}
            lang={lang}
            copiedMd={copiedMd}
            onCopyMd={handleCopyMd}
            onDownloadMd={handleDownloadMd}
            onDownloadHeroPng={handleDownloadHeroPng}
            onDownloadHeroSvg={handleDownloadHeroSvg}
            onOpenGuide={openGuide}
            onFocusSection={handleFocusSection}
          />
        </div>
      </div>

      <TemplateGalleryModal
        open={galleryOpen}
        currentTemplateId={config.templateId}
        accentHex={config.theme.gradEnd}
        lang={lang}
        onSelect={handleSelectTemplate}
        onClose={() => setGalleryOpen(false)}
      />

      <SetupGuideModal
        open={guideOpen}
        tab={guideTab}
        onChangeTab={setGuideTab}
        onClose={() => setGuideOpen(false)}
        lang={lang}
        snakeYaml={snakeYaml}
        onCopySnake={handleCopySnake}
        onDownloadSnake={handleDownloadSnake}
        onDownloadHeroPng={handleDownloadHeroPng}
        onDownloadHeroSvg={handleDownloadHeroSvg}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 z-50 px-4 py-2.5 rounded-lg bg-[var(--s-panel)] border border-[var(--s-accent-border)] text-xs font-medium text-[var(--s-ink)] shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
