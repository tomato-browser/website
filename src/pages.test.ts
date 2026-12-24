/// <reference types="vite/client" />
import { describe, expect, it } from "vitest";
import homeHtml from "../public/index.html?raw";
import vercelJson from "../vercel.json?raw";
import { LEGAL_PAGES, legalPage } from "./legal";
import { RELEASES, type Architecture } from "./release-manifest";
import { ROUTES, sitemapXml } from "./routes";
import { ARCH_LABELS } from "./releases";

const parse = (html: string): Document => new DOMParser().parseFromString(html, "text/html");
const home = parse(homeHtml);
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

describe("the retired download page", () => {
  it("is linked from nowhere and absent from the routes", () => {
    for (const doc of [home, parse(legalPage(LEGAL_PAGES[0]!, "# x"))]) {
      expect(hrefs(doc).filter((href) => /^\/(download|install)\b/.test(href))).toEqual([]);
    }
    expect(ROUTES.map((route) => route.path)).not.toContain("/download/");
    expect(sitemapXml("2026-01-01")).not.toContain("/download");
    expect(JSON.parse(vercelJson).redirects).toBeUndefined();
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
