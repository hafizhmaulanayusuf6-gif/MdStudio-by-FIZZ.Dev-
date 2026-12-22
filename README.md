# MdStudio (by FiZZ.DEV)

A fast, client-side GitHub Profile README Studio built with React, TypeScript, Vite, and Tailwind CSS.

## Features

- **Split-Screen Live Editor**: Edit sections on the left while previewing GitHub Dark/Light rendering and raw Markdown on the right.
- **3 Preset Templates + Full Customization**: Start with *Modern Hybrid*, *Clean Minimal*, or *Structured Detailed*, then toggle or reorder any section, pick banner styles, switch Tech Stack layouts (`skillicons.dev` or `shields.io`), and apply preset or custom hex themes.
- **Zero-Login Persistence**: Auto-fill from GitHub Public API, auto-save to `localStorage`, Export/Import `.json` configs, and generate Share Links (`#cfg=...`).
- **Smart Stats & Snake Helper**: Built-in 3-step guide for deploying your own `github-readme-stats` on Vercel plus one-click `.github/workflows/snake.yml` generation and download.
- **Bilingual Interface**: Switch between Indonesian (`ID`) and English (`EN`).

## Local Development

```bash
npm install
npm run dev
```

## Build & Self-Check

```bash
npm run check
npm run build
```

## Deploy to Vercel

Import this repository into Vercel. Vite is auto-detected with build command `npm run build` and output directory `dist`.
