import type {
  ProfileConfig,
  SectionId,
  TemplateCategory,
  TemplateId,
  ThemeConfig,
} from '../types/profile.ts';

export const DEFAULT_SECTION_ORDER: SectionId[] = [
  'header',
  'typingAndBadges',
  'about',
  'calloutAlert',
  'currentlyWorking',
  'techStack',
  'featuredProjects',
  'experienceTimeline',
  'focusTable',
  'githubStats',
  'activityGraph',
  'snake',
  'socials',
  'customBadges',
  'supportLinks',
  'accordion',
  'customMarkdown',
  'quote',
  'footer',
];

export interface TemplateCatalogItem {
  id: TemplateId;
  category: TemplateCategory;
  isNew: boolean;
  tags: string[];
}

export const TEMPLATE_CATALOG: TemplateCatalogItem[] = [
  { id: 'editorial-hero', category: 'hero', isNew: false, tags: ['Hero Card', 'Projects', 'Stats'] },
  { id: 'bento-creator', category: 'hero', isNew: true, tags: ['Bento Hero', 'Badges', 'Support'] },
  { id: 'aesthetic-visual', category: 'hero', isNew: true, tags: ['Glass Hero', 'Badges', 'Snake'] },
  { id: 'terminal-hacker', category: 'developer', isNew: true, tags: ['Terminal', 'Accordion', 'Stats'] },
  { id: 'oss-maintainer', category: 'developer', isNew: true, tags: ['Repo Pins', 'FAQ', 'Sponsors'] },
  { id: 'job-seeker-cv', category: 'career', isNew: true, tags: ['Split Hero', 'Callout', 'Timeline'] },
  { id: 'structured-detailed', category: 'career', isNew: false, tags: ['Soft Banner', 'Focus Table', 'Stack'] },
  { id: 'showcase-builder', category: 'showcase', isNew: false, tags: ['Projects', 'Activity Graph', 'Snake'] },
  { id: 'modern-hybrid', category: 'showcase', isNew: false, tags: ['Wave Banner', 'Focus Table', 'Stats'] },
  { id: 'clean-minimal', category: 'minimal', isNew: false, tags: ['Minimal', 'Grid Icons', 'Snake'] },
];

export interface ColorPreset {
  id: string;
  label: string;
  swatch: string;
  gradMid: string;
  gradEnd: string;
  accent: string;
  primary: string;
  ring: string;
  fire: string;
}

