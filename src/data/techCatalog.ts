export interface TechItem {
  id: string;
  label: string;
  group: 'Mobile' | 'Frontend' | 'Backend' | 'Database' | 'Tools';
  color: string;
  shieldLogo: string;
}

export const TECH_CATALOG: TechItem[] = [
  // Mobile
  { id: 'flutter', label: 'Flutter', group: 'Mobile', color: '02569B', shieldLogo: 'flutter' },
  { id: 'dart', label: 'Dart', group: 'Mobile', color: '0175C2', shieldLogo: 'dart' },
  { id: 'kotlin', label: 'Kotlin', group: 'Mobile', color: '7F52FF', shieldLogo: 'kotlin' },
  { id: 'swift', label: 'Swift', group: 'Mobile', color: 'F05138', shieldLogo: 'swift' },
  { id: 'androidstudio', label: 'Android Studio', group: 'Mobile', color: '3DDC84', shieldLogo: 'androidstudio' },

  // Frontend
  { id: 'html', label: 'HTML5', group: 'Frontend', color: 'E34F26', shieldLogo: 'html5' },
  { id: 'css', label: 'CSS3', group: 'Frontend', color: '1572B6', shieldLogo: 'css3' },
  { id: 'js', label: 'JavaScript', group: 'Frontend', color: 'F7DF1E', shieldLogo: 'javascript' },
  { id: 'ts', label: 'TypeScript', group: 'Frontend', color: '3178C6', shieldLogo: 'typescript' },
  { id: 'react', label: 'React', group: 'Frontend', color: '20232A', shieldLogo: 'react' },
  { id: 'nextjs', label: 'Next.js', group: 'Frontend', color: '111111', shieldLogo: 'nextdotjs' },
  { id: 'vue', label: 'Vue.js', group: 'Frontend', color: '4FC08D', shieldLogo: 'vuedotjs' },
  { id: 'nuxtjs', label: 'Nuxt', group: 'Frontend', color: '00DC82', shieldLogo: 'nuxtdotjs' },
  { id: 'svelte', label: 'Svelte', group: 'Frontend', color: 'FF3E00', shieldLogo: 'svelte' },
  { id: 'astro', label: 'Astro', group: 'Frontend', color: 'BC52EE', shieldLogo: 'astro' },
  { id: 'tailwind', label: 'Tailwind CSS', group: 'Frontend', color: '06B6D4', shieldLogo: 'tailwindcss' },
  { id: 'bootstrap', label: 'Bootstrap', group: 'Frontend', color: '7952B3', shieldLogo: 'bootstrap' },
  { id: 'sass', label: 'Sass', group: 'Frontend', color: 'CC6699', shieldLogo: 'sass' },
  { id: 'vite', label: 'Vite', group: 'Frontend', color: '646CFF', shieldLogo: 'vite' },
  { id: 'redux', label: 'Redux', group: 'Frontend', color: '764ABC', shieldLogo: 'redux' },
  { id: 'threejs', label: 'Three.js', group: 'Frontend', color: '111111', shieldLogo: 'threedotjs' },

  // Backend
  { id: 'php', label: 'PHP', group: 'Backend', color: '777BB4', shieldLogo: 'php' },
  { id: 'laravel', label: 'Laravel', group: 'Backend', color: 'FF2D20', shieldLogo: 'laravel' },
  { id: 'nodejs', label: 'Node.js', group: 'Backend', color: '339933', shieldLogo: 'nodedotjs' },
  { id: 'express', label: 'Express', group: 'Backend', color: '222222', shieldLogo: 'express' },
  { id: 'nestjs', label: 'NestJS', group: 'Backend', color: 'E0234E', shieldLogo: 'nestjs' },
  { id: 'python', label: 'Python', group: 'Backend', color: '3776AB', shieldLogo: 'python' },
  { id: 'django', label: 'Django', group: 'Backend', color: '092E20', shieldLogo: 'django' },
  { id: 'fastapi', label: 'FastAPI', group: 'Backend', color: '009688', shieldLogo: 'fastapi' },
  { id: 'go', label: 'Go', group: 'Backend', color: '00ADD8', shieldLogo: 'go' },
  { id: 'rust', label: 'Rust', group: 'Backend', color: '222222', shieldLogo: 'rust' },
  { id: 'java', label: 'Java', group: 'Backend', color: 'ED8B00', shieldLogo: 'openjdk' },
  { id: 'spring', label: 'Spring', group: 'Backend', color: '6DB33F', shieldLogo: 'spring' },
  { id: 'cs', label: 'C#', group: 'Backend', color: '512BD4', shieldLogo: 'dotnet' },
  { id: 'cpp', label: 'C++', group: 'Backend', color: '00599C', shieldLogo: 'cplusplus' },
  { id: 'graphql', label: 'GraphQL', group: 'Backend', color: 'E10098', shieldLogo: 'graphql' },

  // Database
  { id: 'mysql', label: 'MySQL', group: 'Database', color: '4479A1', shieldLogo: 'mysql' },
  { id: 'postgres', label: 'PostgreSQL', group: 'Database', color: '4169E1', shieldLogo: 'postgresql' },
  { id: 'mongodb', label: 'MongoDB', group: 'Database', color: '47A248', shieldLogo: 'mongodb' },
  { id: 'sqlite', label: 'SQLite', group: 'Database', color: '003B57', shieldLogo: 'sqlite' },
  { id: 'redis', label: 'Redis', group: 'Database', color: 'DC382D', shieldLogo: 'redis' },
  { id: 'supabase', label: 'Supabase', group: 'Database', color: '3ECF8E', shieldLogo: 'supabase' },
  { id: 'firebase', label: 'Firebase', group: 'Database', color: 'FFCA28', shieldLogo: 'firebase' },
  { id: 'prisma', label: 'Prisma', group: 'Database', color: '2D3748', shieldLogo: 'prisma' },

  // Tools
  { id: 'git', label: 'Git', group: 'Tools', color: 'F05032', shieldLogo: 'git' },
  { id: 'github', label: 'GitHub', group: 'Tools', color: '181717', shieldLogo: 'github' },
  { id: 'vscode', label: 'VS Code', group: 'Tools', color: '007ACC', shieldLogo: 'visualstudiocode' },
  { id: 'figma', label: 'Figma', group: 'Tools', color: 'F24E1E', shieldLogo: 'figma' },
  { id: 'postman', label: 'Postman', group: 'Tools', color: 'FF6C37', shieldLogo: 'postman' },
  { id: 'docker', label: 'Docker', group: 'Tools', color: '2496ED', shieldLogo: 'docker' },
  { id: 'linux', label: 'Linux', group: 'Tools', color: '222222', shieldLogo: 'linux' },
  { id: 'vercel', label: 'Vercel', group: 'Tools', color: '111111', shieldLogo: 'vercel' },
  { id: 'netlify', label: 'Netlify', group: 'Tools', color: '00C7B7', shieldLogo: 'netlify' },
  { id: 'cloudflare', label: 'Cloudflare', group: 'Tools', color: 'F38020', shieldLogo: 'cloudflare' },
  { id: 'aws', label: 'AWS', group: 'Tools', color: '232F3E', shieldLogo: 'amazonaws' },
  { id: 'nginx', label: 'Nginx', group: 'Tools', color: '009639', shieldLogo: 'nginx' },
  { id: 'npm', label: 'npm', group: 'Tools', color: 'CB3837', shieldLogo: 'npm' },
  { id: 'pnpm', label: 'pnpm', group: 'Tools', color: 'F69220', shieldLogo: 'pnpm' },
  { id: 'arduino', label: 'Arduino', group: 'Tools', color: '00979D', shieldLogo: 'arduino' },
];

export const TECH_MAP: Record<string, TechItem> = Object.fromEntries(
  TECH_CATALOG.map((item) => [item.id, item])
);

export const GITHUB_LANG_TO_ICON: Record<string, string> = {
  Dart: 'dart',
  HTML: 'html',
  CSS: 'css',
  JavaScript: 'js',
  TypeScript: 'ts',
  PHP: 'php',
  Blade: 'laravel',
  Python: 'python',
  Go: 'go',
  Rust: 'rust',
  Java: 'java',
  Kotlin: 'kotlin',
  Swift: 'swift',
  Vue: 'vue',
  Svelte: 'svelte',
  'C#': 'cs',
  'C++': 'cpp',
  SCSS: 'sass',
};
