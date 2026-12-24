<p align="center">
  <img src="./public/tomato-180.png" alt="Tomato logo" width="80" height="80">
</p>

<h1 align="center">Tomato website</h1>

<p align="center">
  The product page for <a href="https://github.com/tomato-browser/app">Tomato</a>, a native macOS browser.<br>
  <a href="https://tomato.v-ai.org/"><strong>tomato.v-ai.org</strong></a>
</p>

---

Static HTML, Tailwind and a little TypeScript, bundled by Vite and hosted on Vercel. The one piece of server code is the beta registration endpoint. The site also serves the app's auto update feeds, so a deploy can offer an update to every user.

## Run it

You need Node.js 22.18 or later.

```bash
npm ci
npm run build      # writes into public/
npm run serve      # http://localhost:8800
```

`npm run serve` imitates the Vercel deploy: clean URLs, the 404 page and `/api/register`. Without the Supabase variables it uses a fake database and writes nothing. `npm run dev` rebuilds the stylesheet as you edit.

```bash
npm test
npm run typecheck
```

## What is where

| Path | What it holds |
| --- | --- |
| `public/` | The deploy folder: the home page, images, fonts, videos and update feeds |
| `src/` | Scripts, page builders and tests |
| `api/register.ts` | The beta registration endpoint (a Vercel Function) |
| `content/changelog.md` | The text of the `/changelog` page |
| `shared/` | Copies of files owned by the app and marketing repositories |
| `install-guide/` | The installer window background, used by the app's packaging script |
| `parked/` | The download page, kept out of the deploy for now |
| `mock/` | A design mock |

The build also writes `/help`, `/privacy`, `/terms`, `/changelog`, the 404 page, `sitemap.xml`, `robots.txt` and `llms.txt` into `public/`. Git ignores those.

## Shared files

The help, privacy and terms text, the mascot and a few other files belong to other repositories. This one keeps copies in `shared/`, so it builds on its own. **Do not edit `shared/` by hand.** Change the original, then:

```bash
scripts/sync-shared.sh     # expects ../app and ../marketing
npm run build && npm test
git diff shared/
```

Set `APP` or `MARKETING` if those repositories live elsewhere.

## Deploy

Vercel builds every push, using `vercel.json`. In the Vercel project:

- **Git:** `tomato-browser/website`
- **Root Directory:** empty
- **Environment variables:** `SUPABASE_URL` and `SUPABASE_SERVICE_KEY`

The `beta_signup` table that the endpoint writes to is created by the app repository, in `supabase/migrations/`.

## Releases

The app's release scripts write into this repository, so clone it beside the app as `../website`. They update `src/release-manifest.ts` and `public/appcast-*.xml`. Commit those here after the installers are uploaded. The full runbook is [docs/release.md](https://github.com/tomato-browser/app/blob/main/docs/release.md) in the app repository.

The launch videos in `public/video/` come from `launch-video/render.sh` in the [marketing repository](https://github.com/tomato-browser/marketing).