export const COLOR_PRESETS: ColorPreset[] = [
  {
    id: 'ember',
    label: 'Orange Ember',
    swatch: '#f97316',
    gradMid: '7c2d12',
    gradEnd: 'f97316',
    accent: 'fb923c',
    primary: 'c2410c',
    ring: 'f97316',
    fire: 'fbbf24',
  },
  {
    id: 'amber',
    label: 'Amber Gold',
    swatch: '#f59e0b',
    gradMid: '78350f',
    gradEnd: 'f59e0b',
    accent: 'fbbf24',
    primary: 'b45309',
    ring: 'f59e0b',
    fire: 'f97316',
  },
  {
    id: 'sunset',
    label: 'Sunset Blaze',
    swatch: '#dc2626',
    gradMid: '9a3412',
    gradEnd: 'dc2626',
    accent: 'fb923c',
    primary: 'b91c1c',
    ring: 'f97316',
    fire: 'ef4444',
  },
  {
    id: 'ocean',
    label: 'Ocean Blue',
    swatch: '#1d4ed8',
    gradMid: '172554',
    gradEnd: '1d4ed8',
    accent: '38bdf8',
    primary: '1d4ed8',
    ring: '38bdf8',
    fire: 'f97316',
  },
  {
    id: 'emerald',
    label: 'Emerald Mint',
    swatch: '#10b981',
    gradMid: '064e3b',
    gradEnd: '10b981',
    accent: '34d399',
    primary: '047857',
    ring: '10b981',
    fire: 'f59e0b',
  },
  {
    id: 'zinc',
    label: 'Carbon Mono',
    swatch: '#71717a',
    gradMid: '27272a',
    gradEnd: '52525b',
    accent: 'e4e4e7',
    primary: '3f3f46',
    ring: 'a1a1aa',
    fire: 'f97316',
  },
  {
    id: 'violet',
    label: 'Violet Pulse',
    swatch: '#8b5cf6',
    gradMid: '4c1d95',
    gradEnd: '8b5cf6',
    accent: 'c4b5fd',
    primary: '6d28d9',
    ring: '8b5cf6',
    fire: 'f472b6',
  },
  {
    id: 'rose',
    label: 'Rose Quartz',
    swatch: '#f43f5e',
    gradMid: '881337',
    gradEnd: 'f43f5e',
    accent: 'fda4af',
    primary: 'be123c',
    ring: 'f43f5e',
    fire: 'fb923c',
  },
  {
    id: 'cyan',
    label: 'Cyber Cyan',
    swatch: '#06b6d4',
    gradMid: '164e63',
    gradEnd: '06b6d4',
    accent: '67e8f9',
    primary: '0e7490',
    ring: '06b6d4',
    fire: '38bdf8',
  },
  {
    id: 'nord',
    label: 'Nord Frost',
    swatch: '#60a5fa',
    gradMid: '1e3a5f',
    gradEnd: '60a5fa',
    accent: '93c5fd',
    primary: '2563eb',
    ring: '60a5fa',
    fire: '38bdf8',
  },
  {
    id: 'matcha',
    label: 'Matcha Olive',
    swatch: '#84cc16',
    gradMid: '365314',
    gradEnd: '84cc16',
    accent: 'bef264',
    primary: '4d7c0f',
    ring: '84cc16',
    fire: 'eab308',
  },
  {
    id: 'crimson',
    label: 'Crimson Dark',
    swatch: '#b91c1c',
    gradMid: '450a0a',
    gradEnd: 'b91c1c',
    accent: 'f87171',
    primary: '991b1b',
    ring: 'ef4444',
    fire: 'f97316',
  },
];

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function rgbToHex(r: number, g: number, b: number): string {
  return [r, g, b].map((c) => clampByte(c).toString(16).padStart(2, '0')).join('');
}

export function buildThemeFromHex(rawHex: string, alignment: 'center' | 'left'): ThemeConfig {
  const clean = rawHex.replace('#', '').trim();
  const valid = /^[0-9a-fA-F]{6}$/.test(clean) ? clean.toLowerCase() : 'f97316';
  const r = parseInt(valid.slice(0, 2), 16);
  const g = parseInt(valid.slice(2, 4), 16);
  const b = parseInt(valid.slice(4, 6), 16);

  return {
    preset: 'custom',
    gradMid: rgbToHex(r * 0.45, g * 0.45, b * 0.45),
    gradEnd: valid,
    accent: rgbToHex(r + (255 - r) * 0.28, g + (255 - g) * 0.28, b + (255 - b) * 0.28),
    primary: rgbToHex(r * 0.8, g * 0.8, b * 0.8),
    ring: valid,
    fire: rgbToHex(r + (255 - r) * 0.18, g + (255 - g) * 0.18, b * 0.8),
    alignment,
  };
}

