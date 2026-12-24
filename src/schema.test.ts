/// <reference types="vite/client" />
import { describe, expect, it } from "vitest";
import faq from "../shared/Sources/App/Resources/Legal/faq.md?raw";
import homeHtml from "../public/index.html?raw";
import { LEGAL_PAGES, legalPage } from "./legal";
import { ORIGIN } from "./routes";
import { faqPageLd, organizationLd, softwareApplicationLd } from "./schema";

const parse = (html: string): Document => new DOMParser().parseFromString(html, "text/html");
const home = parse(homeHtml);
const helpPage = LEGAL_PAGES.find((page) => page.slug === "help")!;
const help = parse(legalPage(helpPage, faq));

/// Every JSON-LD data block on a page, parsed.
function blocks(doc: Document): Record<string, unknown>[] {
  return [...doc.querySelectorAll('script[type="application/ld+json"]')].map((script) => {
    try {
      return JSON.parse(script.textContent ?? "") as Record<string, unknown>;
    } catch (cause) {
      throw new Error(`a data block is not valid JSON: ${script.textContent?.slice(0, 80)}`, { cause });
    }
  });
}

const byType = (doc: Document, type: string): Record<string, unknown> | undefined =>
  blocks(doc).find((block) => block["@type"] === type);

describe("every data block", () => {
  it("parses, and declares its context and type", () => {
    for (const doc of [home, help]) {
      const all = blocks(doc);
      expect(all.length).toBeGreaterThan(0);
      for (const block of all) {
        expect(block["@context"]).toBe("https://schema.org");
        expect(typeof block["@type"]).toBe("string");
      }
    }
  });
});

describe("the home page's application block", () => {
  const app = () => byType(home, "SoftwareApplication");

  it("says what Tomato is, for which machine", () => {
    expect(app()).toBeDefined();
    expect(app()!["name"]).toBe("Tomato");
    expect(app()!["operatingSystem"]).toContain("macOS");
    expect(app()!["applicationCategory"]).toBe("BrowserApplication");
    expect(app()!["url"]).toBe(`${ORIGIN}/`);
  });

  it("prices it at zero, which the page itself says", () => {
    const offers = app()!["offers"] as Record<string, unknown>;
    expect(offers["@type"]).toBe("Offer");
    expect(offers["price"]).toBe("0");
    expect(offers["priceCurrency"]).toBe("USD");
    // The claim has to be one the visible page makes.
    expect(home.body.textContent).toMatch(/free/i);
  });

  it("claims no rating, because nothing on the page is a review", () => {
    expect(app()!["aggregateRating"]).toBeUndefined();
    expect(app()!["review"]).toBeUndefined();
  });
});

describe("the home page's organization block", () => {
  it("names the project and its logo", () => {
    const org = byType(home, "Organization");
    expect(org).toBeDefined();
    expect(org!["name"]).toBe("Tomato");
    expect(org!["url"]).toBe(`${ORIGIN}/`);
    expect(String(org!["logo"])).toContain(ORIGIN);
  });
});

describe("the help page's FAQ block", () => {
  const questions = () => (byType(help, "FAQPage")!["mainEntity"] as Record<string, unknown>[]) ?? [];

  it("carries one entry per question in faq.md, in order", () => {
    const want = faq
      .split("\n")
      .filter((line) => line.startsWith("## ") && line.trim().endsWith("?"))
      .map((line) => line.slice(3).trim());
    expect(questions().map((entry) => entry["name"])).toEqual(want);
  });

  it("leaves out headings that are not questions", () => {
    const names = questions().map((entry) => String(entry["name"]));
    expect(names).not.toContain("Security fixes are best effort");
    for (const name of names) expect(name.endsWith("?"), name).toBe(true);
  });

  it("gives every question a non empty answer", () => {
    for (const entry of questions()) {
      const answer = entry["acceptedAnswer"] as Record<string, unknown>;
      expect(entry["@type"]).toBe("Question");
      expect(answer["@type"]).toBe("Answer");
      expect(String(answer["text"]).length, String(entry["name"])).toBeGreaterThan(0);
    }
  });

  it("appears on the help page only", () => {
    for (const page of LEGAL_PAGES.filter((other) => other.slug !== "help")) {
      const source = page.slug === "privacy" ? faq : faq;
      expect(byType(parse(legalPage(page, source)), "FAQPage")).toBeUndefined();
    }
  });
});

describe("the home page's hand placed blocks", () => {
  it("are byte identical to what the generator produces, so they cannot drift", () => {
    const onPage = [...home.querySelectorAll('script[type="application/ld+json"]')].map((s) => s.textContent);
    expect(onPage).toEqual([softwareApplicationLd(), organizationLd()]);
  });
});

describe("the builders", () => {
  it("escape a closing script tag, so a block cannot break out of its element", () => {
    const nasty = "## Is </script><img src=x> safe?\nYes.";
    expect(faqPageLd(nasty)).not.toContain("</script>");
  });

  it("produce blocks that survive a round trip through JSON", () => {
    for (const json of [softwareApplicationLd(), organizationLd(), faqPageLd(faq)]) {
      expect(() => JSON.parse(json)).not.toThrow();
    }
  });
});
