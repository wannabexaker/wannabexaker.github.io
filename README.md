# wannabexaker.github.io

Portfolio of Ioannis Dimos, full-stack developer with a background in networks, telecom and IoT

Live: https://wannabexaker.github.io

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Installation](#installation)
- [Usage](#usage)
- [Bundled sub-apps](#bundled-sub-apps)
- [Deployment](#deployment)
- [Project Structure](#project-structure)
- [Notes](#notes)
- [License](#license)

## Overview

Statically exported Next.js site deployed to GitHub Pages. All content is hardcoded in component files: there is no CMS, no database and no server. The build also bundles two apps from other repositories, EM Spectrum and MCQ Trainer, under their own paths.

## Features

- Home page with Hero, About, Skills, Projects and Contact sections
- Featured project cards for OlamovOS (olamov.com), EM Spectrum, MCQ Trainer and Fit Sentry (Google Play)
- Pinned repository cards for NetSentry, SafestNotes, PMD and The Eye in the Sky, with GitHub metadata fetched client-side and a hardcoded fallback
- NetSentry demo video in a modal that closes on `Escape`
- Writeup pages for SQL injection and for social engineering and physical security under `/writeups/`
- Full-stack and network/telecom CV downloads, and copy-to-clipboard email in Contact
- EM Spectrum at `/em-spectrum/` and MCQ Trainer at `/mcq-trainer/`, built from their own repositories
- Page metadata, JSON-LD, an Open Graph image, and generated `sitemap.xml`, `robots.txt` and web manifest
- Fit Sentry privacy policy at `/fit-sentry/privacy.html`
- Framer Motion animations that are skipped when the OS reduced-motion setting is on

## Architecture

`src/app/page.tsx` assembles the home page from independent client components with no shared state. `projects.tsx` fetches `api.github.com` in a `useEffect`: the API supplies each pinned repository's URL and creation year, while titles and descriptions come from the local `fallbackProjects` array, which also renders when the API fails. The writeups are separate static routes, and the metadata routes are rendered once at build time.

### Components

| Component | Role |
|---|---|
| `hero-block.tsx` | Hero with typing role animation and ASCII art |
| `about.tsx` | Bio card and terminal-style block |
| `skills.tsx` | Skill cards grid |
| `projects.tsx` | Featured cards, pinned repositories with GitHub API fetch and fallback, writeup cards, video modal |
| `contact.tsx` | Contact links and CV downloads |
| `navbar.tsx` | Fixed top navigation |
| `footer.tsx` | Footer |
| `src/components/ui/` | shadcn/ui base components |

## Tech Stack

| Technology | Role |
|---|---|
| Next.js 16 | Framework, static export |
| React 19 | Component model |
| TypeScript 5 | Type safety |
| Tailwind CSS 4 | Utility styles |
| shadcn/ui | Base UI components |
| Framer Motion | Animations |
| Lucide React | Icons |
| tw-animate-css | CSS animation utilities |
| GitHub Actions | Build and deploy to GitHub Pages |

## Installation

```bash
git clone https://github.com/wannabexaker/wannabexaker.github.io
cd wannabexaker.github.io
npm install
```

## Usage

```bash
npm run dev      # dev server at http://localhost:3000
npm run build    # sync the sub-apps, then static export to out/
npx serve out    # preview the static build
npm run lint
```

`npm start` (`next start`) does not work with `output: "export"`.

## Bundled sub-apps

`npm run build` runs two sync scripts before `next build`. Each one puts a separate app under `public/`:

| Path | Source repo | Script | What it does |
|---|---|---|---|
| `/em-spectrum/` | [wannabexaker/EM_Spectrum](https://github.com/wannabexaker/EM_Spectrum) | `scripts/sync-em-spectrum.mjs` | Builds the app with base path `/em-spectrum` and copies its `out/` to `public/em-spectrum/` |
| `/mcq-trainer/` | [wannabexaker/MCQ](https://github.com/wannabexaker/MCQ) | `scripts/sync-mcq.mjs` | Copies the static MCQ Trainer files to `public/mcq-trainer/` |

To include them in a local build, clone both next to this repository, or point `EM_SPECTRUM_PATH` and `MCQ_PATH` at existing clones:

```bash
git clone https://github.com/wannabexaker/EM_Spectrum ../EM_Spectrum/em-spectrum
git clone https://github.com/wannabexaker/MCQ ../mcq
```

A missing source is skipped locally and the build continues without that sub-app. In CI it fails the build instead, so GitHub Pages keeps the last good deployment. Both output folders are git-ignored.

## Deployment

A push to `main`, or a manual run, starts `.github/workflows/deploy.yml`. It checks out this repository, `EM_Spectrum` and `MCQ`, runs `npm ci` and `npm run build`, and publishes `out/` with `actions/deploy-pages`.

## Project Structure

```text
wannabexaker.github.io/
├── src/
│   ├── app/
│   │   ├── page.tsx                    home page, assembles all sections
│   │   ├── layout.tsx                  root layout, metadata, JSON-LD
│   │   ├── globals.css                 dark theme variables, custom classes
│   │   ├── manifest.ts                 web app manifest
│   │   ├── robots.ts                   robots.txt
│   │   ├── sitemap.ts                  sitemap.xml
│   │   └── writeups/
│   │       ├── sql-injection/          SQL injection writeup
│   │       └── social-engineering/     social engineering and physical security writeup
│   ├── components/                     page sections, see Components
│   │   └── ui/                         shadcn/ui base components
│   └── lib/
│       └── utils.ts                    cn() class name helper
├── public/
│   ├── Ioannis_Dimos_CV_FullStack.pdf  CV, full-stack
│   ├── Ioannis_Dimos_CV_Network.pdf    CV, network and telecom
│   ├── og.png                          Open Graph image
│   ├── screenshots/                    pinned repository previews
│   ├── videos/                         NetSentry demo video
│   └── fit-sentry/privacy.html         Fit Sentry privacy policy
├── scripts/
│   ├── sync-em-spectrum.mjs            builds EM Spectrum into public/em-spectrum/
│   └── sync-mcq.mjs                    copies MCQ Trainer into public/mcq-trainer/
├── .github/workflows/deploy.yml        build and deploy to GitHub Pages
├── next.config.ts                      static export config
└── package.json
```

## Notes

`next.config.ts` sets `output: "export"` and `images.unoptimized: true`, so there are no API routes, no request-time server rendering and no ISR. The GitHub API call in `projects.tsx` is client-side for that reason.

## License

Free Personal Use License (FPUL), see [LICENSE](LICENSE).
