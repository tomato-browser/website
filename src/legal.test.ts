/// <reference types="vite/client" />
import { describe, expect, it } from "vitest";
import faq from "../shared/Sources/App/Resources/Legal/faq.md?raw";
import privacy from "../shared/Sources/App/Resources/Legal/privacy.md?raw";
import terms from "../shared/Sources/App/Resources/Legal/terms.md?raw";
import downloadHtml from "../parked/download/index.html?raw";
import homeHtml from "../public/index.html?raw";
import { LEGAL_PAGES, legalPage, renderMarkdown } from "./legal";

const parse = (html: string): Document => new DOMParser().parseFromString(html, "text/html");
function must<T>(value: T | null | undefined, what: string): T {
  if (value == null) throw new Error(`missing ${what}`);
  return value;
}
const text = (el: Element | null | undefined): string => (el?.textContent ?? "").replace(/\s+/g, " ").trim();
const SOURCES = { faq, privacy, terms };
const home = parse(homeHtml);
const download = parse(downloadHtml);
const pages = LEGAL_PAGES.map((page) => ({ page, doc: parse(legalPage(page, SOURCES[page.file])) }));

describe("the help and policy text", () => {
  it("renders headings, paragraphs, one list per run of items, and bold", () => {
    const body = parse(renderMarkdown("## What stays\n### Tabs\nKept **here** only.\n- One\n- Two\n\nAfter.")).body;
    expect([...body.querySelectorAll("h2, h3")].map((h) => [h.tagName, h.textContent])).toEqual([
      ["H2", "What stays"],
      ["H3", "Tabs"],
    ]);
    expect(body.querySelector("strong")?.textContent).toBe("here");
    expect(body.querySelectorAll("ul")).toHaveLength(1);
    expect([...body.querySelectorAll("li")].map((li) => li.textContent)).toEqual(["One", "Two"]);
    expect([...body.querySelectorAll("p")].map((p) => p.textContent)).toEqual(["Kept here only.", "After."]);
  });

  it("escapes markup, so nothing in a file can run or draw", () => {
    const body = parse(renderMarkdown('<script>alert(1)</script>\n- <b>x</b> **<img src=x onerror="alert(1)">**')).body;
    expect(body.querySelector("script, b, img")).toBeNull();
    expect(body.querySelector("p")?.textContent).toBe("<script>alert(1)</script>");
    expect(body.querySelector("strong")?.textContent).toBe('<img src=x onerror="alert(1)">');
  });

  it("leaves a lone pair of stars as it is written", () => {
    expect(parse(renderMarkdown("Two ** stars")).body.querySelector("p")?.textContent).toBe("Two ** stars");
  });
});

describe("the help, privacy and terms pages", () => {
  it("work without scripts: one h1, a skip link, the text in main, no inline style", () => {
    for (const { page, doc } of pages) {
      expect(doc.querySelectorAll("h1"), page.slug).toHaveLength(1);
      expect(doc.querySelector('a.skip[href="#main"]'), page.slug).not.toBeNull();
      expect(doc.querySelectorAll("main#main h2").length, page.slug).toBeGreaterThan(3);
      expect(doc.querySelector("[style]"), page.slug).toBeNull();
      expect(doc.querySelector("main script"), page.slug).toBeNull();
    }
  });

  it("no longer call themselves drafts, now that the legal audit is written", () => {
    for (const { page, doc } of pages) {
      expect(text(doc.body), page.slug).not.toContain("This is a draft");
    }
  });

  it("each name a way to reach someone", () => {
    for (const { page, doc } of pages) {
      expect(text(doc.body), page.slug).toContain("vishalpatil.imp@gmail.com");
      expect(text(doc.body), page.slug).not.toContain("contact address to be added");
    }
  });

  it("say what the beta waitlist does with an address", () => {
    const privacy = pages.find(({ page }) => page.slug === "privacy")!;
    expect(text(privacy.doc.body)).toMatch(/waitlist|register for the beta/i);
  });

  it("tell a parent that Tomato is not for under 13s", () => {
    const privacy = pages.find(({ page }) => page.slug === "privacy")!;
    expect(text(privacy.doc.body)).toMatch(/13/);
    expect(text(privacy.doc.body)).toMatch(/child|children/i);
  });

  it("use the download page's dock header, with links that work from here", () => {
    const dock = (doc: Document): Element[] => [...doc.querySelectorAll("[data-dock] > a")];
    for (const { doc } of pages) {
      expect(dock(doc).map((a) => [a.className, text(a)])).toEqual(dock(download).map((a) => [a.className, text(a)]));
      for (const a of dock(doc)) expect(a.getAttribute("href")).toMatch(/^(\/|https:)/);
    }
  });
});

describe("the help page", () => {
  it("carries the card on security fixes that left the home page", () => {
    const help = must(pages.find(({ page }) => page.slug === "help"), "help").doc;
    const heading = [...help.querySelectorAll("main#main h2")].find((h) => text(h) === "Security fixes are best effort");
    expect(text(heading?.nextElementSibling)).toBe(
      "During the beta, Chromium security fixes reach you on a best effort basis. They arrive only after the embedding framework Tomato uses ships them, so they may come later than in Chrome.",
    );
  });
});

describe("the footer", () => {
  const footer = (doc: Document): Element[] => [...doc.querySelectorAll('footer nav[aria-label="Footer"] a')];

  it("links Help, the privacy policy and the terms from every page", () => {
    for (const doc of [home, download, ...pages.map(({ doc }) => doc)]) {
      const links = footer(doc).map((a) => [a.getAttribute("href"), text(a)]);
      expect(links).toEqual(
        expect.arrayContaining([
          ["/help/", "Help"],
          ["/privacy/", "Privacy policy"],
          ["/terms/", "Terms of service"],
        ]),
      );
    }
  });

  it("marks the page you are on", () => {
    for (const { page, doc } of pages) {
      const current = footer(doc).filter((a) => a.getAttribute("aria-current") === "page");
      expect(current.map((a) => a.getAttribute("href"))).toEqual([`/${page.slug}/`]);
    }
  });
});
