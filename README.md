<p align="center">
  <img src="./public/tomato-180.png" alt="Tomato logo" width="80" height="80">
</p>

<h1 align="center">Tomato website</h1>

<p align="center">
  The product page for <a href="https://github.com/tomato-browser/app">Tomato</a>, a native macOS browser.<br>
  <a href="https://tomato.v-ai.org/"><strong>tomato.v-ai.org</strong></a>
</p>

---

Static HTML, Tailwind and a little TypeScript, bundled by Vite and hosted on Vercel. There is no server code. Visitors download the current version, 0.1.0 (beta), straight from Cloudflare R2. The site also serves the app's auto update feeds, so a deploy can offer an update to every user.

## Run it

You need Node.js 22.18 or later.

```bash
npm ci
npm run build      # writes into public/
npm run serve      # http://localhost:8800
```

`npm run serve` imitates the Vercel deploy: clean URLs and the 404 page. `npm run dev` rebuilds the stylesheet as you edit.

```bash
npm test
npm run typecheck
```

## What is where

| Path | What it holds |
| --- | --- |
| `public/` | The deploy folder: the home page, images, fonts, videos and update feeds |
| `src/` | Scripts, page builders and tests |
| `content/` | The changelog text, plus the legal text and mascot copied from the app |
| `install-guide/` | The installer window background, used by the app's packaging script |

The build also writes `/help`, `/privacy`, `/terms`, `/changelog`, the 404 page, `sitemap.xml`, `robots.txt` and `llms.txt` into `public/`. Git ignores those.

## Files from the app

The help, privacy and terms text and the 404 mascot belong to the app repository. This one keeps copies in `content/legal/` and `content/mascot/`, so it builds on its own. Do not edit the copies. Change the original, then:

```bash
scripts/sync-content.sh     # expects ../app
npm run build && npm test
git diff content/
```

Set `APP` if that repository lives elsewhere.

## Deploy

Vercel builds every push, using `vercel.json`. In the Vercel project:

- **Git:** `tomato-browser/website`
- **Root Directory:** empty
- **Environment variables:** none are required. `VITE_GA_ID` turns on Google Analytics.

## Releases

The app's release scripts write into this repository, so clone it beside the app as `../website`. They update `src/release-manifest.ts` and `public/appcast-*.xml`. Commit those here after the installers are uploaded. The full runbook is [docs/release.md](https://github.com/tomato-browser/app/blob/main/docs/release.md) in the app repository.

The launch videos in `public/video/` come from `launch-video/render.sh` in the [marketing repository](https://github.com/tomato-browser/marketing).
