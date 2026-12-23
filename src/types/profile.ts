export type Lang = 'id' | 'en';

export type StudioTheme = 'light' | 'dark';

export type TemplateId =
  | 'modern-hybrid'
  | 'editorial-hero'
  | 'clean-minimal'
  | 'structured-detailed'
  | 'showcase-builder'
  | 'bento-creator'
  | 'terminal-hacker'
  | 'job-seeker-cv'
  | 'aesthetic-visual'
  | 'oss-maintainer';

export type TemplateCategory = 'hero' | 'minimal' | 'career' | 'developer' | 'showcase';

export type SectionId =
  | 'header'
  | 'typingAndBadges'
  | 'about'
  | 'calloutAlert'
  | 'currentlyWorking'
  | 'techStack'
  | 'featuredProjects'
  | 'experienceTimeline'
  | 'focusTable'
  | 'githubStats'
  | 'activityGraph'
  | 'snake'
  | 'socials'
  | 'supportLinks'
  | 'customBadges'
  | 'accordion'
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

export type HeroCardLayout = 'top' | 'split' | 'bento' | 'terminal' | 'glass';
export type HeroCardBackdrop =
  | 'misty-mountain'
  | 'coastal-dusk'
  | 'ember-horizon'
  | 'studio-mesh'
  | 'midnight-aurora'
  | 'cyber-grid'
  | 'sakura-mist'
  | 'obsidian-waves';
export type AvatarShape = 'circle' | 'squircle';
export type CoverFade = 'soft' | 'medium' | 'strong';
export type CoverPosition = 'top' | 'center' | 'bottom';
export type HeroExportFormat = 'png' | 'svg';

export type CalloutAlertKind = 'NOTE' | 'TIP' | 'IMPORTANT' | 'WARNING' | 'CAUTION';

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
  avatarShape: AvatarShape;
  coverFade: CoverFade;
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

export interface CalloutAlertConfig {
  kind: CalloutAlertKind;
  title: string;
  message: string;
}

export interface ExperienceItem {
  id: string;
  period: string;
  role: string;
  org: string;
  summary: string;
}

export interface AccordionItem {
  id: string;
  title: string;
  body: string;
  defaultOpen: boolean;
}

export interface CustomBadgeItem {
  id: string;
  label: string;
  message: string;
  color: string;
  logo: string;
  url: string;
  style: SocialBadgeStyle;
}

export interface SupportLinksConfig {
  heading: string;
  saweria: string;
  trakteer: string;
  kofi: string;
  buyMeACoffee: string;
  githubSponsors: string;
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
  calloutAlert: CalloutAlertConfig;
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
  experienceTimeline: {
    heading: string;
    items: ExperienceItem[];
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
  supportLinks: SupportLinksConfig;
  customBadges: {
    heading: string;
    items: CustomBadgeItem[];
  };
  accordion: {
    heading: string;
    items: AccordionItem[];
  };
  customMarkdown: {
    content: string;
  };
  quote: {
    text: string;
    style: 'codeblock' | 'italic';
  };
}
