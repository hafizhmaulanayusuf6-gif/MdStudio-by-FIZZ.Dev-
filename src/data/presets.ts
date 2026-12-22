import type { ProfileConfig, SectionId, TemplateId, ThemeConfig } from '../types/profile.ts';

export const DEFAULT_SECTION_ORDER: SectionId[] = [
  'header',
  'typingAndBadges',
  'about',
  'techStack',
  'focusTable',
  'githubStats',
  'snake',
  'socials',
  'quote',
  'footer',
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
    primary: 'ea580c',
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
    primary: 'd97706',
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
    primary: 'dc2626',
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
    primary: '1f6feb',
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
    primary: '059669',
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
    primary: rgbToHex(r * 0.88, g * 0.88, b * 0.88),
    ring: valid,
    fire: rgbToHex(r + (255 - r) * 0.18, g + (255 - g) * 0.18, b * 0.8),
    alignment,
  };
}

export function createDefaultConfig(): ProfileConfig {
  return {
    version: 1,
    templateId: 'modern-hybrid',
    sectionOrder: [...DEFAULT_SECTION_ORDER],
    enabledSections: {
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
    theme: {
      preset: 'ember',
      gradMid: '7c2d12',
      gradEnd: 'f97316',
      accent: 'fb923c',
      primary: 'ea580c',
      ring: 'f97316',
      fire: 'fbbf24',
      alignment: 'center',
    },
    identity: {
      githubUsername: 'hafizhmaulanayusuf6-gif',
      displayName: 'Hafizh | FIZZ.DEV',
      subtitle: 'Software Development Student • Indonesia',
      bannerStyle: 'waving',
      bannerHeight: 200,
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
      showStatsCard: true,
      showTopLangs: true,
      showStreak: true,
      cardHeight: 165,
      snakeBranch: 'main',
    },
    socials: {
      heading: 'Reach Me',
      email: 'hafizhmaulanayusuf6@gmail.com',
      portfolioUrl: 'https://fizzdev.vercel.app',
      instagram: 'hafizhmaulanayusuf_',
      tiktok: 'HFZH.dev',
      linkedin: '',
      discord: '',
      youtube: '',
      xTwitter: '',
    },
    quote: {
      text: 'Stay curious. Keep building.',
      style: 'codeblock',
    },
  };
}

export function applyTemplatePreset(current: ProfileConfig, templateId: TemplateId): ProfileConfig {
  if (templateId === 'clean-minimal') {
    return {
      ...current,
      templateId,
      theme: { ...current.theme, alignment: 'center' },
      identity: {
        ...current.identity,
        bannerStyle: 'waving',
        bannerHeight: 185,
        footerStyle: 'waving',
      },
      about: { ...current.about, style: 'paragraphs' },
      techStack: { ...current.techStack, layout: 'skillicons-grid', perLine: 6 },
      enabledSections: {
        header: true,
        typingAndBadges: true,
        about: true,
        techStack: true,
        focusTable: false,
        githubStats: true,
        snake: true,
        socials: true,
        quote: false,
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
        bannerStyle: 'soft',
        bannerHeight: 200,
        footerStyle: 'none',
      },
      about: { ...current.about, style: 'paragraphs' },
      techStack: { ...current.techStack, layout: 'skillicons-categorized', perLine: 8 },
      enabledSections: {
        header: true,
        typingAndBadges: true,
        about: true,
        techStack: true,
        focusTable: true,
        githubStats: true,
        snake: false,
        socials: true,
        quote: true,
        footer: false,
      },
    };
  }

  return {
    ...current,
    templateId: 'modern-hybrid',
    theme: { ...current.theme, alignment: 'center' },
    identity: {
      ...current.identity,
      bannerStyle: 'waving',
      bannerHeight: 200,
      footerStyle: 'waving',
    },
    techStack: { ...current.techStack, layout: 'skillicons-categorized', perLine: 6 },
    enabledSections: {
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
