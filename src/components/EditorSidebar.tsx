import { getCopy } from '../i18n/translations';
import type { Lang, ProfileConfig } from '../types/profile';
import { AboutPanel, FocusTablePanel, TechStackPanel } from './panels/ContentPanels';
import { IdentityPanel, LayoutPanel } from './panels/LayoutAndIdentityPanels';
import { SocialsPanel, StatsPanel } from './panels/StatsAndSocialsPanels';

export type EditorTab =
  | 'layout'
  | 'identity'
  | 'about'
  | 'stack'
  | 'focus'
  | 'stats'
  | 'socials';

interface EditorSidebarProps {
  activeTab: EditorTab;
  onSelectTab: (tab: EditorTab) => void;
  config: ProfileConfig;
  lang: Lang;
  onChange: (next: ProfileConfig) => void;
  onNotify: (msg: string) => void;
  onOpenGuide: (tab: 'stats' | 'snake') => void;
  onCopySnake: () => void;
  onDownloadSnake: () => void;
}

const TAB_KEYS: EditorTab[] = [
  'layout',
  'identity',
  'about',
  'stack',
  'focus',
  'stats',
  'socials',
];

export function EditorSidebar({
  activeTab,
  onSelectTab,
  config,
  lang,
  onChange,
  onNotify,
  onOpenGuide,
  onCopySnake,
  onDownloadSnake,
}: EditorSidebarProps) {
  const t = getCopy(lang);

  return (
    <aside
      aria-label="README Editor"
      className="flex flex-col bg-[#13151B] border-r border-[#262A34] lg:h-[calc(100dvh-3.5rem)]"
    >
      {/* Tab strip */}
      <nav
        aria-label="Editor sections"
        className="flex overflow-x-auto border-b border-[#262A34] px-2 pt-2 gap-0.5 shrink-0"
      >
        {TAB_KEYS.map((tab) => {
          const active = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelectTab(tab)}
              className={`px-2.5 py-2.5 text-xs font-semibold whitespace-nowrap border-b-2 transition-colors ${
                active
                  ? 'border-[#EA580C] text-[#F3F4F6]'
                  : 'border-transparent text-[#9CA3AF] hover:text-[#E5E7EB]'
              }`}
            >
              {t.tabs[tab]}
            </button>
          );
        })}
      </nav>

      {/* Active panel body */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5">
        {activeTab === 'layout' && (
          <LayoutPanel config={config} lang={lang} onChange={onChange} onNotify={onNotify} />
        )}
        {activeTab === 'identity' && (
          <IdentityPanel config={config} lang={lang} onChange={onChange} onNotify={onNotify} />
        )}
        {activeTab === 'about' && (
          <AboutPanel config={config} lang={lang} onChange={onChange} />
        )}
        {activeTab === 'stack' && (
          <TechStackPanel config={config} lang={lang} onChange={onChange} />
        )}
        {activeTab === 'focus' && (
          <FocusTablePanel config={config} lang={lang} onChange={onChange} />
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
      </div>
    </aside>
  );
}
