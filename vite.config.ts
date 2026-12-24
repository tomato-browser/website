import { readFileSync } from "node:fs";
import type { Plugin } from "vite";
import { defineConfig } from "vitest/config";
import { changelogPage } from "./src/changelog.ts";
import { LEGAL_PAGES, legalPage } from "./src/legal.ts";
import type { MascotAnimation } from "./src/mascot.ts";
import { notFoundPage } from "./src/notfound.ts";
import { llmsTxt, robotsTxt, sitemapXml } from "./src/routes.ts";

// Copied from the app by scripts/sync-shared.sh, so both show the same text.
const LEGAL = new URL("./shared/Sources/App/Resources/Legal/", import.meta.url);

/// Writes /help, /privacy and /terms into the deploy folder beside the other pages.
function legalPages(): Plugin {
  return {
    name: "legal-pages",
    generateBundle() {
      for (const page of LEGAL_PAGES) {
        const markdown = readFileSync(new URL(`${page.file}.md`, LEGAL), "utf8");
        this.emitFile({ type: "asset", fileName: `${page.slug}/index.html`, source: legalPage(page, markdown) });
      }
    },
  };
}

/// Writes 404.html, which Vercel serves for every unmatched path. The mascot
/// and its animation are copied from the app.
function notFound(): Plugin {
  const ART = new URL("./shared/design/mascot/tomato.svg", import.meta.url);
  const ANIMATION = new URL("./shared/Sources/Mascot/Resources/animations/mood-asks.json", import.meta.url);
  return {
    name: "not-found-page",
    generateBundle() {
      const art = readFileSync(ART, "utf8");
      const animation = JSON.parse(readFileSync(ANIMATION, "utf8")) as MascotAnimation;
      const { html, css } = notFoundPage(art, animation);
      this.emitFile({ type: "asset", fileName: "404.html", source: html });
      this.emitFile({ type: "asset", fileName: "404.css", source: css });
    },
  };
}

/// Writes the three files crawlers look for, all from src/routes.ts.
function crawlFiles(): Plugin {
  return {
    name: "crawl-files",
    generateBundle() {
      const today = new Date().toISOString().slice(0, 10);
      this.emitFile({ type: "asset", fileName: "sitemap.xml", source: sitemapXml(today) });
      this.emitFile({ type: "asset", fileName: "robots.txt", source: robotsTxt() });
      this.emitFile({ type: "asset", fileName: "llms.txt", source: llmsTxt() });
    },
  };
}

/// Writes /changelog from content/changelog.md.
function changelogPages(): Plugin {
  return {
    name: "changelog-page",
    generateBundle() {
      const markdown = readFileSync(new URL("./content/changelog.md", import.meta.url), "utf8");
      this.emitFile({ type: "asset", fileName: "changelog/index.html", source: changelogPage(markdown) });
    },
  };
}

// Bundles the page scripts into the deploy folder, beside the files already there.
export default defineConfig({
  publicDir: false,
  plugins: [legalPages(), changelogPages(), notFound(), crawlFiles()],
  // Tests import the app's legal files and the root CHANGELOG.md; a single file entry fails with ?raw.
  server: { fs: { allow: [".", ".."] } },
  build: {
    outDir: "public",
    emptyOutDir: false,
    rolldownOptions: {
      input: { site: "src/site.ts" },
      output: { entryFileNames: "[name].js", chunkFileNames: "[name].js" },
    },
  },
  test: { environment: "jsdom" },
});
