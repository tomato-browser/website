/// <reference types="vite/client" />
import { describe, expect, it } from "vitest";
import faq from "../shared/Sources/App/Resources/Legal/faq.md?raw";
import privacy from "../shared/Sources/App/Resources/Legal/privacy.md?raw";
import terms from "../shared/Sources/App/Resources/Legal/terms.md?raw";
import changelogMd from "../content/changelog.md?raw";
import homeHtml from "../public/index.html?raw";
import ogImage from "../public/og.jpg?inline";
import tomatoSvg from "../public/tomato.svg?raw";
import vercelJson from "../vercel.json?raw";
import { changelogPage } from "./changelog";
import { LEGAL_PAGES, legalPage } from "./legal";
import { ORIGIN, ROUTES, llmsTxt, robotsTxt, sitemapXml } from "./routes";

const parse = (html: string): Document => new DOMParser().parseFromString(html, "text/html");
const SOURCES = { faq, privacy, terms };

/// Every page the deploy serves, each with the path it is served at.
const PAGES: { path: string; doc: Document }[] = [
  { path: "/", doc: parse(homeHtml) },
  { path: "/changelog/", doc: parse(changelogPage(changelogMd)) },
  ...LEGAL_PAGES.map((page) => ({ path: `/${page.slug}/`, doc: parse(legalPage(page, SOURCES[page.file])) })),
];

const meta = (doc: Document, name: string): string =>
  doc.querySelector(`meta[name="${name}"], meta[property="${name}"]`)?.getAttribute("content") ?? "";

/// Width and height from a JPEG's start of frame marker. Vite hands the file
/// over as a data URI, which keeps this test free of a Node types dependency.
function jpegSize(dataUri: string): { width: number; height: number } {
  const binary = atob(dataUri.slice(dataUri.indexOf(",") + 1));
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  const at = (offset: number): number => (bytes[offset]! << 8) | bytes[offset + 1]!;
  for (let i = 2; i < bytes.length - 9; ) {
    if (bytes[i] !== 0xff) {
      i += 1;
      continue;
    }
    const marker = bytes[i + 1]!;
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { height: at(i + 5), width: at(i + 7) };
    }
    i += 2 + at(i + 2);
  }
  throw new Error("no JPEG frame header in og.jpg");
}

describe("the route list", () => {
  it("is the only place a public path is written down", () => {
    expect(ROUTES.length).toBeGreaterThan(0);
    for (const route of ROUTES) expect(route.path.startsWith("/"), route.path).toBe(true);
  });

  it("marks hash links as uncrawlable, because they are not pages", () => {
    for (const route of ROUTES) {
      if (route.path.includes("#")) expect(route.crawlable, route.path).toBe(false);
    }
  });

  it("gives every page in the deploy a route", () => {
    const crawlable = ROUTES.filter((route) => route.crawlable).map((route) => route.path);
    for (const page of PAGES) expect(crawlable, page.path).toContain(page.path);
  });
});

describe("the sitemap", () => {
  const xml = sitemapXml("2026-10-09");

  it("lists exactly the crawlable routes, as absolute URLs", () => {
    const found = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
    const want = ROUTES.filter((route) => route.crawlable).map((route) => `${ORIGIN}${route.path}`);
    expect(found).toEqual(want);
  });

  it("gives every entry a lastmod", () => {
    const locs = [...xml.matchAll(/<loc>/g)].length;
    expect([...xml.matchAll(/<lastmod>2026-10-09<\/lastmod>/g)]).toHaveLength(locs);
  });

  it("names no path that is not a route", () => {
    expect(xml).not.toContain("#");
  });
});

describe("robots.txt", () => {
  const robots = robotsTxt();

  it("lets crawlers in and points at the sitemap", () => {
    expect(robots).toContain("User-agent: *");
    expect(robots).toContain("Allow: /");
    expect(robots).toContain(`Sitemap: ${ORIGIN}/sitemap.xml`);
  });

  it("keeps crawlers out of the register endpoint", () => {
    expect(robots).toContain("Disallow: /api/");
  });
});

describe("llms.txt", () => {
  it("says what Tomato is and points at the real pages", () => {
    const llms = llmsTxt();
    expect(llms).toContain("# Tomato");
    for (const route of ROUTES.filter((r) => r.crawlable && r.path !== "/")) {
      expect(llms, route.path).toContain(`${ORIGIN}${route.path}`);
    }
  });
});

describe("every page's head", () => {
  it("has a title that is unique across the site", () => {
    const titles = PAGES.map((page) => page.doc.title);
    for (const [index, title] of titles.entries()) expect(title, PAGES[index]!.path).not.toBe("");
    expect(new Set(titles).size).toBe(titles.length);
  });

  it("has a description that is unique and not empty", () => {
    const all = PAGES.map((page) => meta(page.doc, "description"));
    for (const [index, description] of all.entries()) {
      expect(description, PAGES[index]!.path).not.toBe("");
      expect(description.length, PAGES[index]!.path).toBeLessThanOrEqual(160);
    }
    expect(new Set(all).size).toBe(all.length);
  });

  it("names itself canonically, at its own absolute URL", () => {
    for (const page of PAGES) {
      const canonical = page.doc.querySelector('link[rel="canonical"]')?.getAttribute("href");
      expect(canonical, page.path).toBe(`${ORIGIN}${page.path}`);
    }
  });

  it("carries an Open Graph card whose title and description match the page's own", () => {
    for (const page of PAGES) {
      expect(meta(page.doc, "og:title"), page.path).toBe(page.doc.title);
      expect(meta(page.doc, "og:description"), page.path).toBe(meta(page.doc, "description"));
      expect(meta(page.doc, "og:url"), page.path).toBe(`${ORIGIN}${page.path}`);
      expect(meta(page.doc, "og:image"), page.path).toBe(`${ORIGIN}/og.jpg`);
      expect(meta(page.doc, "og:type"), page.path).not.toBe("");
      expect(meta(page.doc, "og:site_name"), page.path).toBe("Tomato");
    }
  });

  it("carries the Twitter pair, so the card renders there too", () => {
    for (const page of PAGES) {
      expect(meta(page.doc, "twitter:card"), page.path).toBe("summary_large_image");
      expect(meta(page.doc, "twitter:image"), page.path).toBe(`${ORIGIN}/og.jpg`);
    }
  });
});

describe("the social card image", () => {
  it("is the 1200 by 630 every network expects", () => {
    expect(jpegSize(ogImage)).toEqual({ width: 1200, height: 630 });
  });
});

describe("the SVG favicon", () => {
  it("is linked from every page and small enough to be one", () => {
    for (const page of PAGES) {
      const svg = [...page.doc.querySelectorAll('link[rel="icon"]')].map((link) => link.getAttribute("href"));
      expect(svg, page.path).toContain("/tomato.svg");
    }
    // The app's traced mascot is 200 KB; a favicon has to be nothing like that.
    expect(tomatoSvg.length).toBeLessThan(4096);
  });
});

describe("the transport headers", () => {
  it("asks browsers to refuse plain HTTP for two years", () => {
    const headers = JSON.parse(vercelJson).headers.flatMap((entry: { headers: { key: string; value: string }[] }) => entry.headers);
    const hsts = headers.find((header: { key: string }) => header.key === "Strict-Transport-Security");
    expect(hsts?.value).toContain("max-age=63072000");
    expect(hsts?.value).toContain("includeSubDomains");
  });
});
