/// JSON-LD, so search engines and answer engines can read what Tomato is
/// without parsing the prose. Every claim here is one the visible page makes.
/// These are data blocks, not executable script, so the content security
/// policy's script-src does not apply to them.

import { ORIGIN } from "./routes.js";

/// A data block cannot contain the sequence that would close its own element.
/// Escaping the slash keeps the JSON identical once parsed.
const safe = (value: unknown): string => JSON.stringify(value, null, 0).replace(/<\//g, "<\\/");

export function softwareApplicationLd(): string {
  return safe({
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Tomato",
    url: `${ORIGIN}/`,
    applicationCategory: "BrowserApplication",
    operatingSystem: "macOS 13 or later",
    description:
      "A lighter Mac browser built on the Chromium engine, with an assistant that stays off until you turn it on.",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    author: { "@type": "Person", name: "Vishal Patil", url: "https://vishalpatil.tech/" },
  });
}

export function organizationLd(): string {
  return safe({
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Tomato",
    url: `${ORIGIN}/`,
    logo: `${ORIGIN}/tomato-512.png`,
    email: "vishalpatil.imp@gmail.com",
  });
}

/// One entry per "##" heading in faq.md that actually asks something. A heading
/// that states rather than asks stays on the page but out of the FAQ data.
export function faqPageLd(markdown: string): string {
  const entries: { name: string; answer: string[] }[] = [];
  let collecting = false;
  for (const raw of markdown.split("\n")) {
    const line = raw.trim();
    if (line.startsWith("## ")) {
      const name = line.slice(3).trim();
      collecting = name.endsWith("?");
      if (collecting) entries.push({ name, answer: [] });
      continue;
    }
    if (collecting && line !== "" && !line.startsWith("#")) {
      entries.at(-1)?.answer.push(line.startsWith("- ") ? line.slice(2).trim() : line);
    }
  }
  return safe({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: entries.map((entry) => ({
      "@type": "Question",
      name: entry.name,
      acceptedAnswer: { "@type": "Answer", text: entry.answer.join(" ") },
    })),
  });
}

/// Wraps blocks in the element a page embeds them with.
export const dataBlocks = (...json: string[]): string =>
  json.map((block) => `<script type="application/ld+json">${block}</script>`).join("\n");
