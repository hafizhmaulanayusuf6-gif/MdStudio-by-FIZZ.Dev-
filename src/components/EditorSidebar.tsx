import type { Dispatch, ReactNode, SetStateAction } from 'react';
import { getCopy } from '../i18n/translations.ts';
import type { Lang, ProfileConfig } from '../types/profile.ts';
import {
  IconAt,
  IconBarChart,
  IconFolder,
  IconGrid,
  IconImage,
  IconLayers,
  IconTerminal,
  IconUser,
} from './Icons.tsx';
import { AboutPanel, TechStackPanel } from './panels/ContentPanels.tsx';
import { HeaderBannerPanel } from './panels/HeaderBannerPanel.tsx';
import { LayoutPanel } from './panels/LayoutAndIdentityPanels.tsx';
import { CustomMarkdownPanel, ProjectsAndFocusPanel } from './panels/ProjectsAndCustomPanels.tsx';
import { SocialsPanel, StatsPanel } from './panels/StatsAndSocialsPanels.tsx';

export type EditorTab =
  | 'templates'
  | 'header'
  | 'about'
  | 'stack'
  | 'projects'
  | 'stats'
  | 'socials'
  | 'custom';

interface EditorSidebarProps {
  activeTab: EditorTab;
  onSelectTab: (tab: EditorTab) => void;
  config: ProfileConfig;
  lang: Lang;
  onChange: Dispatch<SetStateAction<ProfileConfig>>;
  onDiscreteChange: (next: ProfileConfig) => void;
  onOpenGallery: () => void;
  onNotify: (msg: string) => void;
  onOpenGuide: (tab: 'hero' | 'stats' | 'snake') => void;
  onCopySnake: () => void;
  onDownloadSnake: () => void;
  onDownloadHeroPng: () => void;
  onDownloadHeroSvg: () => void;
}

const RAIL_ITEMS: Array<{ id: EditorTab; icon: ReactNode }> = [
  { id: 'templates', icon: <IconGrid size={17} /> },
  { id: 'header', icon: <IconImage size={17} /> },
  { id: 'about', icon: <IconUser size={17} /> },
  { id: 'stack', icon: <IconLayers size={17} /> },
  { id: 'projects', icon: <IconFolder size={17} /> },
  { id: 'stats', icon: <IconBarChart size={17} /> },
  { id: 'socials', icon: <IconAt size={17} /> },
  { id: 'custom', icon: <IconTerminal size={17} /> },
];

export function EditorSidebar({
  activeTab,
  onSelectTab,
  config,
  lang,
  onChange,
  onDiscreteChange,
  onOpenGallery,
  onNotify,
  onOpenGuide,
  onCopySnake,
  onDownloadSnake,
  onDownloadHeroPng,
  onDownloadHeroSvg,
}: EditorSidebarProps) {
  const t = getCopy(lang);

  return (
    <div className="flex flex-col lg:flex-row h-full min-h-0 border-r border-[var(--s-border)] bg-[var(--s-panel)]">
      {/* Vertical Icon Rail (Desktop 64px) / Scrollable Strip (Mobile >= 44px tap targets) */}
      <nav
        aria-label="Studio tool rail"
        className="flex lg:flex-col items-center gap-1 p-1.5 lg:py-2.5 lg:w-16 shrink-0 bg-[var(--s-rail)] border-b lg:border-b-0 lg:border-r border-[var(--s-border)] overflow-x-auto lg:overflow-y-auto"
      >
        {RAIL_ITEMS.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelectTab(item.id)}
              className={`min-w-[52px] min-h-[44px] lg:w-12 px-2 lg:px-1 py-1.5 rounded-lg flex flex-col items-center justify-center gap-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                active
                  ? 'bg-[var(--s-accent-soft)] text-[var(--s-accent-text)]'
                  : 'text-[var(--s-muted)] hover:bg-[var(--s-control-hover)] hover:text-[var(--s-ink)]'
              }`}
            >
              {item.icon}
              <span>{t.rail[item.id]}</span>
            </button>
          );
        })}
      </nav>

      {/* Sticky Inspector Panel (independent scroll) */}
      <aside
        aria-label="Inspector controls"
        className="flex-1 lg:w-[368px] flex flex-col min-h-0 bg-[var(--s-panel)]"
      >
        <div className="px-4 py-3 border-b border-[var(--s-border)] flex items-center justify-between shrink-0">
          <h2 className="text-xs font-bold text-[var(--s-ink)]">
            {t.inspectorTitles[activeTab]}
          </h2>
          <span className="text-[11px] font-mono text-[var(--s-muted)]">
            {config.sectionOrder.filter((id) => config.enabledSections[id]).length} active
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-4 pb-8">
          {activeTab === 'templates' && (
            <LayoutPanel
              config={config}
              lang={lang}
              onChange={onDiscreteChange}
              onContinuousChange={onChange}
              onOpenGallery={onOpenGallery}
            />
          )}
          {activeTab === 'header' && (
            <HeaderBannerPanel
              config={config}
              lang={lang}
              onChange={onChange}
              onNotify={onNotify}
              onDownloadHeroPng={onDownloadHeroPng}
              onDownloadHeroSvg={onDownloadHeroSvg}
              onOpenGuide={onOpenGuide}
            />
          )}
          {activeTab === 'about' && (
            <AboutPanel config={config} lang={lang} onChange={onChange} />
          )}
          {activeTab === 'stack' && (
            <TechStackPanel config={config} lang={lang} onChange={onChange} />
          )}
          {activeTab === 'projects' && (
            <ProjectsAndFocusPanel config={config} lang={lang} onChange={onChange} />
          )}
          {activeTab === 'stats' && (
            <StatsPanel
              config={config}
              lang={lang}
              onChange={onChange}
              onOpenGuide={onOpenGuide}
              onCopySnake={onCopySnake}
              onDownloadSnake={onDownloadSnake}
            />
          )}
          {activeTab === 'socials' && (
            <SocialsPanel config={config} lang={lang} onChange={onChange} />
          )}
          {activeTab === 'custom' && (
            <CustomMarkdownPanel config={config} lang={lang} onChange={onChange} />
          )}
        </div>
      </aside>
    </div>
  );
}