export function createDefaultConfig(): ProfileConfig {
  return {
    version: 3,
    templateId: 'modern-hybrid',
    sectionOrder: [...DEFAULT_SECTION_ORDER],
    enabledSections: {
      header: true,
      typingAndBadges: true,
      about: true,
      calloutAlert: false,
      currentlyWorking: false,
      techStack: true,
      featuredProjects: false,
      experienceTimeline: false,
      focusTable: true,
      githubStats: true,
      activityGraph: false,
      snake: true,
      socials: true,
      supportLinks: false,
      customBadges: false,
      accordion: false,
      customMarkdown: false,
      quote: true,
      footer: true,
    },
    theme: {
      preset: 'ember',
      gradMid: '7c2d12',
      gradEnd: 'f97316',
      accent: 'fb923c',
      primary: 'c2410c',
      ring: 'f97316',
      fire: 'fbbf24',
      alignment: 'center',
    },
    identity: {
      githubUsername: 'hafizhmaulanayusuf6-gif',
      displayName: 'Hafizh | FIZZ.DEV',
      subtitle: 'Software Development Student • Indonesia',
      headerMode: 'capsule',
      bannerStyle: 'waving',
      bannerAnimation: 'none',
      bannerHeight: 200,
      bannerFontSize: 42,
      customBannerUrl: '',
      customBannerLink: '',
      footerStyle: 'waving',
      typingLines: [
        'Flutter & Dart Mobile Developer',
        'Laravel & Full-Stack Web Developer',
        'Building Real-World Projects',
        'Always Learning & Improving',
      ],
      showViewsBadge: true,
      showFollowersBadge: true,
    },
    heroCard: {
      layout: 'top',
      cardTheme: 'light',
      backdrop: 'misty-mountain',
      avatarShape: 'circle',
      coverFade: 'medium',
      avatarDataUrl: '',
      coverDataUrl: '',
      coverPosition: 'center',
      exportFormat: 'png',
      assetPath: './assets/hero-card.png',
      tagline: 'Building mobile & full-stack apps with clarity',
      role: 'Software Development Student',
      location: 'Indonesia',
      metrics: [
        { value: 'Flutter', label: 'primary mobile' },
        { value: 'Laravel', label: 'backend stack' },
        { value: 'Open', label: 'collaboration' },
      ],
      ctaLabel: 'Get in touch',
      ctaUrl: 'https://fizzdev.vercel.app',
    },
    about: {
      heading: 'About Me',
      style: 'paragraphs',
      paragraphs: [
        'Halo, saya **Hafizh** (`FIZZ.DEV`), seorang pelajar *Software Development* yang suka membangun aplikasi web dan mobile secara langsung dari ide menjadi produk nyata.',
        'Saat ini saya sedang fokus memperdalam **Flutter** dan pengembangan aplikasi Full-Stack. Bagi saya, belajar paling efektif adalah lewat praktik langsung, eksperimen, dan kolaborasi.',
        'Kalau mau diskusi soal project, kolaborasi, atau sekadar ngobrol soal ngoding, *feel free to reach out*.',
      ],
      bullets: [
        'Currently building mobile & full-stack web applications',
        'Learning Flutter, Laravel, React, and clean architecture',
        'Open for project collaborations and discussions',
      ],
    },
    calloutAlert: {
      kind: 'TIP',
      title: 'Open to Collaborate',
      message: 'Tertarik diskusi proyek web, Flutter, atau open-source? Kirim pesan lewat tautan kontak di bawah.',
    },
    currentlyWorking: {
      heading: 'Currently Working On',
      workingOn: 'MdStudio & Ui_ZieSocial (Flutter + React)',
      learning: 'Clean Architecture, TypeScript, and Cloud Deployment',
      collaborateOn: 'Open-source web & mobile tools',
      askMeAbout: 'Flutter UI, Laravel API, and frontend design',
    },
    techStack: {
      heading: 'Tech Stack',
      layout: 'skillicons-categorized',
      perLine: 6,
      categories: [
        { id: 'mobile', title: 'Mobile', icons: ['flutter', 'dart'] },
        { id: 'frontend', title: 'Frontend', icons: ['html', 'css', 'js', 'ts', 'bootstrap', 'react', 'vue'] },
        { id: 'backend', title: 'Backend & Database', icons: ['php', 'laravel', 'nodejs', 'mysql'] },
        { id: 'tools', title: 'Tools & Design', icons: ['git', 'github', 'vscode', 'figma'] },
      ],
    },
    featuredProjects: {
      heading: 'Featured Projects',
      mode: 'table',
      items: [
        {
          id: 'proj-1',
          repo: 'Ui_ZieSocial',
          title: 'Ui_ZieSocial',
          description: 'Mobile social community app built with Flutter and clean feed UI.',
          tech: 'Flutter, Dart',
          url: 'https://github.com/hafizhmaulanayusuf6-gif/Ui_ZieSocial',
        },
        {
          id: 'proj-2',
          repo: 'Kasir-Kasly',
          title: 'Kasir-Kasly',
          description: 'Point-of-sale mobile application with transaction reporting.',
          tech: 'Flutter, REST API',
          url: 'https://github.com/hafizhmaulanayusuf6-gif/Kasir-Kasly',
        },
      ],
    },
    experienceTimeline: {
      heading: 'Experience & Education',
      items: [
        {
          id: 'exp-1',
          period: '2024 - Present',
          role: 'Software Development Student',
          org: 'Indonesia',
          summary: 'Building mobile apps with Flutter and full-stack web tools with Laravel and React.',
        },
        {
          id: 'exp-2',
          period: '2025',
          role: 'Independent Project Builder',
          org: 'FIZZ.DEV',
          summary: 'Published interactive web utilities and mobile prototypes on GitHub.',
        },
      ],
    },
    focusTable: {
      heading: 'What I Focus On',
      columns: [
        { id: 'col-1', title: 'Mobile', items: ['Flutter', 'Dart', 'Mobile UI', 'REST API Integration'] },
        { id: 'col-2', title: 'Frontend', items: ['HTML & CSS', 'JavaScript & TS', 'React & Vue', 'Responsive UI'] },
        { id: 'col-3', title: 'Backend', items: ['Laravel', 'PHP', 'Node.js', 'MySQL & Auth'] },
        { id: 'col-4', title: 'Tools & Other', items: ['Git & GitHub', 'Figma UI/UX', 'Clean Code', 'Deployment'] },
      ],
    },
    stats: {
      heading: 'GitHub Stats',
      customStatsBaseUrl: '',
      statsTheme: 'custom',
      hideBorder: false,
      borderRadius: 6,
      showStatsCard: true,
      showTopLangs: true,
      showStreak: true,
      cardHeight: 165,
      snakeBranch: 'main',
    },
    activityGraph: {
      heading: 'Activity Graph',
      areaFill: true,
    },
    socials: {
      heading: 'Reach Me',
      badgeStyle: 'flat-square',
      email: 'hafizhmaulanayusuf6@gmail.com',
      portfolioUrl: 'https://fizzdev.vercel.app',
      instagram: 'hafizhmaulanayusuf_',
      tiktok: 'HFZH.dev',
      linkedin: '',
      discord: '',
      youtube: '',
      xTwitter: '',
    },
    supportLinks: {
      heading: 'Support My Work',
      saweria: '',
      trakteer: '',
      kofi: '',
      buyMeACoffee: '',
      githubSponsors: '',
    },
    customBadges: {
      heading: 'Highlights & Status',
      items: [
        {
          id: 'badge-1',
          label: 'Focus',
          message: 'Mobile & Web',
          color: 'c2410c',
          logo: 'github',
          url: '',
          style: 'flat-square',
        },
        {
          id: 'badge-2',
          label: 'Status',
          message: 'Open to Collaborate',
          color: '047857',
          logo: '',
          url: '',
          style: 'flat-square',
        },
      ],
    },
    accordion: {
      heading: 'More About Me',
      items: [
        {
          id: 'acc-1',
          title: 'Tools & Daily Setup',
          body: '- Editor: VS Code\n- Design: Figma\n- Version Control: Git & GitHub',
          defaultOpen: false,
        },
        {
          id: 'acc-2',
          title: 'How to Reach Me',
          body: 'Kirim email atau buka tautan sosial di atas untuk diskusi proyek atau kolaborasi.',
          defaultOpen: false,
        },
      ],
    },
    customMarkdown: {
      content: '> Open to meaningful software collaborations and learning together.',
    },
    quote: {
      text: 'Stay curious. Keep building.',
      style: 'codeblock',
    },
  };
}

