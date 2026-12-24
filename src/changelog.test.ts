/// <reference types="vite/client" />
import { describe, expect, it } from "vitest";
import releaseNotes from "../shared/CHANGELOG.md?raw";
import faq from "../shared/Sources/App/Resources/Legal/faq.md?raw";
import privacy from "../shared/Sources/App/Resources/Legal/privacy.md?raw";
import terms from "../shared/Sources/App/Resources/Legal/terms.md?raw";
import changelogMd from "../content/changelog.md?raw";
import downloadHtml from "../parked/download/index.html?raw";
import homeHtml from "../public/index.html?raw";
import vercelJson from "../vercel.json?raw";
import { changelogPage, parseChangelog } from "./changelog";
import { LEGAL_PAGES, legalPage } from "./legal";

const parse = (html: string): Document => new DOMParser().parseFromString(html, "text/html");
const text = (el: Element | null | undefined): string => (el?.textContent ?? "").replace(/\s+/g, " ").trim();
const SOURCES = { faq, privacy, terms };
const changelog = parseChangelog(changelogMd);
const page = parse(changelogPage(changelogMd));
const MAX_WORDS = 40;

describe("the changelog", () => {
  it("changelogHasEntryForEveryVersion: every version in CHANGELOG.md has an entry", () => {
    const released = [...releaseNotes.matchAll(/^## \[(\d+\.\d+\.\d+)\]/gm)].map((match) => match[1]);
    expect(released.length).toBeGreaterThan(0);
    const listed = changelog.entries.map((entry) => entry.version);
    for (const version of released) expect(listed, version).toContain(version);
    for (const version of released) expect(page.querySelector(`[data-version="${version}"]`), version).not.toBeNull();
  });

  it("changelogUpcomingComesFirst: Upcoming, then every version newest first", () => {
    const sections = [...page.querySelectorAll("main#main [data-upcoming], main#main [data-version]")];
    expect(sections[0]?.hasAttribute("data-upcoming")).toBe(true);
    expect(text(sections[0])).toContain(changelog.upcoming);
    const versions = changelog.entries.map((entry) => entry.version);
    expect(versions).toEqual([...versions].sort((a, b) => b.localeCompare(a, "en", { numeric: true })));
  });

  it("keeps each summary to 40 words, with an ISO date shown in the site's format", () => {
    for (const entry of changelog.entries) {
      expect(entry.summary.split(/\s+/).length, entry.version).toBeLessThanOrEqual(MAX_WORDS);
      expect(entry.date, entry.version).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
    expect(page.querySelector('[data-version="0.1.0"] time')?.outerHTML).toBe('<time datetime="2026-09-29">29 Sep 2026</time>');
  });

  it("refuses a heading it cannot read, so a typo fails the build", () => {
    expect(() => parseChangelog("## Upcoming\nSoon.\n## 0.7 · tomorrow\nText.")).toThrow(/0\.7 · tomorrow/);
    expect(() => parseChangelog("## 0.1.0 · 2026-09-29\nText.")).toThrow(/Upcoming/);
  });

  it("escapes what the file says, so nothing in it can run", () => {
    const html = changelogPage("## Upcoming\n<script>alert(1)</script>\n## 0.1.0 · 2026-09-29\n<img src=x onerror=alert(1)>");
    expect(parse(html).querySelector("main script, main img")).toBeNull();
  });

  it("works without scripts: one h1, a skip link, no inline style", () => {
    expect(page.querySelectorAll("h1")).toHaveLength(1);
    expect(page.querySelector('a.skip[href="#main"]')).not.toBeNull();
    expect(page.querySelector("[style]")).toBeNull();
    expect(page.querySelector("main script")).toBeNull();
  });
});

describe("the footer", () => {
  const footer = (doc: Document): Element[] => [...doc.querySelectorAll('footer nav[aria-label="Footer"] a')];

  const docs = {
    home: parse(homeHtml),
    download: parse(downloadHtml),
    changelog: page,
    ...Object.fromEntries(LEGAL_PAGES.map((legal) => [legal.slug, parse(legalPage(legal, SOURCES[legal.file]))])),
  };

  it("everyPageFooterLinksChangelog: every live page links the changelog, after Privacy", () => {
    // The parked download page is no longer served, so the live footer rule
    // does not apply to it; its dock is still checked below.
    const live = Object.fromEntries(Object.entries(docs).filter(([name]) => name !== "download"));
    for (const [name, doc] of Object.entries(live)) {
      const labels = footer(doc).map(text);
      expect(labels.indexOf("Changelog"), name).toBe(labels.indexOf("Privacy") + 1);
      expect(footer(doc).find((a) => text(a) === "Changelog")?.getAttribute("href"), name).toBe("/changelog/");
    }
    expect(footer(page).filter((a) => a.getAttribute("aria-current") === "page").map(text)).toEqual(["Changelog"]);
  });

  it("keeps each release's own version, which site.js must never overwrite", () => {
    // site.ts fills the footer's current version line on every page. When that
    // marker and the changelog's per release attribute shared a name, every
    // row on this page was rewritten to the newest version, losing its date
    // and summary.
    const rows = [...page.querySelectorAll("[data-version]")];
    expect(rows.length).toBeGreaterThan(1);
    expect(new Set(rows.map((row) => row.getAttribute("data-version"))).size).toBe(rows.length);
    for (const row of rows) expect(row.querySelector("time"), row.getAttribute("data-version") ?? "").not.toBeNull();
  });

  it("carries no element that the footer version writer would claim", () => {
    for (const [name, doc] of Object.entries(docs)) {
      if (name === "home") continue;
      expect(doc.querySelectorAll("[data-latest-version]"), name).toHaveLength(0);
    }
    expect(parse(homeHtml).querySelectorAll("[data-latest-version]")).toHaveLength(1);
  });

  it("puts Changelog in the top bar where Beta notes was, and links the old notes nowhere", () => {
    for (const [name, doc] of Object.entries(docs)) {
      const dock = [...doc.querySelectorAll("[data-dock] > a")];
      expect(dock.map(text), name).toEqual(["Tomato", "Features", "Privacy", "Changelog", "Register for beta"]);
      expect(dock[3]?.getAttribute("href"), name).toBe("/changelog/");
      const links = [...doc.querySelectorAll("a")].map((a) => a.getAttribute("href") ?? "");
      expect(links.filter((href) => href.endsWith("#beta")), name).toEqual([]);
    }
  });
});

describe("the content security policy", () => {
  it("cspAllowsSelfMediaOnly: media from this site and nowhere else", () => {
    const { headers } = JSON.parse(vercelJson) as { headers: { source: string; headers: { key: string; value: string }[] }[] };
    const policy = headers
      .flatMap((rule) => rule.headers)
      .filter((header) => header.key === "Content-Security-Policy")
      .map((header) => header.value);
    expect(policy).toHaveLength(1);
    const [csp = ""] = policy;
    const directives = csp.split(";").map((directive) => directive.trim());
    expect(directives).toContain("media-src 'self'");
    expect(directives).toContain("default-src 'none'");
    expect(directives.filter((directive) => directive.startsWith("media-src"))).toHaveLength(1);
  });
});
