export type Lang = 'id' | 'en';

export type StudioTheme = 'light' | 'dark';

export type TemplateId =
  | 'modern-hybrid'
  | 'editorial-hero'
  | 'clean-minimal'
  | 'structured-detailed'
  | 'showcase-builder';

export type SectionId =
  | 'header'
  | 'typingAndBadges'
  | 'about'
  | 'currentlyWorking'
  | 'techStack'
  | 'featuredProjects'
  | 'focusTable'
  | 'githubStats'
  | 'activityGraph'
  | 'snake'
  | 'socials'
  | 'customMarkdown'
  | 'quote'
  | 'footer';

export type HeaderMode = 'capsule' | 'hero-card' | 'custom-image' | 'none';

export type BannerStyle =
  | 'waving'
  | 'soft'
  | 'rect'
  | 'rounded'
  | 'slice'
  | 'shark'
  | 'cylinder'
  | 'egg'
  | 'transparent'
  | 'blur'
  | 'none';

export type BannerAnimation = 'none' | 'fadeIn' | 'scaleIn' | 'blink' | 'twinkling';

export type HeroCardLayout = 'top' | 'split';
export type HeroCardBackdrop = 'misty-mountain' | 'coastal-dusk' | 'ember-horizon' | 'studio-mesh';
export type CoverPosition = 'top' | 'center' | 'bottom';
export type HeroExportFormat = 'png' | 'svg';

export type StackLayout =
  | 'skillicons-categorized'
  | 'skillicons-grid'
  | 'shields-flat'
  | 'shields-badge';

export type StatsThemeId =
  | 'custom'
  | 'tokyonight'
  | 'radical'
  | 'dracula'
  | 'gruvbox'
  | 'transparent';

export type SocialBadgeStyle = 'flat-square' | 'for-the-badge' | 'plastic';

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

export interface HeroMetric {
  value: string;
  label: string;
}

export interface HeroCardConfig {
  layout: HeroCardLayout;
  cardTheme: 'light' | 'dark';
  backdrop: HeroCardBackdrop;
  avatarDataUrl: string;
  coverDataUrl: string;
  coverPosition: CoverPosition;
  exportFormat: HeroExportFormat;
  assetPath: string;
  tagline: string;
  role: string;
  location: string;
  metrics: HeroMetric[];
  ctaLabel: string;
  ctaUrl: string;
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

export interface ProjectItem {
  id: string;
  repo: string;
  title: string;
  description: string;
  tech: string;
  url: string;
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
    headerMode: HeaderMode;
    bannerStyle: BannerStyle;
    bannerAnimation: BannerAnimation;
    bannerHeight: number;
    bannerFontSize: number;
    customBannerUrl: string;
    customBannerAlt: string;
    customBannerLink: string;
    footerStyle: BannerStyle;
    typingLines: string[];
    showViewsBadge: boolean;
    showFollowersBadge: boolean;
  };
  heroCard: HeroCardConfig;
  about: {
    heading: string;
    style: 'paragraphs' | 'bullets' | 'both';
    paragraphs: string[];
    bullets: string[];
  };
  currentlyWorking: {
    heading: string;
    workingOn: string;
    learning: string;
    collaborateOn: string;
    askMeAbout: string;
  };
  techStack: {
    heading: string;
    layout: StackLayout;
    perLine: number;
    categories: TechCategory[];
  };
  featuredProjects: {
    heading: string;
    mode: 'repo-pins' | 'table';
    items: ProjectItem[];
  };
  focusTable: {
    heading: string;
    columns: FocusColumn[];
  };
  stats: {
    heading: string;
    customStatsBaseUrl: string;
    statsTheme: StatsThemeId;
    hideBorder: boolean;
    borderRadius: number;
    showStatsCard: boolean;
    showTopLangs: boolean;
    showStreak: boolean;
    cardHeight: number;
    snakeBranch: string;
  };
  activityGraph: {
    heading: string;
    areaFill: boolean;
  };
  socials: {
    heading: string;
    badgeStyle: SocialBadgeStyle;
    email: string;
    portfolioUrl: string;
    instagram: string;
    tiktok: string;
    linkedin: string;
    discord: string;
    youtube: string;
    xTwitter: string;
  };
  customMarkdown: {
    content: string;
  };
  quote: {
    text: string;
    style: 'codeblock' | 'italic';
  };
}
