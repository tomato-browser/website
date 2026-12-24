/// <reference types="vite/client" />
import { describe, expect, it } from "vitest";
import downloadHtml from "../parked/download/index.html?raw";
import homeHtml from "../public/index.html?raw";
import vercelJson from "../vercel.json?raw";
import { LEGAL_PAGES, legalPage } from "./legal";
import { RELEASES, type Architecture } from "./release-manifest";
import { ROUTES, sitemapXml } from "./routes";
import { ARCH_LABELS, newest } from "./releases";

const parse = (html: string): Document => new DOMParser().parseFromString(html, "text/html");
const home = parse(homeHtml);
const download = parse(downloadHtml);
const text = (el: Element | null | undefined): string => (el?.textContent ?? "").replace(/\s+/g, " ").trim();
const hrefs = (doc: Document): string[] => [...doc.querySelectorAll("a")].map((a) => a.getAttribute("href") ?? "");
const kinds = Object.keys(ARCH_LABELS) as Architecture[];

function must<T>(value: T | null | undefined, what: string): T {
  if (value == null) throw new Error(`missing ${what}`);
  return value;
}

describe("What leaves your Mac", () => {
  const lists = [...home.querySelectorAll("#privacy ul.rows")];

  it("holds the five most important items in each list, each titled and described briefly", () => {
    expect(lists).toHaveLength(2);
    const words = (el: Element | null): number => text(el).split(" ").length;
    for (const list of lists) {
      const items = [...list.querySelectorAll(":scope > li")];
      expect(items).toHaveLength(5);
      for (const item of items) {
        expect(words(item.querySelector("b")), text(item)).toBeLessThanOrEqual(6);
        expect(words(item.querySelector("span")), text(item)).toBeLessThanOrEqual(15);
      }
    }
  });

  it("is followed by no beta notes section", () => {
    expect(home.querySelector("#beta")).toBeNull();
    expect(text(home.body)).not.toContain("What this beta does not do yet");
  });

  it("no longer lists safety list downloads as sent", () => {
    expect(text(lists[0])).not.toContain("Safety list downloads");
  });
});

describe("the launch film", () => {
  const film = home.querySelector("#film");

  it("sits between the MacBook scene and Features", () => {
    const sections = [...home.querySelectorAll("main > section")].map((section) => section.id);
    expect(sections.indexOf("film")).toBe(sections.indexOf("features") - 1);
  });

  it("plays from this site, loads nothing until pressed, and shows its poster", () => {
    const video = must(film?.querySelector("video"), "#film video");
    expect(video.hasAttribute("controls")).toBe(true);
    expect(video.getAttribute("preload")).toBe("none");
    expect(video.hasAttribute("playsinline")).toBe(true);
    expect(video.getAttribute("poster")).toBe("/video/tomato-launch-poster.jpg");
    expect([...video.querySelectorAll("source")].map((source) => [source.getAttribute("src"), source.getAttribute("type")])).toEqual([["/video/tomato-launch.mp4", "video/mp4"]]);
  });

  it("gives the narration in writing, for anyone without sound", () => {
    // Which words, in what order, is asserted against the narration's own
    // lines.json in film.test.ts. Hardcoding them here once left this test
    // passing on wording the film had stopped saying.
    expect(text(film?.querySelector("details"))).not.toBe("");
  });
});