export function applyTemplatePreset(current: ProfileConfig, templateId: TemplateId): ProfileConfig {
  const allOff = {
    header: false,
    typingAndBadges: false,
    about: false,
    calloutAlert: false,
    currentlyWorking: false,
    techStack: false,
    featuredProjects: false,
    experienceTimeline: false,
    focusTable: false,
    githubStats: false,
    activityGraph: false,
    snake: false,
    socials: false,
    supportLinks: false,
    customBadges: false,
    accordion: false,
    customMarkdown: false,
    quote: false,
    footer: false,
  };

  const applyThemePreset = (presetId: string): ThemeConfig => {
    const found = COLOR_PRESETS.find((p) => p.id === presetId);
    if (!found) return { ...current.theme, alignment: 'center' };
    return {
      preset: found.id,
      gradMid: found.gradMid,
      gradEnd: found.gradEnd,
      accent: found.accent,
      primary: found.primary,
      ring: found.ring,
      fire: found.fire,
      alignment: 'center',
    };
  };

  if (templateId === 'bento-creator') {
    return {
      ...current,
      templateId,
      theme: { ...current.theme, alignment: 'center' },
      identity: {
        ...current.identity,
        headerMode: 'hero-card',
        footerStyle: 'none',
      },
      heroCard: {
        ...current.heroCard,
        layout: 'bento',
        cardTheme: 'dark',
        backdrop: 'obsidian-waves',
        avatarShape: 'squircle',
        coverFade: 'medium',
      },
      techStack: { ...current.techStack, layout: 'skillicons-grid', perLine: 8 },
      enabledSections: {
        ...allOff,
        header: true,
        calloutAlert: true,
        techStack: true,
        featuredProjects: true,
        activityGraph: true,
        customBadges: true,
        socials: true,
        supportLinks: true,
      },
    };
  }

  if (templateId === 'terminal-hacker') {
    return {
      ...current,
      templateId,
      theme: applyThemePreset('cyan'),
      identity: {
        ...current.identity,
        headerMode: 'hero-card',
        footerStyle: 'none',
      },
      heroCard: {
        ...current.heroCard,
        layout: 'terminal',
        cardTheme: 'dark',
        backdrop: 'cyber-grid',
        avatarShape: 'squircle',
        coverFade: 'strong',
      },
      techStack: { ...current.techStack, layout: 'shields-flat', perLine: 8 },
      enabledSections: {
        ...allOff,
        header: true,
        typingAndBadges: true,
        about: true,
        techStack: true,
        githubStats: true,
        accordion: true,
        socials: true,
      },
    };
  }

  if (templateId === 'job-seeker-cv') {
    return {
      ...current,
      templateId,
      theme: { ...current.theme, alignment: 'left' },
      identity: {
        ...current.identity,
        headerMode: 'hero-card',
        footerStyle: 'none',
      },
      heroCard: {
        ...current.heroCard,
        layout: 'split',
        cardTheme: 'light',
        backdrop: 'studio-mesh',
        avatarShape: 'circle',
        coverFade: 'medium',
      },
      calloutAlert: {
        ...current.calloutAlert,
        kind: 'IMPORTANT',
        title: current.calloutAlert.title || 'Open to Opportunities',
      },
      techStack: { ...current.techStack, layout: 'skillicons-categorized', perLine: 8 },
      featuredProjects: { ...current.featuredProjects, mode: 'table' },
      enabledSections: {
        ...allOff,
        header: true,
        calloutAlert: true,
        about: true,
        experienceTimeline: true,
        featuredProjects: true,
        techStack: true,
        socials: true,
      },
    };
  }

  if (templateId === 'aesthetic-visual') {
    return {
      ...current,
      templateId,
      theme: applyThemePreset('violet'),
      identity: {
        ...current.identity,
        headerMode: 'hero-card',
        footerStyle: 'none',
      },
      heroCard: {
        ...current.heroCard,
        layout: 'glass',
        cardTheme: 'dark',
        backdrop: 'midnight-aurora',
        avatarShape: 'squircle',
        coverFade: 'soft',
      },
      techStack: { ...current.techStack, layout: 'skillicons-grid', perLine: 6 },
      enabledSections: {
        ...allOff,
        header: true,
        customBadges: true,
        about: true,
        techStack: true,
        snake: true,
        socials: true,
        quote: true,
      },
    };
  }

  if (templateId === 'oss-maintainer') {
    return {
      ...current,
      templateId,
      theme: applyThemePreset('emerald'),
      identity: {
        ...current.identity,
        headerMode: 'capsule',
        bannerStyle: 'rect',
        bannerHeight: 185,
        footerStyle: 'none',
      },
      featuredProjects: { ...current.featuredProjects, mode: 'repo-pins' },
      techStack: { ...current.techStack, layout: 'shields-flat', perLine: 8 },
      enabledSections: {
        ...allOff,
        header: true,
        customBadges: true,
        about: true,
        featuredProjects: true,
        githubStats: true,
        activityGraph: true,
        accordion: true,
        socials: true,
        supportLinks: true,
      },
    };
  }

  if (templateId === 'editorial-hero') {
    return {
      ...current,
      templateId,
      theme: { ...current.theme, alignment: 'center' },
      identity: {
        ...current.identity,
        headerMode: 'hero-card',
        footerStyle: 'none',
      },
      heroCard: {
        ...current.heroCard,
        layout: 'top',
      },
      techStack: { ...current.techStack, layout: 'skillicons-grid', perLine: 8 },
      enabledSections: {
        ...allOff,
        header: true,
        about: true,
        currentlyWorking: true,
        techStack: true,
        featuredProjects: true,
        githubStats: true,
        socials: true,
        quote: true,
      },
    };
  }

  if (templateId === 'clean-minimal') {
    return {
      ...current,
      templateId,
      theme: { ...current.theme, alignment: 'center' },
      identity: {
        ...current.identity,
        headerMode: 'capsule',
        bannerStyle: 'waving',
        bannerHeight: 185,
        footerStyle: 'waving',
      },
      about: { ...current.about, style: 'paragraphs' },
      techStack: { ...current.techStack, layout: 'skillicons-grid', perLine: 6 },
      enabledSections: {
        ...allOff,
        header: true,
        typingAndBadges: true,
        about: true,
        techStack: true,
        githubStats: true,
        snake: true,
        socials: true,
        footer: true,
      },
    };
  }

  if (templateId === 'structured-detailed') {
    return {
      ...current,
      templateId,
      theme: { ...current.theme, alignment: 'center' },
      identity: {
        ...current.identity,
        headerMode: 'capsule',
        bannerStyle: 'soft',
        bannerHeight: 200,
        footerStyle: 'none',
      },
      about: { ...current.about, style: 'paragraphs' },
      techStack: { ...current.techStack, layout: 'skillicons-categorized', perLine: 8 },
      enabledSections: {
        ...allOff,
        header: true,
        typingAndBadges: true,
        about: true,
        techStack: true,
        focusTable: true,
        githubStats: true,
        socials: true,
        quote: true,
      },
    };
  }

  if (templateId === 'showcase-builder') {
    return {
      ...current,
      templateId,
      theme: { ...current.theme, alignment: 'center' },
      identity: {
        ...current.identity,
        headerMode: 'capsule',
        bannerStyle: 'slice',
        bannerHeight: 190,
        footerStyle: 'waving',
      },
      techStack: { ...current.techStack, layout: 'skillicons-grid', perLine: 8 },
      enabledSections: {
        ...allOff,
        header: true,
        typingAndBadges: true,
        about: true,
        currentlyWorking: true,
        techStack: true,
        featuredProjects: true,
        githubStats: true,
        activityGraph: true,
        snake: true,
        socials: true,
        footer: true,
      },
    };
  }

  // modern-hybrid
  return {
    ...current,
    templateId: 'modern-hybrid',
    theme: { ...current.theme, alignment: 'center' },
    identity: {
      ...current.identity,
      headerMode: 'capsule',
      bannerStyle: 'waving',
      bannerHeight: 200,
      footerStyle: 'waving',
    },
    techStack: { ...current.techStack, layout: 'skillicons-categorized', perLine: 6 },
    enabledSections: {
      ...allOff,
      header: true,
      typingAndBadges: true,
      about: true,
      techStack: true,
      focusTable: true,
      githubStats: true,
      snake: true,
      socials: true,
      quote: true,
      footer: true,
    },
  };
}
