import { useEffect, useMemo, useState } from 'react';
import { EditorSidebar, type EditorTab } from './components/EditorSidebar';
import { PreviewPane } from './components/PreviewPane';
import { SetupGuideModal } from './components/SetupGuideModal';
import { TopBar } from './components/TopBar';
import { createDefaultConfig } from './data/presets';
import { getCopy } from './i18n/translations';
import type { Lang, ProfileConfig } from './types/profile';
import {
  generateReadmeMarkdown,
  generateSnakeWorkflow,
} from './utils/markdownGenerator';
import {
  encodeConfigToHash,
  loadInitialConfig,
  parseImportedJson,
  saveConfigToStorage,
  triggerTextDownload,
} from './utils/persistence';

export function App() {
  const [initial] = useState(() => loadInitialConfig());
  const [config, setConfig] = useState<ProfileConfig>(initial.config);
  const [lang, setLang] = useState<Lang>('id');
  const [activeTab, setActiveTab] = useState<EditorTab>('layout');
  const [mobileView, setMobileView] = useState<'editor' | 'preview'>('editor');
  const [copiedMd, setCopiedMd] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [guideTab, setGuideTab] = useState<'stats' | 'snake'>('stats');
  const [toast, setToast] = useState<string | null>(
    initial.fromShareLink ? getCopy('id').messages.loadedFromLink : null
  );

  const t = getCopy(lang);
  const markdown = useMemo(() => generateReadmeMarkdown(config), [config]);
  const snakeYaml = useMemo(
    () => generateSnakeWorkflow(config.stats.snakeBranch),
    [config.stats.snakeBranch]
  );

  useEffect(() => {
    saveConfigToStorage(config);
  }, [config]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(id);
  }, [toast]);

  const notify = (msg: string) => setToast(msg);

  const handleCopyMd = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopiedMd(true);
      notify(t.actions.copied + ': README.md');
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
      notify(t.actions.copied + ': snake.yml');
    } catch {
      handleDownloadSnake();
    }
  };

  const handleDownloadSnake = () => {
    triggerTextDownload('snake.yml', snakeYaml, 'text/yaml;charset=utf-8');
  };

  const handleShareLink = async () => {
    const encoded = encodeConfigToHash(config);
    const shareUrl = `${window.location.origin}${window.location.pathname}#cfg=${encoded}`;
    window.history.replaceState(null, '', `#cfg=${encoded}`);
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      notify(t.actions.linkCopied);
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
    const text = await file.text();
    const res = parseImportedJson(text);
    if (res.ok) {
      setConfig(res.config);
      notify(t.messages.importSuccess);
    } else {
      notify(t.messages.importInvalid);
    }
  };

  const handleReset = () => {
    if (!window.confirm(t.messages.resetConfirm)) return;
    setConfig(createDefaultConfig());
    if (window.location.hash.startsWith('#cfg=')) {
      window.history.replaceState(null, '', window.location.pathname);
    }
  };

  const openGuide = (tab: 'stats' | 'snake') => {
    setGuideTab(tab);
    setGuideOpen(true);
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#0C0D10] text-[#F3F4F6]">
      <TopBar
        lang={lang}
        onToggleLang={() => setLang((l) => (l === 'id' ? 'en' : 'id'))}
        mobileView={mobileView}
        onChangeMobileView={setMobileView}
        copiedMd={copiedMd}
        copiedLink={copiedLink}
        onCopyMd={handleCopyMd}
        onDownloadMd={handleDownloadMd}
        onShareLink={handleShareLink}
        onExportJson={handleExportJson}
        onImportJson={handleImportJson}
        onReset={handleReset}
        onOpenGuide={() => openGuide('stats')}
      />

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[460px_minmax(0,1fr)] min-w-0">
        <div className={mobileView === 'editor' ? 'block' : 'hidden lg:block'}>
          <EditorSidebar
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            config={config}
            lang={lang}
            onChange={setConfig}
            onNotify={notify}
            onOpenGuide={openGuide}
            onCopySnake={handleCopySnake}
            onDownloadSnake={handleDownloadSnake}
          />
        </div>

        <div className={mobileView === 'preview' ? 'block min-w-0' : 'hidden lg:block min-w-0'}>
          <PreviewPane
            config={config}
            markdown={markdown}
            lang={lang}
            copiedMd={copiedMd}
            onCopyMd={handleCopyMd}
            onDownloadMd={handleDownloadMd}
            onOpenGuide={openGuide}
          />
        </div>
      </div>

      <SetupGuideModal
        open={guideOpen}
        tab={guideTab}
        onChangeTab={setGuideTab}
        onClose={() => setGuideOpen(false)}
        lang={lang}
        snakeYaml={snakeYaml}
        onCopySnake={handleCopySnake}
        onDownloadSnake={handleDownloadSnake}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 z-50 px-4 py-2.5 rounded-lg bg-[#1A1D25] border border-[#EA580C] text-xs font-medium text-[#F3F4F6] shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
