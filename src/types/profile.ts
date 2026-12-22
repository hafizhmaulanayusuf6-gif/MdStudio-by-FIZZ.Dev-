export type Lang = 'id' | 'en';

export type TemplateId = 'modern-hybrid' | 'clean-minimal' | 'structured-detailed';

export type SectionId =
  | 'header'
  | 'typingAndBadges'
  | 'about'
  | 'techStack'
  | 'focusTable'
  | 'githubStats'
  | 'snake'
  | 'socials'
  | 'quote'
  | 'footer';

export type BannerStyle = 'waving' | 'soft' | 'rect' | 'venom' | 'transparent' | 'none';

export type StackLayout =
  | 'skillicons-categorized'
  | 'skillicons-grid'
  | 'shields-flat'
  | 'shields-badge';

export interface ThemeConfig {
  preset: string;
  gradMid: string;
  gradEnd: string;
  accent: string;
  primary: string;
  ring: string;
  fire: string;
  alignment: 'center' | 'left';
}

export interface TechCategory {
  id: string;
  title: string;
  icons: string[];
}

export interface FocusColumn {
  id: string;
  title: string;
  items: string[];
}

export interface ProfileConfig {
  version: number;
  templateId: TemplateId;
  sectionOrder: SectionId[];
  enabledSections: Record<SectionId, boolean>;
  theme: ThemeConfig;
  identity: {
    githubUsername: string;
    displayName: string;
    subtitle: string;
    bannerStyle: BannerStyle;
    bannerHeight: number;
    footerStyle: BannerStyle;
    typingLines: string[];
    showViewsBadge: boolean;
    showFollowersBadge: boolean;
  };
  about: {
    heading: string;
    style: 'paragraphs' | 'bullets' | 'both';
    paragraphs: string[];
    bullets: string[];
  };
  techStack: {
    heading: string;
    layout: StackLayout;
    perLine: number;
    categories: TechCategory[];
  };
  focusTable: {
    heading: string;
    columns: FocusColumn[];
  };
  stats: {
    heading: string;
    customStatsBaseUrl: string;
    showStatsCard: boolean;
    showTopLangs: boolean;
    showStreak: boolean;
    cardHeight: number;
    snakeBranch: string;
  };
  socials: {
    heading: string;
    email: string;
    portfolioUrl: string;
    instagram: string;
    tiktok: string;
    linkedin: string;
    discord: string;
    youtube: string;
    xTwitter: string;
  };
  quote: {
    text: string;
    style: 'codeblock' | 'italic';
  };
}