describe("the download page", () => {
  const release = (version: string): Element | null => download.querySelector(`[data-release="${version}"]`);

  it("lists every release, newest first", () => {
    const shown = [...download.querySelectorAll("[data-release]")].map((el) => el.getAttribute("data-release"));
    expect(shown).toEqual(RELEASES.map((r) => r.version));
  });

  it("shows each build's date, size, checksum and download link from the manifest", () => {
    for (const { version, date, builds } of RELEASES) {
      const section = release(version);
      expect(section?.querySelector(`time[datetime="${date}"]`), `date of ${version}`).not.toBeNull();
      for (const build of Object.values(builds)) {
        const link = section?.querySelector<HTMLAnchorElement>(`a[href="${build.url}"]`);
        expect(link, `link ${build.url}`).not.toBeNull();
        expect(text(link)).toContain(`beta ${version}`);
        expect(text(section)).toContain(build.size);
        expect(text(section)).toContain(build.sha256);
      }
    }
  });

  it("points a Mac kind the newest release lacks at the build that does exist", () => {
    const [latest] = RELEASES;
    for (const arch of kinds) {
      if (latest?.builds[arch]) continue;
      const label = ARCH_LABELS[arch];
      const fallback = newest(arch);
      expect(text(release(latest?.version ?? "")), arch).toContain(
        `${label} version coming later; use ${fallback?.release.version} on ${label} Macs`,
      );
    }
  });

  it("keeps the security notice word for word", () => {
    const notice = must(download.querySelector("#security"), "#security");
    expect(text(notice.querySelector(".eyebrow"))).toBe("Security notice");
    expect(text(notice.querySelector("h2"))).toBe("What this beta promises about security.");
    const [first, second] = [...notice.querySelectorAll("p")].map(text);
    expect(first).toBe(
      "Tomato is a beta. Security fixes are best effort and may arrive later than they would in Chrome or Safari.",
    );
    expect(second).toBe(
      "Chromium security fixes reach Tomato only after the embedding framework it is built on ships them, so they can lag behind Chrome. This is the same notice Tomato shows in Settings, under About.",
    );
  });

  it("uses the home page's dock header, with links that work from here", () => {
    const dock = (doc: Document): Element[] => [...doc.querySelectorAll("[data-dock] > a")];
    expect(dock(download).map((a) => [a.className, text(a)])).toEqual(dock(home).map((a) => [a.className, text(a)]));
    for (const a of dock(download)) expect(a.getAttribute("href")).toMatch(/^(\/|https:|#releases$)/);
    expect(download.querySelector("header.dock-bar")?.getAttribute("class")).toBe(home.querySelector("header.dock-bar")?.getAttribute("class"));
  });

  it("works without scripts: real links, no sideways scrolling parts, one h1, a skip link", () => {
    expect(download.querySelectorAll("h1")).toHaveLength(1);
    expect(download.querySelector('a.skip[href="#main"]')).not.toBeNull();
    expect(download.querySelector("main#main")).not.toBeNull();
    expect(download.querySelector("[style]")).toBeNull();
    expect(download.querySelector("table")).toBeNull();
  });
});

describe("the retired download page", () => {
  it("is out of the deploy but still in the repository, under test", () => {
    expect(downloadHtml).toContain("Download Tomato");
    expect(download.querySelector("h1")).not.toBeNull();
  });

  it("is linked from nowhere, so every path to it now answers 404", () => {
    for (const [name, doc] of Object.entries({ home, download: parse(legalPage(LEGAL_PAGES[0]!, "# x")) })) {
      expect(hrefs(doc).filter((href) => href.startsWith("/download")), name).toEqual([]);
    }
  });

  it("is absent from the one list of routes, so the sitemap cannot name it", () => {
    expect(ROUTES.map((route) => route.path)).not.toContain("/download/");
    expect(sitemapXml("2026-01-01")).not.toContain("/download");
  });

  it("takes its install redirects with it, because they pointed at a 404", () => {
    expect(JSON.parse(vercelJson).redirects).toBeUndefined();
  });
});

describe("links to the install guide", () => {
  it("none remain; every one now points at /download/", () => {
    for (const doc of [home, download]) {
      expect(hrefs(doc).filter((h) => /^\/install\b/.test(h) || h.includes("install/"))).toEqual([]);
    }
    expect(hrefs(download)).toContain("/download/");
  });

  it("sends /install nowhere, because the page it pointed at is retired", () => {
    const { redirects } = JSON.parse(vercelJson) as { redirects?: unknown[] };
    expect(redirects).toBeUndefined();
  });
});

describe("the home page's call to action", () => {
  const latest = must(RELEASES[0], "a release");

  it("offers one beta, 0.1.0, for both Mac kinds", () => {
    expect(RELEASES.map((r) => r.version)).toEqual(["0.1.0"]);
    for (const arch of kinds) expect(latest.builds[arch]?.url).toContain(`/0.1.0-beta/Tomato-0.1.0-beta-${arch}.dmg`);
  });

  it("downloads it from the top bar, the hero and the footer, with scripts off", () => {
    const calls = [...home.querySelectorAll<HTMLAnchorElement>("a[data-dl]")];
    expect(calls).toHaveLength(3);
    for (const a of calls) {
      expect(text(a)).toBe("Download beta");
      expect(a.getAttribute("href")).toBe(latest.builds.arm64?.url);
    }
    expect(hrefs(home)).toContain(latest.builds.x86_64?.url);
    expect(text(home.body)).not.toContain("Register for beta");
    expect(home.querySelector("form")).toBeNull();
  });

  it("states the current version, and links its author", () => {
    expect(text(home.querySelector("[data-latest-version]"))).toBe("Version 0.1.0 (beta)");
    expect(hrefs(home)).toContain("https://vishalpatil.tech/");
  });
});
